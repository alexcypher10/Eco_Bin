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

  const currentUser = EcoBinAPI.getCachedUser();
  const isAdmin = currentUser && currentUser.role === "Administrator";

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3>Team access</h3>
        ${isAdmin
          ? `<button class="btn btn-secondary" id="invite-btn">+ Invite member</button>`
          : `<span class="muted" style="font-size:12px;">Only administrators can invite members</span>`
        }
      </div>
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
        <tbody id="team-tbody">
          ${team.map((t) => `<tr><td>${t.name}</td><td>${t.email}</td><td>${t.role}</td></tr>`).join("")}
        </tbody>
      </table>
      <p class="muted" id="invite-status" style="margin-top:12px;"></p>
    </div>`;

  if (!isAdmin) return;

  document.getElementById("invite-btn").addEventListener("click", openInviteModal);
}

function openInviteModal() {
  const existing = document.getElementById("invite-modal-overlay");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.id = "invite-modal-overlay";
  overlay.innerHTML = `
    <div class="modal-box">
      <h3 style="margin-bottom:4px;">Invite a team member</h3>
      <p class="muted" style="margin:0 0 18px;">They'll get a temporary password to sign in and change.</p>

      <form id="invite-form">
        <div class="field">
          <label for="invite-name">Full name</label>
          <input type="text" id="invite-name" placeholder="Jane Doe" required />
        </div>
        <div class="field">
          <label for="invite-email">Email address</label>
          <input type="email" id="invite-email" placeholder="jane@ecobin.io" required />
        </div>
        <div class="field">
          <label for="invite-role">Role</label>
          <select id="invite-role" class="select-field" style="width:100%;">
            <option value="Driver">Driver</option>
            <option value="Dispatcher">Dispatcher</option>
            <option value="Administrator">Administrator</option>
          </select>
        </div>
        <div class="form-error" id="invite-error"></div>
        <div style="display:flex; gap:10px; margin-top:6px;">
          <button type="button" class="btn btn-secondary" id="invite-cancel" style="flex:1;">Cancel</button>
          <button type="submit" class="btn btn-primary" id="invite-submit" style="flex:1;">Send invite</button>
        </div>
      </form>
    </div>`;

  document.body.appendChild(overlay);

  function closeModal() {
    overlay.remove();
  }

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeModal();
  });
  document.getElementById("invite-cancel").addEventListener("click", closeModal);

  document.getElementById("invite-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorBox = document.getElementById("invite-error");
    errorBox.classList.remove("visible");

    const name = document.getElementById("invite-name").value.trim();
    const email = document.getElementById("invite-email").value.trim();
    const role = document.getElementById("invite-role").value;
    const submitBtn = document.getElementById("invite-submit");

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";

    try {
      const result = await EcoBinAPI.inviteTeamMember({ name, email, role });
      closeModal();
      const status = document.getElementById("invite-status");
      if (status) {
        status.textContent = `Invited ${result.name} (${result.role}). Temporary password: ${result.tempPassword}`;
      }
      const tbody = document.getElementById("team-tbody");
      if (tbody) {
        tbody.insertAdjacentHTML(
          "beforeend",
          `<tr><td>${result.name}</td><td>${result.email}</td><td>${result.role}</td></tr>`
        );
      }
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.classList.add("visible");
      submitBtn.disabled = false;
      submitBtn.textContent = "Send invite";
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
        <button id="logout-btn" style="margin-top:14px; color:var(--red-600); border-top:1px solid var(--border); padding-top:14px;">Log out</button>
      </nav>
      <div id="settings-content"></div>
    </div>
  `;

  document.getElementById("logout-btn").addEventListener("click", () => {
    if (confirm("Sign out of EcoBin?")) EcoBinAPI.logout();
  });

  renderSection("profile");

  document.getElementById("settings-nav").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || btn.id === "logout-btn") return;
    document.querySelectorAll("#settings-nav button[data-key]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderSection(btn.dataset.key);
  });
}

render();