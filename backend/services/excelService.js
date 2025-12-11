// services/excelService.js
const ExcelJS = require('exceljs');

class ExcelService {
  static async exportAwardsToExcel(awards, metadata = {}) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Награды');

    // Заголовок
    worksheet.mergeCells('A1:G1');
    worksheet.getCell('A1').value = metadata.title || 'Реестр наград';
    worksheet.getCell('A1').font = { size: 16, bold: true, color: { argb: 'FF005587' } };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    // Подзаголовок (период + кол-во)
    worksheet.mergeCells('A2:G2');
    worksheet.getCell('A2').value = `${metadata.subtitle || ''} • ${metadata.period || ''}`;
    worksheet.getCell('A2').font = { italic: true, size: 11, color: { argb: 'FF666666' } };
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    // Пустая строка
    worksheet.addRow([]);

    // Заголовки
    const headers = [
      'ID', 'Сотрудник', 'Отдел', 'Тип награды', 'Дата', 'Основание', 'Автор'
    ];
    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell(cell => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF005587' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    });

    // Данные
    awards.forEach(award => {
      worksheet.addRow([
        award.id,
        award.employee_full || '—',
        award.department || '—',
        award.award_type || '—',
        award.award_date ? new Date(award.award_date) : '—',
        award.basis || '',
        award.created_by || '—'
      ]);
    });

    // Стилизация даты
    worksheet.getColumn(5).numFmt = 'dd.mm.yyyy';

    // Автоподбор ширины
    worksheet.columns.forEach((col, i) => {
      const widths = awards.map(r => String(r[Object.keys(r)[i]] || '').length);
      const headerLen = headers[i]?.length || 10;
      col.width = Math.min(Math.max(...widths, headerLen) + 2, 30);
    });

    // Фильтр
    worksheet.autoFilter = 'A4:G4';

    return workbook;
  }
}

module.exports = ExcelService;