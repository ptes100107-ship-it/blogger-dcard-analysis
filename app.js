document.addEventListener('DOMContentLoaded', () => {
  fetch('dcard_analysis_data.json')
    .then(response => {
      if (!response.ok) {
        throw new Error('無法讀取 Dcard 分析數據。');
      }
      return response.json();
    })
    .then(data => {
      renderDashboard(data);
      renderCharts(data);
      renderTable(data);
    })
    .catch(error => {
      console.error('Error loading Dcard data:', error);
      const tbody = document.getElementById('posts-table-body');
      if (tbody) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #ef4444; padding: 3rem;">數據載入失敗：${error.message}</td></tr>`;
      }
    });
});

// Render KPIs
function renderDashboard(data) {
  document.getElementById('stat-total-posts').textContent = data.summary.total_posts;
  document.getElementById('stat-avg-sentiment').textContent = data.summary.average_sentiment.toFixed(2);
  document.getElementById('stat-overall-mood').textContent = data.summary.overall_mood;
}

// Render ApexCharts
function renderCharts(data) {
  // 1. Keyword Frequency Bar Chart
  const keywords = data.keywords.slice(0, 15); // Top 15 keywords
  const keywordNames = keywords.map(k => k.keyword);
  const keywordValues = keywords.map(k => k.value);

  const keywordsChartOptions = {
    series: [{
      name: '熱度比重',
      data: keywordValues
    }],
    chart: {
      type: 'bar',
      height: 350,
      background: 'transparent',
      toolbar: { show: false },
      foreColor: '#94a3b8'
    },
    colors: ['#06b6d4'],
    plotOptions: {
      bar: {
        borderRadius: 4,
        horizontal: true,
        barHeight: '70%',
      }
    },
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return val.toFixed(1);
      },
      style: {
        colors: ['#090d16'],
        fontWeight: 600
      }
    },
    grid: {
      borderColor: 'rgba(255, 255, 255, 0.08)',
      xaxis: { lines: { show: true } }
    },
    xaxis: {
      categories: keywordNames,
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        style: {
          fontSize: '12px',
          fontWeight: 600
        }
      }
    },
    tooltip: {
      theme: 'dark'
    }
  };

  const keywordsChart = new ApexCharts(document.querySelector("#chart-keywords"), keywordsChartOptions);
  keywordsChart.render();

  // 2. Sentiment Distribution Pie Chart
  const sentimentCounts = data.summary.sentiment_counts;
  const sentimentSeries = [
    sentimentCounts.positive,
    sentimentCounts.neutral,
    sentimentCounts.negative
  ];

  const sentimentChartOptions = {
    series: sentimentSeries,
    labels: ['正向情緒', '中性平穩', '負向情緒'],
    chart: {
      type: 'donut',
      height: 350,
      background: 'transparent',
      foreColor: '#94a3b8'
    },
    colors: ['#10b981', '#f59e0b', '#ef4444'],
    stroke: {
      show: true,
      colors: ['#121826'],
      width: 3
    },
    legend: {
      position: 'bottom',
      fontSize: '13px',
      fontFamily: 'Inter',
      labels: {
        colors: '#94a3b8'
      }
    },
    plotOptions: {
      pie: {
        donut: {
          size: '65%',
          background: 'transparent',
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '14px',
              fontFamily: 'Inter',
              color: '#94a3b8'
            },
            value: {
              show: true,
              fontSize: '24px',
              fontFamily: 'Outfit',
              fontWeight: 800,
              color: '#f8fafc',
              formatter: function (val) {
                return val;
              }
            },
            total: {
              show: true,
              label: '總篇數',
              color: '#94a3b8',
              formatter: function (w) {
                return w.globals.seriesTotals.reduce((a, b) => a + b, 0);
              }
            }
          }
        }
      }
    },
    dataLabels: {
      enabled: false
    },
    tooltip: {
      theme: 'dark'
    }
  };

  const sentimentChart = new ApexCharts(document.querySelector("#chart-sentiment"), sentimentChartOptions);
  sentimentChart.render();
}

// Render Table
function renderTable(data) {
  const tbody = document.getElementById('posts-table-body');
  tbody.innerHTML = ''; // Clear loading indicator

  data.posts.forEach(post => {
    const tr = document.createElement('tr');
    
    // Determine badge class and text
    let badgeClass = 'badge-neutral';
    let badgeText = '中立';
    if (post.sentiment_category === 'positive') {
      badgeClass = 'badge-positive';
      badgeText = '正向';
    } else if (post.sentiment_category === 'negative') {
      badgeClass = 'badge-negative';
      badgeText = '負向';
    }

    tr.innerHTML = `
      <td>${post.id}</td>
      <td class="title-cell">
        <a href="${post.post_url}" target="_blank" title="${post.title}">
          ${post.title}
        </a>
      </td>
      <td>${post.author}</td>
      <td>${post.time}</td>
      <td style="font-family: monospace; font-weight: 600;">${post.sentiment_score.toFixed(4)}</td>
      <td>
        <span class="badge ${badgeClass}">${badgeText}</span>
      </td>
    `;
    
    tbody.appendChild(tr);
  });
}
