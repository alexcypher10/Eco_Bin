mountShell({ page: "dashboard", title: "Overview" });

const STAT_META = {
  totalBins: { label: "Total Smart Bins", icon: "bins", tone: "mint" },
  activeBins: { label: "Active Bins", icon: "dashboard", tone: "blue" },
  needsAttention: { label: "Needs Attention", icon: "alert", tone: "red" },
  collectionsToday: { label: "Collections Today", icon: "collections", tone: "amber" },
};

async function render() {
  const content = document.getElementById("page-content");
  const user = await EcoBinAPI.getCurrentUser();

  content.innerHTML = `
    <div class="page-header">
      <div>
        <h2>Good morning, ${user.name.split(" ")[0]}</h2>
        <p>Here is what is happening across your EcoBin network today.</p>
      </div>
    </div>

    <div class="stat-grid" id="stat-grid"></div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <div>
            <h3>Collection performance</h3>
            <div class="muted">Last 7 days</div>
          </div>
        </div>
        <div class="bars" id="bars"></div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Live collection activity</h3>
          <a class="link" href="collections.html">View all</a>
        </div>
        <div class="activity-list" id="activity-list"></div>
      </div>
    </div>
  `;

  const [stats, perf, activity] = await Promise.all([
    EcoBinAPI.getDashboardStats(),
    EcoBinAPI.getCollectionPerformance(),
    EcoBinAPI.getLiveActivity(),
  ]);

  const statGrid = document.getElementById("stat-grid");
  statGrid.innerHTML = Object.entries(stats)
    .map(([key, s]) => {
      const meta = STAT_META[key];
      return `
        <div class="stat-card">
          <div class="stat-top">
            <span class="stat-icon ${meta.tone}">${ICONS[meta.icon]}</span>
            ${meta.label}
          </div>
          <div class="stat-value">${s.value}</div>
          <div class="stat-delta ${s.tone}">${s.delta}</div>
        </div>`;
    })
    .join("");

  const max = Math.max(...perf.map((d) => d.value));
  const barsEl = document.getElementById("bars");
  barsEl.innerHTML = perf
    .map((d, i) => {
      const h = Math.round((d.value / max) * 100);
      const isPeak = i === perf.length - 1;
      return `
        <div class="bar-col">
          <div class="bar ${isPeak ? "peak" : ""}" style="height:${h}%"></div>
          <div class="bar-label">${d.day}</div>
        </div>`;
    })
    .join("");

  const activityEl = document.getElementById("activity-list");
  activityEl.innerHTML = activity
    .map(
      (a) => `
      <div class="activity-item">
        <span class="activity-dot ${a.tone}"></span>
        <div class="activity-text">
          <div class="title">${a.zone}</div>
          <div class="sub">${a.text}</div>
        </div>
        <span class="activity-time">${a.time}</span>
      </div>`
    )
    .join("");
}

render();