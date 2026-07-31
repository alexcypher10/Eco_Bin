mountShell({ page: "bins", title: "Bin Details", showSearch: false });

function getBinIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

function gaugeSvg(fill) {
  const r = 68;
  const c = 2 * Math.PI * r;
  const offset = c - (fill / 100) * c;
  const color = fillColor(fill);
  return `
    <svg width="160" height="160" viewBox="0 0 160 160">
      <circle cx="80" cy="80" r="${r}" fill="none" stroke="var(--border)" stroke-width="14" />
      <circle cx="80" cy="80" r="${r}" fill="none" stroke="${color}" stroke-width="14"
        stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${offset}" />
    </svg>`;
}

async function render() {
  const id = getBinIdFromUrl();
  const content = document.getElementById("page-content");

  if (!id) {
    content.innerHTML = `<div class="card empty-state"><h4>No bin selected</h4><p>Go back to <a href="bins.html">Smart Bins</a> and choose one.</p></div>`;
    return;
  }

  const bin = await EcoBinAPI.getBin(id);

  if (!bin) {
    content.innerHTML = `<div class="card empty-state"><h4>Bin not found</h4><p><a href="bins.html">Back to Smart Bins</a></p></div>`;
    return;
  }

  content.innerHTML = `
    <div class="page-header">
      <div>
        <h2>${bin.id}</h2>
        <p>${bin.location} · ${bin.zone}</p>
      </div>
      <div style="display:flex; gap:10px;">
        <button class="btn btn-secondary">Schedule collection</button>
        <button class="btn btn-primary">Dispatch truck</button>
      </div>
    </div>

    <div class="detail-grid">
      <div class="card">
        <div class="gauge-wrap">
          <div class="gauge">
            ${gaugeSvg(bin.fill)}
            <div class="gauge-value">
              <span class="num">${bin.fill}%</span>
              <span class="lbl">Fill level</span>
            </div>
          </div>

          <div class="kv-list">
            <div class="kv-row"><span class="k">Status</span><span class="v"><span class="badge ${badgeClass(bin.status)}">${badgeLabel(bin.status)}</span></span></div>
            <div class="kv-row"><span class="k">Battery</span><span class="v">${bin.battery}%</span></div>
            <div class="kv-row"><span class="k">Signal strength</span><span class="v">${bin.signal}</span></div>
            <div class="kv-row"><span class="k">Last updated</span><span class="v">${bin.updated}</span></div>
            <div class="kv-row"><span class="k">Last collection</span><span class="v">${bin.lastCollection}</span></div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Recent activity</h3>
        </div>
        <div class="timeline">
          <div class="timeline-item">
            <span class="timeline-dot"></span>
            <div class="timeline-body">
              <div class="t-title">Sensor reading updated — ${bin.fill}% full</div>
              <div class="t-time">${bin.updated}</div>
            </div>
          </div>
          <div class="timeline-item">
            <span class="timeline-dot"></span>
            <div class="timeline-body">
              <div class="t-title">Battery check completed — ${bin.battery}%</div>
              <div class="t-time">1 hour ago</div>
            </div>
          </div>
          <div class="timeline-item">
            <span class="timeline-dot"></span>
            <div class="timeline-body">
              <div class="t-title">Bin emptied by collection crew</div>
              <div class="t-time">${bin.lastCollection}</div>
            </div>
          </div>
          <div class="timeline-item">
            <span class="timeline-dot"></span>
            <div class="timeline-body">
              <div class="t-title">Bin registered in ${bin.zone}</div>
              <div class="t-time">3 months ago</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

render();