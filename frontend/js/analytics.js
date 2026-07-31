mountShell({ page: "analytics", title: "Analytics" });

function buildLineChart(data) {
  const width = 640;
  const height = 200;
  const padding = 24;
  const days = data.map((d) => d.day);

  const maxFill = Math.max(...data.map((d) => d.fill));
  const maxColl = Math.max(...data.map((d) => d.collections));

  const xStep = (width - padding * 2) / (data.length - 1);
  const yFor = (value, max) => height - padding - (value / max) * (height - padding * 2);

  const fillPoints = data.map((d, i) => `${padding + i * xStep},${yFor(d.fill, maxFill)}`).join(" ");
  const collPoints = data.map((d, i) => `${padding + i * xStep},${yFor(d.collections, maxColl)}`).join(" ");

  const dots = (points, color) =>
    points
      .split(" ")
      .map((p) => {
        const [x, y] = p.split(",");
        return `<circle cx="${x}" cy="${y}" r="3.5" fill="${color}" />`;
      })
      .join("");

  const labels = days
    .map((d, i) => `<text x="${padding + i * xStep}" y="${height - 4}" font-size="11" fill="var(--text-400)" text-anchor="middle">${d}</text>`)
    .join("");

  return `
    <svg class="line-chart" viewBox="0 0 ${width} ${height + 16}" preserveAspectRatio="none">
      <polyline points="${fillPoints}" fill="none" stroke="var(--mint-500)" stroke-width="2.5" />
      <polyline points="${collPoints}" fill="none" stroke="#2f6fa8" stroke-width="2.5" stroke-dasharray="5 4" />
      ${dots(fillPoints, "var(--mint-500)")}
      ${dots(collPoints, "#2f6fa8")}
      ${labels}
    </svg>`;
}

async function render() {
  const content = document.getElementById("page-content");

  content.innerHTML = `
    <div class="page-header">
      <div>
        <h2>Analytics</h2>
        <p>Trends across fill rates, collection efficiency and missed pickups.</p>
      </div>
      <select class="select-field">
        <option>Last 7 days</option>
        <option>Last 30 days</option>
        <option>This quarter</option>
      </select>
    </div>

    <div class="metric-row" id="metric-row"></div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3>Fill rate vs. collections</h3>
          <div class="muted">Last 7 days</div>
        </div>
      </div>
      <div id="chart-wrap"></div>
      <div class="legend">
        <div class="legend-item"><span class="legend-swatch" style="background:var(--mint-500)"></span>Avg. fill %</div>
        <div class="legend-item"><span class="legend-swatch" style="background:#2f6fa8"></span>Collections</div>
      </div>
    </div>
  `;

  const data = await EcoBinAPI.getAnalytics();

  document.getElementById("metric-row").innerHTML = data.metrics
    .map(
      (m) => `
      <div class="stat-card">
        <div class="stat-top">${m.label}</div>
        <div class="stat-value">${m.value}</div>
        <div class="stat-delta ${m.tone}">${m.delta}</div>
      </div>`
    )
    .join("");

  document.getElementById("chart-wrap").innerHTML = buildLineChart(data.weeklyTrend);
}

render();