// routes/exportRoutes.js
const express = require('express');
const ExcelJS = require('exceljs');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const pool = require('../config/db');
const ChartService = require('../services/chartService');
const PDFService = require('../services/pdfService');


router.get('/awards', authMiddleware, async (req, res) => {
  const { date_from, date_to } = req.query;

  try {
    // 🔹 SQL-запрос с JOIN и COALESCE для безопасности
    let query = `
      SELECT 
        a.id,
        a.award_date,
        a.basis,
        COALESCE(e.last_name, '') AS last_name,
        COALESCE(e.first_name, '') AS first_name,
        COALESCE(e.middle_name, '') AS middle_name,
        COALESCE(d.name, '—') AS department_name,
        COALESCE(at.name, '—') AS award_type_name,
        COALESCE(u.username, '—') AS created_by_username
      FROM awards a
      LEFT JOIN employees e ON a.employee_id = e.id
      LEFT JOIN departments d ON e.department_id = d.id
      LEFT JOIN award_types at ON a.award_type_id = at.id
      LEFT JOIN users u ON a.created_by = u.id
      WHERE a.status = 'active'
    `;

    const params = [];
    if (date_from) {
      query += ' AND a.award_date >= $1';
      params.push(date_from);
      if (date_to) {
        query += ' AND a.award_date <= $2';
        params.push(date_to);
      }
    } else if (date_to) {
      query += ' AND a.award_date <= $1';
      params.push(date_to);
    }

    const result = await pool.query(query, params);
    const awards = result.rows;

    // 🔹 Создаём Excel
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Награды');

    // Заголовок отчёта
    worksheet.mergeCells('A1:G1');
    worksheet.getCell('A1').value = 'Реестр наград сотрудников';
    worksheet.getCell('A1').font = { size: 16, bold: true, color: { argb: 'FF005587' } };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    // Подзаголовок (период)
    const periodText = date_from || date_to
      ? `за период: ${date_from || '—'} – ${date_to || '—'}`
      : 'все время';
    worksheet.mergeCells('A2:G2');
    worksheet.getCell('A2').value = `Сформировано: ${new Date().toLocaleString('ru-RU')} • ${periodText}`;
    worksheet.getCell('A2').font = { italic: true, size: 10 };
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    // Пустая строка
    worksheet.addRow([]);

    // Заголовки таблицы
    const headers = ['ID', 'Сотрудник', 'Отдел', 'Тип награды', 'Дата', 'Основание', 'Автор'];
    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell(cell => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF005587' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    });

    // Данные
    awards.forEach(award => {
      const fullName = [award.last_name, award.first_name, award.middle_name]
        .filter(s => s).join(' ') || '—';
      worksheet.addRow([
        award.id || '',
        fullName,
        award.department_name || '—',
        award.award_type_name || '—',
        award.award_date ? new Date(award.award_date) : null,
        award.basis || '',
        award.created_by_username || '—'
      ]);
    });

    // Формат даты
    worksheet.getColumn(5).numFmt = 'dd.mm.yyyy';

    // Автоподбор ширины (ограничено)
    worksheet.columns.forEach(col => {
      col.width = Math.min(25, col.values?.reduce((w, v) => Math.max(w, String(v || '').length), 10));
    });

    // Фильтр по заголовкам
    worksheet.autoFilter = 'A4:G4';

    // 🔹 Экспорт через writeBuffer() — работает в exceljs v4+
    const buffer = await workbook.xlsx.writeBuffer();

    // Отправка файла
    const filename = `reestr_nagrad_${new Date().toISOString().slice(0, 10)}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', buffer.length);
    res.end(buffer);

  } catch (err) {
    console.error('❌ Ошибка экспорта в Excel:', err.stack);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Не удалось сформировать Excel-файл' });
    }
  }
});

router.get('/report-pdf', authMiddleware, async (req, res) => {
  try {
    // 1. Получаем данные для графиков
    const { rows: deptData } = await pool.query(`
      SELECT d.name AS department, COUNT(a.id) AS award_count
      FROM departments d
      LEFT JOIN employees e ON d.id = e.department_id
      LEFT JOIN awards a ON e.id = a.employee_id AND a.status = 'active'
      GROUP BY d.id, d.name
      ORDER BY award_count DESC
      LIMIT 10
    `);

    // 2. Рендерим графики
    const barChart = await ChartService.renderBarChart(deptData);
    const pieChart = await ChartService.renderPieChart(deptData);

    // 3. Генерируем PDF
    const buffer = await PDFService.generateReportPDF(
      { title: 'Анализ вклада', period: '2024 год' },
      { barChart, pieChart }
    );

    // 4. Отправляем
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="report_rosatom_2024.pdf"');
    res.end(buffer);

  } catch (err) {
    console.error('❌ Ошибка генерации PDF:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Не удалось сформировать PDF-отчёт' });
    }
  }
});

module.exports = router;