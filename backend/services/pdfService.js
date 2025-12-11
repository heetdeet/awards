// services/pdfService.js
const fs = require('fs').promises;
const path = require('path');
const { PDFDocument, rgb } = require('pdf-lib');
const fontkit = require('fontkit'); // ← подключаем
const ChartService = require('./chartService');

class PDFService {
  static async generateReportPDF(reportData, charts = {}) {
    const pdfDoc = await PDFDocument.create();
    pdfDoc.registerFontkit(fontkit);

    const fontBytes = await fs.readFile(
      path.join(__dirname, '../assets/fonts/Roboto-Regular.ttf')
    );
    const font = await pdfDoc.embedFont(fontBytes);

    const page = pdfDoc.addPage([595, 842]); // A4
    const { height } = page.getSize();
    let y = height - 50;

    // 🔹 Заголовок
    page.drawText('Росатом', {
      x: 50,
      y: y,
      size: 24,
      color: rgb(0, 0.33, 0.53),
      font
    });
    y -= 40;

    page.drawText('Отчёт: Анализ вклада сотрудников', {
      x: 50,
      y: y,
      size: 18,
      font,
      color: rgb(0, 0.33, 0.53)
    });
    y -= 30;

    // 🔹 Метаданные
    const metaText = `Сформировано: ${new Date().toLocaleString('ru-RU')}\n` +
                     `Период: ${reportData.period || 'все время'}`;
    page.drawText(metaText, {
      x: 50,
      y: y,
      size: 10,
      font 
    });

    // 🔹 Вставка графика (если есть)
    if (charts.barChart) {
      const pngImage = await pdfDoc.embedPng(charts.barChart);
      page.drawImage(pngImage, {
        x: 50,
        y: y - 300,
        width: 500,
        height: 300
      });
      y -= 320;
    }

    if (charts.pieChart && y > 200) {
      const pngImage = await pdfDoc.embedPng(charts.pieChart);
      page.drawImage(pngImage, {
        x: 50,
        y: y - 250,
        width: 400,
        height: 250
      });
      y -= 270;
    }

    // 🔹 Подпись
    if (y > 50) {
      page.drawText('© Госкорпорация «Росатом», 2025', {
        x: 50,
        y: 40,
        size: 10,
        color: rgb(0.5, 0.5, 0.5),
        font
      });
    }

    return await pdfDoc.save();

  }
}

module.exports = PDFService;