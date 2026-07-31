mountShell({ page: "bins", title: "Smart Bins" });

let allBins = [];
let filters = { search: "", zone: "All zones", status: "All statuses" };

async function render() {
  const content = document.getElementById("page-content");

  content.innerHTML = `
    <div class="page-header">
      <div>
        <h2>Smart Bins</h2>
        <p>Monitor bin status, capacity and sensor health in real time.</p>
      </div>
      <button class="btn btn-primary">+ Add smart bin</button>
    </div>

    <div class="card card-table">
      <div class="table-toolbar">
        <div class="search-field">
          ${ICONS.search}
          <input type="text" id="bin-search" placeholder="Search by bin ID or location…" />
        </div>
        <select class="select-field" id="zone-filter"></select>
        <select class="select-field" id="status-filter"></select>
      </div>

      <table>
        <thead>
          <tr>
            <th>Bin ID</th>
            <th>Location</th>
            <th>Fill level</th>
            <th>Status</th>
            <th>Last updated</th>
          </tr>
        </thead>
        <tbody id="bins-tbody"></tbody>
      </table>
      <div id="empty-state" class="empty-state hidden">
        <h4>No bins match your filters</h4>
        <p>Try a different search term or reset the filters.</p>
      </div>
    </div>
  `;

  allBins = await EcoBinAPI.getBins();

  const zones = ["All zones", ...new Set(allBins.map((b) => b.zone))];
  const statuses = ["All statuses", "normal", "attention", "nearly", "scheduled"];

  document.getElementById("zone-filter").innerHTML = zones
    .map((z) => `<option value="${z}">${z}</option>`)
    .join("");

  document.getElementById("status-filter").innerHTML = statuses
    .map((s) => `<option value="${s}">${s === "All statuses" ? s : badgeLabel(s)}</option>`)
    .join("");

  document.getElementById("bin-search").addEventListener("input", (e) => {
    filters.search = e.target.value.toLowerCase();
    renderRows();
  });
  document.getElementById("zone-filter").addEventListener("change", (e) => {
    filters.zone = e.target.value;
    renderRows();
  });
  document.getElementById("status-filter").addEventListener("change", (e) => {
    filters.status = e.target.value;
    renderRows();
  });

  renderRows();
}

function renderRows() {
  const tbody = document.getElementById("bins-tbody");
  const emptyState = document.getElementById("empty-state");

  const filtered = allBins.filter((b) => {
    const matchesSearch =
      !filters.search ||
      b.id.toLowerCase().includes(filters.search) ||
      b.location.toLowerCase().includes(filters.search);
    const matchesZone = filters.zone === "All zones" || b.zone === filters.zone;
    const matchesStatus = filters.status === "All statuses" || b.status === filters.status;
    return matchesSearch && matchesZone && matchesStatus;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }
  emptyState.classList.add("hidden");

  tbody.innerHTML = filtered
    .map(
      (b) => `
      <tr onclick="window.location.href='bin-detail.html?id=${encodeURIComponent(b.id)}'">
        <td class="bin-id">${b.id}</td>
        <td>${b.location}</td>
        <td>
          <div class="fill-bar-wrap">
            <div class="fill-bar-track"><div class="fill-bar-fill" style="width:${b.fill}%; background:${fillColor(b.fill)}"></div></div>
            <span>${b.fill}%</span>
          </div>
        </td>
        <td><span class="badge ${badgeClass(b.status)}">${badgeLabel(b.status)}</span></td>
        <td>${b.updated}</td>
      </tr>`
    )
    .join("");
}

render();