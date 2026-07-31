mountShell({ page: "settings", title: "Settings", showSearch: false });

const SETTINGS_TABS = [
  { key: "profile", label: "Profile" },
  { key: "notifications", label: "Notifications" },
  { key: "thresholds", label: "Bin thresholds" },
  { key: "team", label: "Team access" },
];

function profileSection() {
  return `
    <div class="card">
      <h3 style="margin-bottom:18px;">Profile</h3>
      <div class="form-grid">
        <div class="field"><label>Full name</label><input value="Admin User" /></div>
        <div class="field"><label>Email address</label><input value="admin@ecobin.io" /></div>
        <div class="field"><label>Role</label><input value="Administrator" disabled /></div>
        <div class="field"><label>Municipality / campus</label><input value="Riverside Metro" /></div>
      </div>
      <button class="btn btn-primary">Save changes</button>
    </div>`;
}

function notificationsSection() {
  const rows = [
    ["Bin nearly full alerts", "Notify when a bin passes 80% capacity", true],
    ["Sensor offline alerts", "Notify when a bin sensor stops reporting", true],
    ["Route completion summary", "Daily email summary of completed routes", false],
    ["Weekly report digest", "Email a performance digest every Monday", true],
  ];
  return `
    <div class="card">
      <h3 style="margin-bottom:6px;">Notifications</h3>
      <p class="muted" style="margin:0 0 8px;">Choose what you get notified about.</p>
      ${rows
        .map(
          ([title, sub, checked]) => `
        <div class="toggle-row">
          <div>
            <div class="t-title">${title}</div>
            <div class="t-sub">${sub}</div>
          </div>
          <label class="switch">
            <input type="checkbox" ${checked ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </div>`
        )
        .join("")}
    </div>`;
}

async function thresholdsSection(container) {
  container.innerHTML = `<div class="card"><p class="muted">Loading thresholds…</p></div>`;
  let settings = {};
  try {
    settings = await EcoBinAPI.getSettings();
  } catch (err) {
    container.innerHTML = `<div class="card"><p class="muted">${err.message}</p></div>`;
    return;
  }

  container.innerHTML = `
    <div class="card">
      <h3 style="margin-bottom:6px;">Bin thresholds</h3>
      <p class="muted" style="margin:0 0 18px;">Set the fill levels that trigger status changes.</p>
      <div class="form-grid">
        <div class="field"><label>"Nearly full" threshold (%)</label><input type="number" id="th-nearly" value="${settings.nearly_full_threshold ?? 75}" /></div>
        <div class="field"><label>"Attention" threshold (%)</label><input type="number" id="th-attention" value="${settings.attention_threshold ?? 90}" /></div>
        <div class="field"><label>Low battery threshold (%)</label><input type="number" id="th-battery" value="${settings.low_battery_threshold ?? 20}" /></div>
        <div class="field"><label>Sensor offline after (hours)</label><input type="number" id="th-offline" value="${settings.sensor_offline_hours ?? 6}" /></div>
      </div>
      <button class="btn btn-primary" id="save-thresholds">Save thresholds</button>
      <span class="muted" id="threshold-status" style="margin-left:12px;"></span>
    </div>`;

  document.getElementById("save-thresholds").addEventListener("click", async () => {
    const status = document.getElementById("threshold-status");
    status.textContent = "Saving…";
    try {
      await EcoBinAPI.updateSettings({
        nearly_full_threshold: document.getElementById("th-nearly").value,
        attention_threshold: document.getElementById("th-attention").value,
        low_battery_threshold: document.getElementById("th-battery").value,
        sensor_offline_hours: document.getElementById("th-offline").value,
      });
      status.textContent = "Saved.";
    } catch (err) {
      status.textContent = err.message;
    }
  });
}

async function teamSection(container) {
  container.innerHTML = `<div class="card"><p class="muted">Loading team…</p></div>`;
  let team = [];
  try {
    team = await EcoBinAPI.getTeam();
  } catch (err) {
    container.innerHTML = `<div class="card"><p class="muted">${err.message}</p></div>`;
    return;
  }

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3>Team access</h3>
        <button class="btn btn-secondary" id="invite-btn">+ Invite member</button>
      </div>
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
        <tbody id="team-tbody">
          ${team.map((t) => `<tr><td>${t.name}</td><td>${t.email}</td><td>${t.role}</td></tr>`).join("")}
        </tbody>
      </table>
      <p class="muted" id="invite-status" style="margin-top:12px;"></p>
    </div>`;

  document.getElementById("invite-btn").addEventListener("click", async () => {
    const name = prompt("Team member's name:");
    if (!name) return;
    const email = prompt("Team member's email:");
    if (!email) return;
    const role = prompt("Role (e.g. Driver, Dispatcher):", "Driver") || "Driver";

    const status = document.getElementById("invite-status");
    status.textContent = "Sending invite…";
    try {
      const result = await EcoBinAPI.inviteTeamMember({ name, email, role });
      status.textContent = `Invited ${result.name}. Temporary password: ${result.tempPassword}`;
      document.getElementById("team-tbody").insertAdjacentHTML(
        "beforeend",
        `<tr><td>${result.name}</td><td>${result.email}</td><td>${result.role}</td></tr>`
      );
    } catch (err) {
      status.textContent = err.message;
    }
  });
}

const SECTION_RENDERERS = {
  profile: profileSection,
  notifications: notificationsSection,
  thresholds: thresholdsSection,
  team: teamSection,
};

const ASYNC_SECTIONS = new Set(["thresholds", "team"]);

function renderSection(key) {
  const container = document.getElementById("settings-content");
  if (ASYNC_SECTIONS.has(key)) {
    SECTION_RENDERERS[key](container);
  } else {
    container.innerHTML = SECTION_RENDERERS[key]();
  }
}

function render() {
  const content = document.getElementById("page-content");

  content.innerHTML = `
    <div class="page-header">
      <div>
        <h2>Settings</h2>
        <p>Manage your account, alerts, and team access.</p>
      </div>
    </div>

    <div class="settings-grid">
      <nav class="settings-nav" id="settings-nav">
        ${SETTINGS_TABS.map(
          (t, i) => `<button data-key="${t.key}" class="${i === 0 ? "active" : ""}">${t.label}</button>`
        ).join("")}
      </nav>
      <div id="settings-content"></div>
    </div>
  `;

  renderSection("profile");

  document.getElementById("settings-nav").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    document.querySelectorAll("#settings-nav button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderSection(btn.dataset.key);
  });
}

render();
