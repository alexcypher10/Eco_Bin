mountShell({ page: "reports", title: "Reports" });

async function render() {
  const content = document.getElementById("page-content");

  content.innerHTML = `
    <div class="page-header">
      <div>
        <h2>Reports</h2>
        <p>Download or generate reports for your zones and collection teams.</p>
      </div>
      <button class="btn btn-primary">+ Generate report</button>
    </div>

    <div class="card">
      <div class="report-list" id="report-list"></div>
    </div>
  `;

  const reports = await EcoBinAPI.getReports();

  document.getElementById("report-list").innerHTML = reports
    .map(
      (r) => `
      <div class="report-row">
        <div class="report-icon">${ICONS[r.icon]}</div>
        <div class="report-info">
          <div class="rp-title">${r.title}</div>
          <div class="rp-sub">${r.sub}</div>
        </div>
        <button class="btn btn-secondary">Download</button>
      </div>`
    )
    .join("");
}

render();