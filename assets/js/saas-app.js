/* ============================================================================
   GK Studio — Multi-Brand Social Automation Frontend (saas-app.js v2.1)
   Fixes:
   - Live v21 analytics_weekly payload parsing (yt.channel, yt.week, yt.perVideo,
     ig.profile, ig.weeklyTotals, fb.profile, fb.weeklyReelTotals, th.profile)
   - Enriches Channel Cards with real Channel Name, @handle, Avatar, Live
     Subscribers/Followers, and Total Views/Posts automatically
   - Persistent Live Verification Proof Box inside each Channel Card on Verify
   - Zero horizontal overflow on Mobile (card-based responsive metrics list)
   ============================================================================ */
(function () {
  const sb = window.supabase.createClient(
    window.APP_CONFIG.SUPABASE_URL,
    window.APP_CONFIG.SUPABASE_ANON_KEY
  );
  const FN = window.APP_CONFIG.SUPABASE_URL + "/functions/v1";

  const state = {
    session: null,
    view: "brands",
    brands: [],
    activeBrandId: localStorage.getItem("gk_active_brand_id") || null,
    connectors: [],
    workspaceLinks: [],
    queueRows: [],
    queueFilter: "all",
    queueScope: "brand",
    analyticsRows: [],
    selectedWeekIdx: 0,
    gatewayToken: "",
    verifyProofs: {}, // slug -> { ok, headline, account, provider, details[], checkedAt, error }
  };

  const NAV_ITEMS = [
    { id: "brands", label: "Brands" },
    { id: "connections", label: "Connections" },
    { id: "queue", label: "Queue" },
    { id: "analytics", label: "Analytics" },
    { id: "settings", label: "Settings" },
  ];

  const SOCIAL_PLATFORMS = [
    { slug: "youtube", name: "YouTube", unit: "Subscribers", icon: () => BrandIcons.youtube(22) },
    { slug: "instagram", name: "Instagram", unit: "Followers", icon: () => BrandIcons.instagram(22) },
    { slug: "facebook", name: "Facebook Page", unit: "Followers", icon: () => BrandIcons.facebook(22) },
    { slug: "threads", name: "Threads", unit: "Followers", icon: () => BrandIcons.threads(22) },
  ];

  const $ = (id) => document.getElementById(id);

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  function fmtNum(v) {
    if (v == null || v === "") return "—";
    const n = Number(v);
    return Number.isFinite(n) ? n.toLocaleString("en-IN") : String(v);
  }

  function fmtIst(iso) {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }) + " IST";
    } catch {
      return String(iso);
    }
  }

  function timeAgo(iso) {
    if (!iso) return "Synced";
    const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return diffMin + "m ago";
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return diffHr + "h ago";
    return Math.floor(diffHr / 24) + "d ago";
  }

  function initials(name) {
    const clean = String(name || "GK").replace(/^@/, "").trim();
    const parts = clean.split(/\s+/);
    return ((parts[0]?.[0] || "") + (parts[1]?.[0] || parts[0]?.[1] || "")).toUpperCase() || "GK";
  }

  function toast(msg, type = "ok") {
    const host = $("toastHost");
    const div = document.createElement("div");
    div.className = "toast " + type;
    div.textContent = msg;
    host.appendChild(div);
    setTimeout(() => div.remove(), 4200);
  }

  window.closeModal = (id) => {
    const el = $(id);
    if (el) el.classList.add("hidden");
  };

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("gk_theme", isDark ? "dark" : "light");
  }

  /* ---------------- Brand & Live Analytics Snapshot Helpers ---------------- */
  function getActiveBrand() {
    if (!state.brands.length) return null;
    return state.brands.find((b) => b.id === state.activeBrandId) || state.brands[0];
  }

  function getLatestBrandAnalytics(brandId) {
    const rows = state.analyticsRows.filter((r) => !r.brand_id || !brandId || brandId === "default-gkhackter" || r.brand_id === brandId);
    return rows[0] || null;
  }

  function setActiveBrand(id) {
    state.activeBrandId = id;
    localStorage.setItem("gk_active_brand_id", id);
    renderShellMeta();
    renderCurrentView();
  }

  function findConnector(slug) {
    return state.connectors.find((c) => c.slug === slug) || null;
  }

  function getAccountsForPlatform(slug, brandId) {
    const conn = findConnector(slug);
    if (!conn) return [];
    const accs = conn.connected_accounts || [];
    if (slug === "github" || slug === "google-drive") return accs;
    const isFirstBrand = state.brands[0] && state.brands[0].id === brandId;
    return accs.filter((a) => a.brand_id === brandId || (!a.brand_id && isFirstBrand));
  }

  function getPlatformStatus(slug, brandId) {
    const latestAn = getLatestBrandAnalytics(brandId);
    const ap = latestAn?.payload || {};
    let accs = getAccountsForPlatform(slug, brandId);
    let linkedIgPage = null;

    if (slug === "instagram" && !accs.length) {
      const fbAccs = getAccountsForPlatform("facebook", brandId);
      for (const fa of fbAccs) {
        const pages = (fa.extra_config && fa.extra_config.pages) || [];
        const igp = pages.find((p) => p.instagram_username || p.instagram_id);
        if (igp) {
          linkedIgPage = { parentAccount: fa, page: igp };
          break;
        }
      }
    }

    // Live profile enrichment from latest analytics_weekly payload
    let liveName = "";
    let liveHandle = "";
    let liveCount = null;
    let liveSecondary = "";
    let liveIssue = "";

    if (slug === "youtube" && ap.youtube?.channel) {
      const ch = ap.youtube.channel;
      liveName = ch.title || "";
      liveHandle = ch.customUrl || "";
      if (ch.subscribers != null) liveCount = ch.subscribers;
      if (ch.videoCount != null) liveSecondary = `${fmtNum(ch.videoCount)} videos · ${fmtNum(ch.totalViews)} views`;
    } else if (slug === "instagram" && ap.instagram?.profile) {
      const prof = ap.instagram.profile;
      liveName = prof.name || (prof.username ? "@" + prof.username : "");
      liveHandle = prof.username ? "@" + prof.username : "";
      if (prof.followers_count != null) liveCount = prof.followers_count;
      if (prof.media_count != null) liveSecondary = `${fmtNum(prof.media_count)} posts`;
    } else if (slug === "facebook" && ap.facebook?.profile) {
      const prof = ap.facebook.profile;
      liveName = prof.name || "";
      liveHandle = prof.id ? "Page ID: " + prof.id : "Facebook Page";
      if (prof.followers != null) liveCount = prof.followers;
      if (ap.facebook?.allTimeReelTotals?.count != null) liveSecondary = `${fmtNum(ap.facebook.allTimeReelTotals.count)} reels`;
    } else if (slug === "threads") {
      const prof = ap.threads?.profile || {};
      liveName = prof.name || (prof.username ? "@" + prof.username : "");
      liveHandle = prof.username ? "@" + prof.username : "";
      const thAuditErr = (ap.audit || []).find((a) => a.platform === "threads" && a.status === "error");
      if (thAuditErr?.detail) liveIssue = thAuditErr.detail;
    }

    if (linkedIgPage) {
      const p = linkedIgPage.page;
      const fa = linkedIgPage.parentAccount;
      return {
        connected: fa.status === "active",
        health: fa.health_status || (fa.last_error ? "action_needed" : "connected"),
        accountId: fa.id,
        displayName: liveName || p.instagram_name || (p.instagram_username ? "@" + p.instagram_username : "Instagram"),
        handle: liveHandle || (p.instagram_username ? "@" + p.instagram_username : (p.name || "Instagram Business")),
        avatar: p.avatar || "",
        followers: liveCount ?? p.followers_count ?? fa.follower_count ?? null,
        secondaryStat: liveSecondary,
        lastSynced: latestAn?.created_at || fa.last_synced_at || fa.updated_at,
        issueMsg: fa.health_message || fa.last_error || "",
        actionUrl: fa.health_action_url || "",
        viaFacebook: true,
      };
    }

    const active = accs.find((a) => a.status === "active") || accs[0];
    if (!active) {
      return { connected: false, health: "disconnected" };
    }

    const errText = String(active.health_message || active.last_error || liveIssue || "");
    const isCheckpoint = /checkpoint|challenge|security|verify|login/i.test(errText) || active.health_status === "action_needed";
    const health = isCheckpoint
      ? "action_needed"
      : active.status === "active"
      ? (active.health_status || "connected")
      : "expired";

    const ex = active.extra_config || {};
    const displayName = liveName || ex.channel_title || ex.page_name || ex.name || active.account_label || slug;
    const handle = liveHandle || ex.handle || ex.username || (slug === "facebook" && ex.pages?.[0]?.name) || active.account_label;

    return {
      connected: active.status === "active",
      health,
      accountId: active.id,
      displayName,
      handle,
      avatar: ex.avatar || (ex.pages?.[0]?.avatar) || "",
      followers: liveCount ?? active.follower_count ?? ex.followers_count ?? null,
      secondaryStat: liveSecondary,
      lastSynced: latestAn?.created_at || active.last_synced_at || active.updated_at,
      issueMsg: errText,
      actionUrl: active.health_action_url || (slug === "threads" && isCheckpoint ? "https://www.threads.com/" : ""),
    };
  }

  function hasAnyBrandAlert(brandId) {
    return SOCIAL_PLATFORMS.some((p) => {
      const st = getPlatformStatus(p.slug, brandId);
      return st.health === "action_needed" || st.health === "expired";
    });
  }

  /* ---------------- Data Loading ---------------- */
  async function loadAllData() {
    const [brandsRes, connRes, uwlRes, qRes, anRes, gwRes] = await Promise.all([
      sb.from("brands").select("*").order("created_at", { ascending: true }),
      sb.from("connectors").select("*, connected_accounts(*)").eq("is_active", true).order("created_at", { ascending: true }),
      sb.from("user_workspace_links").select("*").order("provider", { ascending: true }),
      sb.from("publish_queue").select("*").order("created_at", { ascending: false }).limit(60),
      sb.from("analytics_weekly").select("id, week_ending, brand_id, payload, drive_url, created_at").order("week_ending", { ascending: false }).limit(16),
      sb.from("gateway_tokens").select("token").maybeSingle(),
    ]);

    state.brands = brandsRes.data || [];
    if (!state.brands.length) {
      state.brands = [{
        id: "default-gkhackter",
        slug: "gkhackter",
        name: "GK HACKTER",
        drive_mode: "primary_folder",
        brand_defaults: { language: "hi", category_id: "28", ai_tag_default: true, trial_reel_default: false, trial_graduation_strategy: "SS_PERFORMANCE" },
        _virtual: true,
      }];
    }
    if (!state.brands.some((b) => b.id === state.activeBrandId)) {
      state.activeBrandId = state.brands[0].id;
      localStorage.setItem("gk_active_brand_id", state.activeBrandId);
    }

    state.connectors = connRes.data || [];
    state.workspaceLinks = uwlRes.data || [];
    state.queueRows = qRes.data || [];
    state.analyticsRows = anRes.data || [];
    state.gatewayToken = gwRes.data ? "Bearer " + gwRes.data.token : "";

    renderShellMeta();
    renderNav();
    renderCurrentView();
  }
  window.loadAllData = loadAllData;

  /* ---------------- Navigation & Shell ---------------- */
  function renderShellMeta() {
    const b = getActiveBrand();
    if (!b) return;
    const init = initials(b.name);
    $("deskBrandAvatar").textContent = init;
    $("mobBrandAvatar").textContent = init;
    $("deskBrandName").textContent = b.name;
    $("mobBrandName").textContent = b.name;

    const connectedCount = SOCIAL_PLATFORMS.filter((p) => getPlatformStatus(p.slug, b.id).connected).length;
    const alert = hasAnyBrandAlert(b.id);
    $("deskBrandSub").textContent = alert ? `${connectedCount}/4 • Action needed` : `${connectedCount}/4 channels live`;
    $("deskUserEmail").textContent = state.session?.user?.email || "";
  }

  function renderNav() {
    const b = getActiveBrand();
    const alert = b ? hasAnyBrandAlert(b.id) : false;

    $("deskNav").innerHTML = NAV_ITEMS.map((item) => `
      <button class="nav-item ${state.view === item.id ? "active" : ""}" onclick="switchTab('${item.id}')">
        <span class="nav-item-left">${BrandIcons.nav(item.id)}<span>${item.label}</span></span>
        ${item.id === "brands" && alert ? '<span class="alert-dot" title="Action needed"></span>' : ""}
      </button>
    `).join("");

    $("mobileBottomNav").innerHTML = NAV_ITEMS.map((item) => `
      <button class="bnav-item ${state.view === item.id ? "active" : ""}" onclick="switchTab('${item.id}')">
        ${BrandIcons.nav(item.id)}
        <span>${item.label}</span>
        ${item.id === "brands" && alert ? '<span class="bnav-dot"></span>' : ""}
      </button>
    `).join("");
  }

  window.switchTab = (tabId) => {
    if (!NAV_ITEMS.some((n) => n.id === tabId)) tabId = "brands";
    state.view = tabId;
    if (location.hash !== "#" + tabId) history.replaceState(null, "", "#" + tabId);
    document.querySelectorAll(".view-pane").forEach((el) => el.classList.add("hidden"));
    const activeEl = $("view-" + tabId);
    if (activeEl) activeEl.classList.remove("hidden");

    const titles = {
      brands: "Brands & Channels",
      connections: "Account Connections",
      queue: "Publish Queue",
      analytics: "Analytics",
      settings: "Settings",
    };
    if ($("deskPageTitle")) $("deskPageTitle").textContent = titles[tabId] || "GK Studio";

    renderNav();
    renderCurrentView();
    window.scrollTo(0, 0);
  };

  function renderCurrentView() {
    if (state.view === "brands") renderBrandsView();
    else if (state.view === "connections") renderConnectionsView();
    else if (state.view === "queue") renderQueueView();
    else if (state.view === "analytics") renderAnalyticsView();
    else if (state.view === "settings") renderSettingsView();
  }

  function renderVerifyProofHtml(slug) {
    const pr = state.verifyProofs[slug];
    if (!pr) return "";
    if (!pr.ok) {
      return `<div class="verify-proof-box err">
        <strong>✗ Verification Failed</strong>
        <div style="margin-top:3px">${esc(pr.error || "Check connection or reconnect.")}</div>
      </div>`;
    }
    const items = (pr.details || []).map((d) => `<li>${esc(d)}</li>`).join("");
    return `<div class="verify-proof-box">
      <strong>✓ ${esc(pr.headline || "Verified Live")}</strong>
      <div style="opacity:0.9;margin-top:2px">${esc(pr.account || slug)} &middot; Checked ${esc(pr.checkedAt)}</div>
      ${items ? `<ul>${items}</ul>` : ""}
    </div>`;
  }

  /* ---------------- VIEW 1: BRANDS & CHANNELS ---------------- */
  function renderBrandsView() {
    const b = getActiveBrand();
    if (!b) return;
    const container = $("view-brands");

    const alerts = [];
    SOCIAL_PLATFORMS.forEach((p) => {
      const st = getPlatformStatus(p.slug, b.id);
      if (st.health === "action_needed" || st.health === "expired") {
        alerts.push({ platform: p, status: st });
      }
    });

    const alertHtml = alerts.map(({ platform, status }) => `
      <div class="alert-banner">
        <div>
          <div class="alert-banner-title">${esc(platform.name)} needs a quick check for ${esc(b.name)}</div>
          <div class="alert-banner-desc">${esc(status.issueMsg.slice(0, 180) || "Confirm your login on the app to resume automated posting.")}</div>
        </div>
        <div class="alert-banner-actions">
          ${status.actionUrl ? `<a class="btn btn-warn btn-sm" href="${esc(status.actionUrl)}" target="_blank" rel="noopener">Fix on ${esc(platform.name)} ↗</a>` : ""}
          <button class="btn btn-secondary btn-sm" onclick="verifyPlatform('${platform.slug}', this)">Re-check</button>
        </div>
      </div>
    `).join("");

    const cardsHtml = SOCIAL_PLATFORMS.map((p) => {
      const st = getPlatformStatus(p.slug, b.id);
      let pillHtml = '<span class="pill pill-idle"><span class="pill-dot"></span>Not Connected</span>';
      if (st.health === "action_needed") {
        pillHtml = '<span class="pill pill-warn"><span class="pill-dot"></span>Action Needed</span>';
      } else if (st.health === "expired") {
        pillHtml = '<span class="pill pill-err"><span class="pill-dot"></span>Reconnect</span>';
      } else if (st.connected) {
        pillHtml = '<span class="pill pill-ok"><span class="pill-dot"></span>Connected</span>';
      }

      const identityHtml = st.connected || st.health === "action_needed" || st.health === "expired"
        ? `<div class="channel-identity">
            ${st.avatar
              ? `<img class="acct-avatar" src="${esc(st.avatar)}" alt="${esc(st.displayName)}" loading="lazy" onerror="this.outerHTML='<span class=acct-avatar>${esc(initials(st.displayName))}</span>'" />`
              : `<span class="acct-avatar">${esc(initials(st.displayName))}</span>`}
            <div class="acct-meta">
              <div class="acct-name">${esc(st.displayName)}</div>
              <div class="acct-handle">${esc(st.handle)}${st.viaFacebook ? " · via Meta" : ""}</div>
            </div>
          </div>
          <div class="channel-metric">
            <div>
              <span class="metric-num tabular">${st.followers != null ? fmtNum(st.followers) : "Active"}</span>
              <span class="metric-unit">${st.followers != null ? p.unit : "Connected"}</span>
            </div>
            <span class="metric-sync">${esc(st.secondaryStat || timeAgo(st.lastSynced))}</span>
          </div>`
        : `<div class="channel-identity">
            <div class="muted" style="font-size:12.5px">Connect your ${esc(p.name)} account with 1 click. No API keys or developer apps needed.</div>
          </div>`;

      const issueHtml = st.issueMsg && (st.health === "action_needed" || st.health === "expired")
        ? `<div class="channel-issue">${esc(st.issueMsg.slice(0, 140))}</div>`
        : "";

      const proofHtml = renderVerifyProofHtml(p.slug);

      let footerHtml = `<button class="btn btn-primary btn-sm btn-full" onclick="connectSocial('${p.slug}')">Connect ${esc(p.name)}</button>`;
      if (st.health === "action_needed" && st.actionUrl) {
        footerHtml = `
          <a class="btn btn-warn btn-sm" style="flex:1" href="${esc(st.actionUrl)}" target="_blank" rel="noopener">Fix on ${esc(p.name)} ↗</a>
          <button class="btn btn-secondary btn-sm" onclick="verifyPlatform('${p.slug}', this)">Verify</button>
        `;
      } else if (st.connected || st.health === "expired") {
        footerHtml = `
          <button class="btn btn-secondary btn-sm" style="flex:1" onclick="verifyPlatform('${p.slug}', this)">Verify Live</button>
          <button class="btn btn-ghost btn-sm" onclick="connectSocial('${p.slug}')">Reconnect</button>
          ${!st.viaFacebook && st.accountId ? `<button class="btn btn-danger-ghost btn-sm" title="Disconnect" onclick="disconnectAccount('${st.accountId}')">✕</button>` : ""}
        `;
      }

      return `
        <article class="channel-card">
          <div class="channel-head">
            <div class="channel-brand">
              <span class="icon-wrap">${p.icon()}</span>
              <span>${esc(p.name)}</span>
            </div>
            ${pillHtml}
          </div>
          ${identityHtml}
          ${issueHtml}
          ${proofHtml}
          <div class="channel-footer">${footerHtml}</div>
        </article>
      `;
    }).join("");

    const defs = b.brand_defaults || {};
    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2>${esc(b.name)}</h2>
          <p>${b.drive_mode === "custom_drive" ? "Dedicated Brand Drive" : "Folder in Main Drive"} &middot; ${esc((defs.language || "hi").toUpperCase())} &middot; Trial Reels: ${defs.trial_reel_default ? "On" : "Off"}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-secondary btn-sm" onclick="openBrandModal('${esc(b.id)}')">Edit Brand</button>
          <button class="btn btn-primary btn-sm" onclick="openBrandModal()">+ New Brand</button>
        </div>
      </div>

      ${alertHtml}
      <div class="grid-4">${cardsHtml}</div>
    `;
  }

  /* ---------------- VIEW 2: ACCOUNT CONNECTIONS HUB ---------------- */
  function renderConnectionsView() {
    const container = $("view-connections");
    const ghAcc = getAccountsForPlatform("github")[0];
    const drvAcc = getAccountsForPlatform("google-drive")[0];
    const readyCount = (ghAcc?.status === "active" ? 1 : 0) + (drvAcc?.status === "active" ? 1 : 0);

    const matrixRows = state.brands.map((b) => {
      const dots = SOCIAL_PLATFORMS.map((p) => {
        const st = getPlatformStatus(p.slug, b.id);
        const cls = st.health === "action_needed" ? "pill-warn" : st.connected ? "pill-ok" : "pill-idle";
        const short = { youtube: "YT", instagram: "IG", facebook: "FB", threads: "TH" }[p.slug];
        return `<span class="pill ${cls}" style="padding:2px 7px;font-size:11px">${short}</span>`;
      }).join(" ");
      return `
        <div class="metric-row" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
          <div>
            <div style="font-weight:600;font-size:13.5px">${esc(b.name)}</div>
            <div class="muted" style="font-size:12px">${b.drive_mode === "custom_drive" ? "Separate Drive" : "Main Drive Folder"} &middot; ${esc(b.slug)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            ${dots}
            <button class="btn btn-secondary btn-sm" onclick="setActiveBrandAndOpen('${esc(b.id)}')">Manage</button>
          </div>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2>Account Connections</h2>
          <p>1 Primary GitHub + 1 Primary Google Drive shared across all brands.</p>
        </div>
        <span class="pill ${readyCount === 2 ? "pill-ok" : "pill-warn"}">${readyCount}/2 Engine Ready</span>
      </div>

      <div class="grid-2">
        <article class="channel-card">
          <div class="channel-head">
            <div class="channel-brand">
              <span class="icon-wrap">${BrandIcons.github(22)}</span>
              <div>
                <div>Primary GitHub</div>
                <div class="muted" style="font-size:12px;font-weight:400">Merges video parts via GitHub Actions</div>
              </div>
            </div>
            <span class="pill ${ghAcc?.status === "active" ? "pill-ok" : "pill-idle"}">
              <span class="pill-dot"></span>${ghAcc?.status === "active" ? "Connected" : "Not Connected"}
            </span>
          </div>
          <div class="channel-metric">
            <div><strong>${esc(ghAcc ? ghAcc.account_label : "Not linked")}</strong></div>
            <span class="metric-sync">gk-video-engine</span>
          </div>
          ${renderVerifyProofHtml("github")}
          <div class="channel-footer">
            <button class="btn btn-secondary btn-sm" style="flex:1" onclick="verifyPlatform('github', this)">Verify Live</button>
            <button class="btn btn-primary btn-sm" style="flex:1" onclick="connectWorkspace('github')">${ghAcc ? "Reconnect" : "Connect GitHub"}</button>
          </div>
        </article>

        <article class="channel-card">
          <div class="channel-head">
            <div class="channel-brand">
              <span class="icon-wrap">${BrandIcons.googleDrive(22)}</span>
              <div>
                <div>Primary Google Drive</div>
                <div class="muted" style="font-size:12px;font-weight:400">Stores brand folders, queue JSON &amp; analytics</div>
              </div>
            </div>
            <span class="pill ${drvAcc?.status === "active" ? "pill-ok" : "pill-idle"}">
              <span class="pill-dot"></span>${drvAcc?.status === "active" ? "Connected" : "Not Connected"}
            </span>
          </div>
          <div class="channel-metric">
            <div><strong>${esc(drvAcc ? drvAcc.account_label : "Not linked")}</strong></div>
            <span class="metric-sync">${drvAcc ? esc(timeAgo(drvAcc.updated_at)) : "1-Click OAuth"}</span>
          </div>
          ${renderVerifyProofHtml("google-drive")}
          <div class="channel-footer">
            <button class="btn btn-secondary btn-sm" style="flex:1" onclick="verifyPlatform('google-drive', this)">Verify Live</button>
            <button class="btn btn-primary btn-sm" style="flex:1" onclick="connectSocial('google-drive')">${drvAcc ? "Reconnect" : "Connect Drive"}</button>
          </div>
        </article>
      </div>

      <div class="card section-gap">
        <div class="card-head">
          <div>
            <h3 class="card-title">All Brands Health</h3>
            <p class="card-sub">Check every brand's 4 channels at a glance.</p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="openBrandModal()">+ New Brand</button>
        </div>
        <div class="metric-list">${matrixRows}</div>
      </div>

      <details class="card section-gap">
        <summary style="cursor:pointer;font-weight:600;font-size:13.5px">Advanced: MCP Gateway Credentials (Optional)</summary>
        <p class="card-sub" style="margin-top:6px">Only needed for external MCP clients.</p>
        <div class="grid-2" style="margin-top:12px">
          <div class="field" style="margin-bottom:0">
            <label>MCP Gateway URL</label>
            <input class="input" readonly value="${esc(FN + "/mcp-gateway")}" onclick="this.select()" />
          </div>
          <div class="field" style="margin-bottom:0">
            <label>Authorization Header</label>
            <input class="input" readonly type="password" value="${esc(state.gatewayToken || "Not generated")}" onclick="this.type='text';this.select()" />
          </div>
        </div>
      </details>
    `;
  }

  /* ---------------- VIEW 3: PUBLISH QUEUE & v2.0 INSPECTOR ---------------- */
  function renderQueueView() {
    const container = $("view-queue");
    const b = getActiveBrand();

    let rows = state.queueRows.slice();
    if (state.queueScope === "brand" && b && !b._virtual) {
      rows = rows.filter((r) => !r.brand_id || r.brand_id === b.id);
    }
    if (state.queueFilter !== "all") {
      rows = rows.filter((r) => {
        if (state.queueFilter === "processing") return ["queued", "sharing", "merging", "scheduling"].includes(r.status);
        if (state.queueFilter === "failed") return r.status === "failed" || r.status === "partial";
        return r.status === state.queueFilter;
      });
    }

    const filters = [
      { id: "all", label: "All" },
      { id: "scheduled", label: "Scheduled" },
      { id: "processing", label: "Processing" },
      { id: "published", label: "Published" },
      { id: "failed", label: "Needs Attention" },
    ];

    const listHtml = rows.length
      ? rows.map((r) => {
          const pr = r.publish_results || {};
          const thumb = r.release_urls && r.release_urls.thumbnail;
          const statusCls = {
            published: "pill-ok",
            scheduled: "pill-accent",
            failed: "pill-err",
            partial: "pill-warn",
          }[r.status] || "pill-idle";

          const targets = [
            { label: "YT Short", data: pr.youtube },
            { label: pr.instagram_reel?.is_trial ? "IG Trial Reel" : "IG Reel", data: pr.instagram_reel },
            { label: "IG Story", data: pr.instagram_story },
            { label: "FB Reel", data: pr.facebook_reel },
            { label: "FB Story", data: pr.facebook_story },
            { label: "Threads", data: pr.threads },
          ].filter((t) => t.data);

          const pills = targets.map((t) => {
            const cls = t.data.ok
              ? (t.data.detail === "scheduled_for_cron" ? "pill-accent" : "pill-ok")
              : "pill-err";
            return `<span class="pill ${cls}" style="font-size:11px;padding:2px 8px">${esc(t.label)}</span>`;
          }).join("");

          return `
            <article class="queue-row" onclick="openQueueInspector('${esc(r.id)}')">
              ${thumb
                ? `<img class="queue-thumb" src="${esc(thumb)}" alt="" loading="lazy" onerror="this.style.display='none'" />`
                : `<div class="queue-thumb">9:16</div>`}
              <div class="queue-body">
                <div class="queue-top">
                  <div style="min-width:0;flex:1">
                    <div class="queue-title">${esc(r.youtube_title || r.slug)}</div>
                    <div class="queue-meta tabular">
                      ${esc(fmtIst(r.schedule_ist))}
                      ${r.schema_version === "2.0" ? ' &middot; <span style="color:var(--accent);font-weight:600">v2.0</span>' : ""}
                    </div>
                  </div>
                  <span class="pill ${statusCls}">${esc(r.status)}</span>
                </div>
                <div class="platform-pills">
                  ${pills || '<span class="muted" style="font-size:12px">Waiting for pipeline…</span>'}
                </div>
                ${r.error_message ? `<div class="channel-issue" style="margin-top:8px">${esc(r.error_message)}</div>` : ""}
              </div>
            </article>
          `;
        }).join("")
      : `<div class="card" style="text-align:center;padding:34px 18px">
          <div style="font-weight:600;margin-bottom:4px">No posts in this view</div>
          <div class="muted" style="font-size:13px">Drop a Schema v2.0 JSON in your brand's Drive queue folder and tap Scan Drive Queue.</div>
        </div>`;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2>Publish Queue</h2>
          <p>Tap any post to inspect per-platform links, First Comment, or retry.</p>
        </div>
        <button class="btn btn-primary btn-sm" onclick="scanDriveQueue(this)">Scan Drive Queue</button>
      </div>

      <div class="filter-bar">
        ${filters.map((f) => `
          <button class="filter-pill ${state.queueFilter === f.id ? "active" : ""}" onclick="setQueueFilter('${f.id}')">${f.label}</button>
        `).join("")}
        <button class="btn btn-secondary btn-sm" style="margin-left:auto" onclick="toggleQueueScope()">${state.queueScope === "brand" ? "This Brand" : "All Brands"}</button>
      </div>
      <div class="queue-list">${listHtml}</div>
    `;
  }

  window.setQueueFilter = (f) => { state.queueFilter = f; renderQueueView(); };
  window.toggleQueueScope = () => { state.queueScope = state.queueScope === "brand" ? "all" : "brand"; renderQueueView(); };

  window.openQueueInspector = (id) => {
    const r = state.queueRows.find((x) => x.id === id);
    if (!r) return;
    $("qdTitle").textContent = r.youtube_title || r.slug;
    $("qdSub").textContent = `${r.slug} • ${fmtIst(r.schedule_ist)} • Schema ${r.schema_version || "1.0"}`;

    const pr = r.publish_results || {};
    const v2 = r.payload_v2 || null;
    const firstComment = v2?.platforms?.youtube?.first_comment || v2?.platforms?.instagram?.feed_post?.first_comment || "";

    const targetRows = [
      ["YouTube", pr.youtube],
      ["Instagram Reel", pr.instagram_reel],
      ["Instagram Story", pr.instagram_story],
      ["Facebook Reel", pr.facebook_reel],
      ["Facebook Story", pr.facebook_story],
      ["Threads", pr.threads],
    ].map(([label, d]) => {
      if (!d) return "";
      const pill = d.ok
        ? `<span class="pill ${d.detail === "scheduled_for_cron" ? "pill-accent" : "pill-ok"}">${d.detail === "scheduled_for_cron" ? "Scheduled" : "Published"}</span>`
        : `<span class="pill pill-err">Error</span>`;
      const link = d.url ? `<a href="${esc(d.url)}" target="_blank" rel="noopener">View ↗</a>` : "";
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border-default)">
          <div>
            <div style="font-weight:600;font-size:13px">${label}</div>
            ${d.error ? `<div class="muted" style="font-size:12px;color:var(--err-fg)">${esc(d.error)}</div>` : ""}
          </div>
          <div style="display:flex;align-items:center;gap:10px">${link}${pill}</div>
        </div>
      `;
    }).join("");

    const canRetry = r.status === "failed" || r.status === "partial";
    const canRemove = ["scheduled", "partial", "scheduling", "merging", "failed"].includes(r.status);

    $("qdBody").innerHTML = `
      ${r.release_urls?.thumbnail ? `<img src="${esc(r.release_urls.thumbnail)}" alt="" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px;margin-bottom:14px;border:1px solid var(--border-default)" />` : ""}
      <div style="margin-bottom:16px">
        <div style="font-weight:600;font-size:12px;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px">Platform Status</div>
        ${targetRows || '<p class="muted">No platform results yet.</p>'}
      </div>
      ${firstComment ? `
        <div class="card" style="background:var(--bg-subtle);margin-bottom:14px;padding:12px">
          <div style="font-weight:600;font-size:12px;margin-bottom:4px">Auto First Comment (Guide + Prompt Link)</div>
          <div style="font-size:12.5px;white-space:pre-wrap;word-break:break-word">${esc(firstComment)}</div>
        </div>` : ""}
      <div class="card" style="background:var(--bg-subtle);margin-bottom:16px;padding:12px">
        <div style="font-weight:600;font-size:12px;margin-bottom:4px">Caption Preview</div>
        <div style="font-size:12.5px;white-space:pre-wrap;max-height:140px;overflow-y:auto">${esc(r.social_caption || r.youtube_description || "—")}</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${canRetry ? `<button class="btn btn-primary btn-sm" onclick="retryQueueJob('${esc(r.id)}', this)">Retry Job</button>` : ""}
        ${canRemove ? `<button class="btn btn-danger-ghost btn-sm" onclick="removeQueueJob('${esc(r.slug)}', this)">Remove Job</button>` : ""}
      </div>
    `;
    $("queueDrawer").classList.remove("hidden");
  };

  /* ---------------- VIEW 4: ANALYTICS OVERVIEW (FIXED FOR v21 + v1 PAYLOADS) ---------------- */
  function renderAnalyticsView() {
    const container = $("view-analytics");
    const b = getActiveBrand();
    const rows = state.analyticsRows.filter((r) => !r.brand_id || !b || b._virtual || r.brand_id === b.id);

    if (!rows.length) {
      container.innerHTML = `
        <div class="page-header">
          <div><h2>Analytics</h2><p>Weekly cross-platform performance</p></div>
          <button class="btn btn-primary btn-sm" onclick="generateAnalytics(this)">Generate Report</button>
        </div>
        <div class="card" style="text-align:center;padding:38px 18px">
          <div style="font-weight:600;margin-bottom:6px">No weekly analytics reports yet</div>
          <p class="muted" style="margin:0 0 16px">Tap Generate Report to pull the last 7 days from YouTube, Instagram, and Facebook.</p>
          <button class="btn btn-primary" onclick="generateAnalytics(this)">Generate Weekly Report</button>
        </div>
      `;
      return;
    }

    const active = rows[state.selectedWeekIdx] || rows[0];
    const p = active.payload || {};
    const yt = p.youtube || {};
    const ig = p.instagram || {};
    const fb = p.facebook || {};

    // Support BOTH v21 payload schema AND legacy v1 schema!
    const ytViews = yt.week?.views ?? yt.views ?? yt.channel?.totalViews ?? null;
    const ytWatchMin = yt.week?.estimatedMinutesWatched ?? yt.watchMinutes ?? null;
    const ytAvgPct = yt.week?.averageViewPercentage ?? yt.avgViewPct ?? null;
    const ytSubs = yt.channel?.subscribers ?? null;

    const igReach = ig.weeklyTotals?.reach ?? ig.accountTotals?.reach ?? (ig.account || []).find((m) => m.name === "reach")?.value ?? ig.allTime?.totals?.reach ?? null;
    const igFollowers = ig.profile?.followers_count ?? null;
    const igReelsCount = (ig.reels || []).length;

    const fbFollowers = fb.profile?.followers ?? fb.totals?.followers ?? null;
    const fbReelViews = fb.weeklyReelTotals?.totalPlays ?? fb.allTimeReelTotals?.totalPlays ?? fb.totals?.reelViews ?? null;

    const weekOptions = rows.map((w, i) => `<option value="${i}" ${i === state.selectedWeekIdx ? "selected" : ""}>Week ending ${esc(w.week_ending)}</option>`).join("");

    const ytListHtml = (yt.perVideo || []).slice(0, 8).map((v) => {
      const vidId = v.id || v.video || "";
      const vViews = v.weekViews ?? v.liveViews ?? v.views ?? 0;
      const vLikes = v.liveLikes ?? v.likes ?? 0;
      const vComments = v.liveComments ?? v.comments ?? 0;
      const vRet = v.avgViewPct != null ? Number(v.avgViewPct).toFixed(1) + "%" : null;
      return `
        <div class="metric-row">
          <a class="metric-row-title" href="https://www.youtube.com/watch?v=${esc(vidId)}" target="_blank" rel="noopener">${esc(v.title || vidId)}</a>
          <div class="metric-row-stats tabular">
            <span><strong>${fmtNum(vViews)}</strong> views</span>
            <span><strong>${fmtNum(vLikes)}</strong> likes</span>
            <span><strong>${fmtNum(vComments)}</strong> comments</span>
            ${vRet ? `<span><strong>${vRet}</strong> avg view</span>` : ""}
          </div>
        </div>
      `;
    }).join("");

    const igListHtml = (ig.reels || []).slice(0, 8).map((r) => {
      const avgSec = r.avgWatchMs ? (Number(r.avgWatchMs) / 1000).toFixed(1) + "s" : (r.avgWatchSec ? Number(r.avgWatchSec).toFixed(1) + "s" : null);
      return `
        <div class="metric-row">
          <div class="metric-row-title">${r.permalink ? `<a href="${esc(r.permalink)}" target="_blank" rel="noopener">${esc(r.caption || r.id)}</a>` : esc(r.caption || r.id)}</div>
          <div class="metric-row-stats tabular">
            <span><strong>${fmtNum(r.views)}</strong> views</span>
            <span><strong>${fmtNum(r.reach)}</strong> reach</span>
            <span><strong>${fmtNum(r.likes)}</strong> likes</span>
            <span><strong>${fmtNum(r.saves)}</strong> saves</span>
            ${avgSec ? `<span><strong>${avgSec}</strong> avg watch</span>` : ""}
          </div>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2>Analytics</h2>
          <p>Live 7-day &amp; profile performance for ${esc(b?.name || "Brand")}</p>
        </div>
        <button class="btn btn-primary btn-sm" onclick="generateAnalytics(this)">Generate Report</button>
      </div>

      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px">
        <select class="select" style="width:auto;min-width:190px" onchange="selectAnalyticsWeek(this.value)">${weekOptions}</select>
        ${active.drive_url ? `<a class="btn btn-secondary btn-sm" href="${esc(active.drive_url)}" target="_blank" rel="noopener">Open Weekly Report in Drive ↗</a>` : ""}
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">YouTube Views (7d)</div>
          <div class="kpi-value tabular">${fmtNum(ytViews)}</div>
          <div class="kpi-sub">${ytSubs != null ? fmtNum(ytSubs) + " subscribers" : (fmtNum(ytWatchMin) + " min watched")}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">YouTube Retention</div>
          <div class="kpi-value tabular">${ytAvgPct != null ? Number(ytAvgPct).toFixed(1) + "%" : "—"}</div>
          <div class="kpi-sub">${fmtNum(ytWatchMin)} min watched</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Instagram Reach</div>
          <div class="kpi-value tabular">${fmtNum(igReach)}</div>
          <div class="kpi-sub">${igFollowers != null ? fmtNum(igFollowers) + " followers · " : ""}${igReelsCount} reels</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Facebook Followers</div>
          <div class="kpi-value tabular">${fmtNum(fbFollowers)}</div>
          <div class="kpi-sub">${fmtNum(fbReelViews)} reel plays</div>
        </div>
      </div>

      <div class="grid-2 section-gap">
        <div class="card">
          <div class="card-head">
            <div style="display:flex;align-items:center;gap:8px">${BrandIcons.youtube(20)}<h3 class="card-title">YouTube Top Videos</h3></div>
          </div>
          <div class="metric-list">${ytListHtml || '<p class="muted">No videos in this window.</p>'}</div>
        </div>

        <div class="card">
          <div class="card-head">
            <div style="display:flex;align-items:center;gap:8px">${BrandIcons.instagram(20)}<h3 class="card-title">Instagram Reels</h3></div>
          </div>
          <div class="metric-list">${igListHtml || '<p class="muted">No reels in this window.</p>'}</div>
        </div>
      </div>
    `;
  }

  window.selectAnalyticsWeek = (idx) => { state.selectedWeekIdx = Number(idx); renderAnalyticsView(); };

  /* ---------------- VIEW 5: SETTINGS ---------------- */
  function renderSettingsView() {
    const container = $("view-settings");
    const theme = localStorage.getItem("gk_theme") || "system";
    container.innerHTML = `
      <div class="page-header">
        <div><h2>Settings</h2><p>Appearance, workspace account &amp; preferences</p></div>
      </div>
      <div class="grid-2">
        <div class="card">
          <h3 class="card-title">Appearance</h3>
          <p class="card-sub">Switch between crisp Light mode and Dark mode anytime.</p>
          <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
            <button class="btn ${theme === "light" ? "btn-primary" : "btn-secondary"} btn-sm" onclick="setThemeMode('light')">Light</button>
            <button class="btn ${theme === "dark" ? "btn-primary" : "btn-secondary"} btn-sm" onclick="setThemeMode('dark')">Dark</button>
            <button class="btn ${theme === "system" ? "btn-primary" : "btn-secondary"} btn-sm" onclick="setThemeMode('system')">System</button>
          </div>
        </div>

        <div class="card">
          <h3 class="card-title">Account</h3>
          <p class="card-sub">Signed in as <strong>${esc(state.session?.user?.email || "")}</strong></p>
          <div style="margin-top:14px;display:flex;gap:8px">
            <button class="btn btn-secondary btn-sm" onclick="logoutUser()">Sign Out</button>
          </div>
        </div>
      </div>
    `;
  }

  window.setThemeMode = (mode) => {
    localStorage.setItem("gk_theme", mode);
    const dark = mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    renderSettingsView();
  };

  /* ---------------- Actions (Central OAuth, Live Verify Proof, Brand CRUD) ---------------- */
  window.connectSocial = async (slug) => {
    const b = getActiveBrand();
    let targetSlug = slug;
    let label = b ? `${b.name} — ${slug}` : slug;
    if (slug === "instagram") targetSlug = "facebook";

    const conn = findConnector(targetSlug);
    if (!conn) return toast("Connector not configured on server yet.", "err");

    try {
      const { data: { session } } = await sb.auth.getSession();
      const res = await fetch(FN + "/oauth-connect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + session.access_token,
        },
        body: JSON.stringify({
          connector_id: conn.id,
          account_label: label,
          brand_id: slug === "google-drive" ? null : (b && !b._virtual ? b.id : null),
          return_to: window.location.origin + window.location.pathname + "#" + state.view,
        }),
      });
      const out = await res.json();
      if (out.authorize_url) window.location.href = out.authorize_url;
      else toast(out.error || "Could not start sign-in.", "err");
    } catch (e) {
      toast("Connection error: " + e.message, "err");
    }
  };

  window.connectWorkspace = async (slug) => {
    const conn = findConnector(slug);
    if (!conn) return toast("Connector not configured.", "err");
    if (conn.auth_type === "oauth2") return connectSocial(slug);
    const token = prompt("Paste GitHub Personal Access Token (repo + workflow scope):");
    if (!token) return;
    const { data: { user } } = await sb.auth.getUser();
    const { error } = await sb.from("connected_accounts").insert({
      user_id: user.id,
      connector_id: conn.id,
      account_label: "Primary GitHub",
      scope_level: "account",
      api_key_or_header_value: token.trim(),
    });
    if (error) return toast(error.message, "err");
    toast("GitHub connected!");
    loadAllData();
  };

  window.verifyPlatform = async (slug, btn) => {
    const orig = btn.textContent;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>';
    try {
      const { data: { session } } = await sb.auth.getSession();
      const res = await fetch(FN + "/verify-connector", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ slug, brand_id: getActiveBrand()?.id || null }),
      });
      const out = await res.json();
      const nowLabel = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
      state.verifyProofs[slug] = {
        ok: !!out.ok,
        headline: out.headline || (out.ok ? "Connected & Verified" : "Verification Failed"),
        account: out.account || slug,
        provider: out.provider || slug,
        details: out.details || [],
        error: out.error || "",
        checkedAt: nowLabel,
      };
      if (!out.ok) toast(`${slug}: ${out.error || "Verification failed"}`, "warn");
      else toast(`Verified: ${out.account || slug}`, "ok");
      renderCurrentView();
    } catch (e) {
      state.verifyProofs[slug] = { ok: false, error: e.message, checkedAt: "now" };
      toast("Verify failed: " + e.message, "err");
      renderCurrentView();
    } finally {
      btn.disabled = false;
      btn.textContent = orig;
    }
  };

  window.disconnectAccount = async (accountId) => {
    if (!confirm("Disconnect this account from the brand?")) return;
    const { error } = await sb.from("connected_accounts").delete().eq("id", accountId);
    if (error) return toast(error.message, "err");
    toast("Account disconnected.");
    loadAllData();
  };

  window.openBrandSwitcher = () => {
    renderBrandSwitcherList("");
    $("brandSearchInput").value = "";
    $("switcherModal").classList.remove("hidden");
    setTimeout(() => $("brandSearchInput").focus(), 50);
  };

  function renderBrandSwitcherList(query) {
    const q = query.trim().toLowerCase();
    const filtered = state.brands.filter((b) => !q || b.name.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q));
    $("brandSwitcherList").innerHTML = filtered.map((b) => {
      const active = b.id === state.activeBrandId;
      const alert = hasAnyBrandAlert(b.id);
      return `
        <button class="switcher-btn" style="${active ? "border-color:var(--accent);background:var(--accent-soft)" : ""}" onclick="selectBrandFromModal('${esc(b.id)}')">
          <div class="switcher-left">
            <span class="brand-avatar">${esc(initials(b.name))}</span>
            <div class="switcher-meta">
              <div class="switcher-name">${esc(b.name)}</div>
              <div class="switcher-sub">${esc(b.slug)} ${alert ? "• Action needed" : ""}</div>
            </div>
          </div>
          ${active ? '<span style="color:var(--accent);font-weight:700">✓</span>' : ""}
        </button>
      `;
    }).join("") || '<p class="muted" style="text-align:center;padding:12px">No matching brands.</p>';
  }

  window.selectBrandFromModal = (id) => { setActiveBrand(id); closeModal("switcherModal"); };
  window.setActiveBrandAndOpen = (id) => { setActiveBrand(id); switchTab("brands"); };

  window.openBrandModal = (brandId) => {
    const existing = brandId ? state.brands.find((b) => b.id === brandId && !b._virtual) : null;
    $("brandModalTitle").textContent = existing ? "Edit Brand Defaults" : "Create New Brand";
    $("bmId").value = existing ? existing.id : "";
    $("bmName").value = existing ? existing.name : "";
    $("bmSlugPreview").textContent = existing ? "Slug: " + existing.slug : "";
    const mode = existing?.drive_mode || "primary_folder";
    document.querySelectorAll('input[name="bmDriveMode"]').forEach((r) => { r.checked = r.value === mode; });
    syncDriveModeCards();

    const defs = existing?.brand_defaults || {};
    $("bmLang").value = defs.language || "hi";
    $("bmCat").value = defs.category_id || "28";
    $("bmAiDefault").checked = defs.ai_tag_default !== false;
    $("bmTrialDefault").checked = !!defs.trial_reel_default;
    $("bmTrialStrat").value = defs.trial_graduation_strategy || "SS_PERFORMANCE";
    $("brandModal").classList.remove("hidden");
  };

  function syncDriveModeCards() {
    const val = document.querySelector('input[name="bmDriveMode"]:checked')?.value || "primary_folder";
    $("bmDrivePrimaryCard").classList.toggle("selected", val === "primary_folder");
    $("bmDriveCustomCard").classList.toggle("selected", val === "custom_drive");
  }

  async function saveBrand() {
    const name = $("bmName").value.trim();
    if (!name) return toast("Please enter a brand name.", "warn");
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "brand-" + Date.now();
    const id = $("bmId").value;
    const driveMode = document.querySelector('input[name="bmDriveMode"]:checked')?.value || "primary_folder";
    const defaults = {
      language: $("bmLang").value,
      category_id: $("bmCat").value,
      ai_tag_default: $("bmAiDefault").checked,
      trial_reel_default: $("bmTrialDefault").checked,
      trial_graduation_strategy: $("bmTrialStrat").value,
      first_comment_mode: "guide_and_prompt_link",
    };

    const btn = $("btnSaveBrand");
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Saving';
    try {
      const { data: { user } } = await sb.auth.getUser();
      if (id) {
        const { error } = await sb.from("brands").update({ name, drive_mode: driveMode, brand_defaults: defaults, updated_at: new Date().toISOString() }).eq("id", id);
        if (error) throw error;
        toast("Brand updated.");
      } else {
        const { data, error } = await sb.from("brands").insert({ user_id: user.id, name, slug, drive_mode: driveMode, brand_defaults: defaults }).select().single();
        if (error) throw error;
        state.activeBrandId = data.id;
        localStorage.setItem("gk_active_brand_id", data.id);
        toast("Brand created!");
      }
      closeModal("brandModal");
      await loadAllData();
    } catch (e) {
      toast("Save failed: " + e.message, "err");
    } finally {
      btn.disabled = false;
      btn.textContent = "Save Brand";
    }
  }

  window.scanDriveQueue = async (btn) => {
    const orig = btn.textContent;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Scanning';
    try {
      const { data: { session } } = await sb.auth.getSession();
      const res = await fetch(FN + "/queue-worker?action=scan", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ action: "scan", brand_id: getActiveBrand()?.id || null }),
      });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "Scan failed");
      toast(out.found ? `Found ${out.found} file(s) → ${out.imported || 0} queued` : "Drive queue is empty.", "ok");
      await loadAllData();
    } catch (e) {
      toast("Scan error: " + e.message, "err");
    } finally {
      btn.disabled = false;
      btn.textContent = orig;
    }
  };

  window.retryQueueJob = async (id, btn) => {
    btn.disabled = true;
    try {
      const { data: { session } } = await sb.auth.getSession();
      const res = await fetch(FN + "/queue-worker?action=retry", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ id }),
      });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "Retry failed");
      toast("Job re-queued.");
      closeModal("queueDrawer");
      await loadAllData();
    } catch (e) {
      toast(e.message, "err");
      btn.disabled = false;
    }
  };

  window.removeQueueJob = async (slug, btn) => {
    if (!confirm("Remove " + slug + "? This deletes any scheduled YouTube draft and marks it removed.")) return;
    btn.disabled = true;
    try {
      const { data: { session } } = await sb.auth.getSession();
      const res = await fetch(FN + "/queue-worker?action=remove", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ slug }),
      });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "Remove failed");
      toast("Job removed.");
      closeModal("queueDrawer");
      await loadAllData();
    } catch (e) {
      toast(e.message, "err");
      btn.disabled = false;
    }
  };

  window.generateAnalytics = async (btn) => {
    const orig = btn.textContent;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Generating';
    try {
      const { data: { session } } = await sb.auth.getSession();
      const res = await fetch(FN + "/analytics-worker?action=run", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ action: "run", brand_id: getActiveBrand()?.id || null }),
      });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error || "Generation failed");
      toast("Weekly report generated!");
      await loadAllData();
    } catch (e) {
      toast("Analytics error: " + e.message, "err");
    } finally {
      btn.disabled = false;
      btn.textContent = orig;
    }
  };

  /* ---------------- Auth & Boot ---------------- */
  window.logoutUser = async () => {
    await sb.auth.signOut();
    initSession();
  };

  async function initSession() {
    const { data: { session } } = await sb.auth.getSession();
    state.session = session;
    if (!session) {
      $("authScreen").classList.remove("hidden");
      $("appShell").classList.add("hidden");
      $("mobileBottomNav").classList.add("hidden");
      return;
    }
    $("authScreen").classList.add("hidden");
    $("appShell").classList.remove("hidden");
    $("mobileBottomNav").classList.remove("hidden");

    const hashTab = (location.hash || "").replace(/^#/, "");
    if (NAV_ITEMS.some((n) => n.id === hashTab)) state.view = hashTab;
    await loadAllData();
    switchTab(state.view);
  }

  function bindEvents() {
    $("btnLogin").onclick = async () => {
      $("authMsg").textContent = "Signing in…";
      const { error } = await sb.auth.signInWithPassword({
        email: $("authEmail").value.trim(),
        password: $("authPassword").value,
      });
      $("authMsg").textContent = error ? error.message : "";
      if (!error) initSession();
    };
    $("btnSignup").onclick = async () => {
      $("authMsg").textContent = "Creating account…";
      const email = $("authEmail").value.trim();
      const password = $("authPassword").value;
      const { error } = await sb.auth.signUp({ email, password });
      if (error) { $("authMsg").textContent = error.message; return; }
      await sb.auth.signInWithPassword({ email, password });
      initSession();
    };
    $("btnLogoutDesk").onclick = logoutUser;
    $("btnThemeDesk").onclick = toggleTheme;
    $("btnThemeMob").onclick = toggleTheme;
    $("btnBrandSwitcherDesk").onclick = openBrandSwitcher;
    $("btnBrandSwitcherMob").onclick = openBrandSwitcher;
    $("btnNewBrandSide").onclick = () => openBrandModal();
    $("btnSaveBrand").onclick = saveBrand;
    $("brandSearchInput").oninput = (e) => renderBrandSwitcherList(e.target.value);
    $("bmName").oninput = (e) => {
      const slug = e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      $("bmSlugPreview").textContent = slug ? "Folder & slug: " + slug : "";
    };
    document.querySelectorAll('input[name="bmDriveMode"]').forEach((r) => {
      r.onchange = syncDriveModeCards;
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal("switcherModal");
        closeModal("brandModal");
        closeModal("queueDrawer");
      }
    });

    const params = new URLSearchParams(window.location.search);
    if (params.has("oauth_success")) {
      toast("Account connected successfully!", "ok");
      history.replaceState({}, document.title, window.location.pathname + window.location.hash);
    } else if (params.has("oauth_error")) {
      toast("Could not connect: " + params.get("oauth_error"), "err");
      history.replaceState({}, document.title, window.location.pathname + window.location.hash);
    }
  }

  bindEvents();
  initSession();
})();
