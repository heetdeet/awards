// services/chartService.js
const { ChartJSNodeCanvas } = require('chartjs-node-canvas');

class ChartService {
  constructor() {
    // Инициализация ChartJSNodeCanvas (синхронно, без async)
    this.chartJSNodeCanvas = new ChartJSNodeCanvas({
      width: 800,
      height: 600,
      // Опционально: ускорение через offscreen canvas
      backgroundColour: 'white'
    });
  }

  async renderBarChart(data) {
    const configuration = {
      type: 'bar',
      data: {
        labels: data.map(d => d.department || d.full_name),
        datasets: [{
          label: 'Количество наград',
          data: data.map(d => d.award_count),
          backgroundColor: '#005587',
          borderColor: '#003f66',
          borderWidth: 1
        }]
      },
      options: {
        plugins: {
          title: {
            display: true,
            text: 'ТОП-10 отделов по числу наград',
            font: { size: 16 }
          },
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 }
          }
        }
      }
    };

    return await this.chartJSNodeCanvas.renderToBuffer(configuration);
  }

  async renderPieChart(data) {
    const configuration = {
      type: 'pie',
      data: {
        labels: data.map(d => d.department),
        datasets: [{
          data: data.map(d => d.award_count),
          backgroundColor: [
            '#005587', '#2a75b0', '#5595d2', '#80b5e6', '#aad5fa',
            '#003f66', '#1a5b8f', '#3377aa', '#4d93c4', '#66afd9'
          ]
        }]
      },
      options: {
        plugins: {
          title: {
            display: true,
            text: 'Доля отделов в общем числе наград',
            font: { size: 16 }
          }
        }
      }
    };

    return await this.chartJSNodeCanvas.renderToBuffer(configuration);
  }
}

module.exports = new ChartService();