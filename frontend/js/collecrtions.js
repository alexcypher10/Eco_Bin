mountShell({ page: "collections", title: "Collections" });

const STATUS_TONE = {
  "In progress": "scheduled",
  Dispatched: "nearly",
  Scheduled: "normal",
  Completed: "normal",
};

async function render() {
  const content = document.getElementById("page-content");

  content.innerHTML = `
    <div class="page-header">
      <div>
        <h2>Collection routes</h2>
        <p>Track active trucks and optimize today's pickup schedule.</p>
      </div>
      <button class="btn btn-primary">+ Create route</button>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>Today's routes</h3>
        <span class="muted" id="route-count"></span>
      </div>
      <div class="route-list" id="route-list"></div>
    </div>
  `;

  const routes = await EcoBinAPI.getRoutes();
  document.getElementById("route-count").textContent = `${routes.length} routes`;

  document.getElementById("route-list").innerHTML = routes
    .map(
      (r) => `
      <div class="route-card">
        <div class="route-truck">${ICONS.truck}</div>
        <div class="route-info">
          <div class="r-title">${r.truckId} · ${r.driver}</div>
          <div class="r-sub"><span class="badge ${STATUS_TONE[r.status]}">${r.status}</span> &nbsp;${r.zone}</div>
          <div class="route-stops">
            ${r.stops.map((s) => `<span class="stop-chip">${s}</span>`).join("")}
          </div>
        </div>
        <div class="route-meta">
          <div class="r-eta">${r.eta}</div>
          <div class="r-label">${r.label}</div>
        </div>
      </div>`
    )
    .join("");
}

render();