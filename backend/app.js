/* =========================================================
   EcoBin — App shell (sidebar + topbar)
   Renders the shared navigation into any page that includes
   a <div id="app-shell"> and sets window.ECOBIN_PAGE.
   ========================================================= */

const ICONS = {
  dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>',
  bins: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
  collections: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="7" width="15" height="10" rx="1"/><path d="M16 10h4l3 3v4h-7z"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></svg>',
  analytics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 14l4-4 3 3 5-6"/></svg>',
  reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h6"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="7" width="15" height="10" rx="1"/><path d="M16 10h4l3 3v4h-7z"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 14l4-4 3 3 5-6"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 4 13c0-6 7-11 15-11 0 9-4 18-11 18z"/><path d="M4 20c3-3 6-6 15-15"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
};

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", href: "dashboard.html", icon: "dashboard" },
  { key: "bins", label: "Smart Bins", href: "bins.html", icon: "bins" },
  { key: "collections", label: "Collections", href: "collections.html", icon: "collections" },
  { key: "analytics", label: "Analytics", href: "analytics.html", icon: "analytics" },
  { key: "reports", label: "Reports", href: "reports.html", icon: "reports" },
  { key: "settings", label: "Settings", href: "settings.html", icon: "settings" },
];

function renderSidebar(activeKey) {
  const links = NAV_ITEMS.map(
    (item) => `
      <a class="nav-link ${item.key === activeKey ? "active" : ""}" href="${item.href}">
        ${ICONS[item.icon]}
        <span>${item.label}</span>
      </a>`
  ).join("");

  return `
    <aside class="sidebar">
      <div class="brand">
        <span class="brand-dot"></span>
        <div>
          <div class="brand-name">EcoBin</div>
          <div class="brand-sub">Smart Waste System</div>
        </div>
      </div>
      <nav class="nav-group">${links}</nav>
      <div class="sidebar-help">
        <p>Need help?</p>
        <p>Contact the EcoBin support team.</p>
      </div>
    </aside>`;
}

function renderTopbar({ title, showSearch = true }) {
  return `
    <header class="topbar">
      <button class="hamburger-btn" id="hamburger-btn" aria-label="Open menu">
        ${ICONS.menu}
      </button>
      <h1>${title}</h1>
      ${showSearch ? `
      <div class="topbar-search">
        ${ICONS.search}
        <input type="text" placeholder="Search bins, zones or reports" />
      </div>` : "<div></div>"}
      <div class="topbar-right">
        <button class="icon-btn" aria-label="Notifications">
          ${ICONS.bell}
          <span class="dot"></span>
        </button>
        <div class="user-chip" id="user-chip">
          <div class="avatar">A</div>
          <div class="user-chip-text">
            <div class="name">Admin User</div>
            <div class="role">Administrator</div>
          </div>
        </div>
      </div>
    </header>`;
}

function mountShell({ page, title, showSearch = true }) {
  if (!EcoBinAPI.isAuthenticated()) {
    window.location.href = "index.html";
    return;
  }

  const shell = document.getElementById("app-shell");
  if (!shell) return;
  shell.innerHTML = `
    ${renderSidebar(page)}
    <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
    <div class="main">
      ${renderTopbar({ title, showSearch })}
      <div class="content" id="page-content"></div>
    </div>`;

  const sidebar = shell.querySelector(".sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  const hamburgerBtn = document.getElementById("hamburger-btn");

  function openSidebar() {
    sidebar.classList.add("open");
    backdrop.classList.add("visible");
  }
  function closeSidebar() {
    sidebar.classList.remove("open");
    backdrop.classList.remove("visible");
  }

  if (hamburgerBtn) hamburgerBtn.addEventListener("click", openSidebar);
  if (backdrop) backdrop.addEventListener("click", closeSidebar);

  const userChip = document.getElementById("user-chip");
  if (userChip) {
    userChip.style.cursor = "pointer";
    userChip.title = "Click to sign out";
    userChip.addEventListener("click", () => {
      if (confirm("Sign out of EcoBin?")) EcoBinAPI.logout();
    });
  }

  EcoBinAPI.getCurrentUser()
    .then((user) => {
      const nameEl = document.querySelector("#user-chip .name");
      const roleEl = document.querySelector("#user-chip .role");
      const avatarEl = document.querySelector("#user-chip .avatar");
      if (nameEl) nameEl.textContent = user.name;
      if (roleEl) roleEl.textContent = user.role;
      if (avatarEl) avatarEl.textContent = user.name.charAt(0).toUpperCase();
    })
    .catch(() => {});
}

function badgeClass(status) {
  return { normal: "normal", attention: "attention", nearly: "nearly", scheduled: "scheduled" }[status] || "normal";
}

function badgeLabel(status) {
  return { normal: "Normal", attention: "Attention", nearly: "Nearly full", scheduled: "Scheduled" }[status] || status;
}

function fillColor(fill) {
  if (fill >= 85) return "var(--red-600)";
  if (fill >= 70) return "var(--amber-600)";
  return "var(--mint-500)";
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}