/* ============================================================================
   GK Studio — Multi-Brand Social Automation Frontend (saas-app.js v2.2)
   Upgrades:
   - Complete Bilingual Engine (Hindi + English, keeping technical terms in English)
   - Fixed Instagram live stats (reads both camelCase ig.profile.followers/mediaCount
     AND snake_case + live Verify Live stats for YouTube, Instagram, Facebook, Threads)
   - Threads Checkpoint Step-by-Step Fix Guide Modal (with Reconnect & Verify Live)
   - Queue Status Summary Strip + Live Count Badges (All, Published, Scheduled,
     Processing, Failed/Attention, Deleted/Cancelled)
   - Simplified New Brand Modal with plain-language helper hints & collapsible Advanced
   - Canonical custom domain OAuth redirect (https://gkgameuniverse.com)
   - Deduplicated toast notifications
   ============================================================================ */
(function () {
  const sb = window.supabase.createClient(
    window.APP_CONFIG.SUPABASE_URL,
    window.APP_CONFIG.SUPABASE_ANON_KEY
  );
  const FN = window.APP_CONFIG.SUPABASE_URL + "/functions/v1";
  const CANONICAL_ORIGIN = "https://gkgameuniverse.com";

  /* ---------------- FULL BILINGUAL DICTIONARY (EN + HI with English Tech Terms) ---------------- */
  const I18N = {
    en: {
      nav_brands: "Brands",
      nav_connections: "Connections",
      nav_queue: "Queue",
      nav_analytics: "Analytics",
      nav_settings: "Settings",
      title_brands: "Brands & Channels",
      title_connections: "Account Connections",
      title_queue: "Publish Queue",
      title_analytics: "Analytics",
      title_settings: "Settings",
      btn_create_brand: "+ Create New Brand",
      btn_new_brand: "+ New Brand",
      btn_edit_brand: "Edit Brand",
      btn_logout: "Logout",
      btn_close: "Close",
      btn_cancel: "Cancel",
      btn_save_brand: "Save Brand",
      btn_verify_live: "Verify Live",
      btn_reconnect: "Reconnect",
      btn_connect: "Connect",
      btn_recheck: "Re-check",
      btn_fix_threads: "How to Fix",
      btn_open_threads: "Open threads.com ↗",
      btn_scan_drive: "Scan Drive Queue",
      btn_generate_report: "Generate Report",
      btn_open_drive_report: "Open Weekly Report in Drive ↗",
      btn_this_brand: "This Brand",
      btn_all_brands: "All Brands",
      btn_sign_in: "Sign In",
      btn_create_account: "Create Account",
      btn_sign_out: "Sign Out",
      auth_signin_title: "Sign in to GK Studio",
      auth_signup_title: "Create your GK Studio account",
      auth_sub: "Manage unlimited brands, social channels, scheduled queues, and weekly analytics from one workspace.",
      auth_email: "Email",
      auth_password: "Password",
      auth_new_here: "New to GK Studio?",
      auth_have_acc: "Already have an account?",
      auth_switch_signup: "Create an account",
      auth_switch_signin: "Sign in",
      footer_tagline: "<strong>GK Studio</strong> — Multi-brand publishing &amp; analytics for YouTube, Instagram, Facebook &amp; Threads.",
      status_connected: "Connected",
      status_not_connected: "Not Connected",
      status_action_needed: "Action Needed",
      status_reconnect: "Reconnect",
      connected_count: "{n}/4 connected",
      action_needed_short: "Action needed",
      drive_primary: "Folder in Main Google Drive",
      drive_dedicated: "Dedicated Google Drive",
      trial_reels_on: "Trial Reels: On",
      trial_reels_off: "Trial Reels: Off",
      not_connected_desc: "Connect this channel to auto-publish videos, reels, and stories for {brand}.",
      verify_ok_default: "Connected & Verified Live",
      verify_fail_title: "Verification Failed",
      checked_at: "Checked",
      alert_needs_check: "{platform} needs a quick check for {brand}",
      alert_default_desc: "Confirm your login or checkpoint on {platform} to resume automated publishing.",
      conn_sub: "1 Primary GitHub + 1 Primary Google Drive shared across all your brands.",
      conn_engine_ready: "{n}/2 Engine Ready",
      conn_gh_title: "Primary GitHub",
      conn_gh_sub: "Merges video parts via GitHub Actions",
      conn_drv_title: "Primary Google Drive",
      conn_drv_sub: "Stores brand folders, Queue JSON & Analytics",
      conn_not_linked: "Not connected yet",
      conn_all_brands_title: "All Brands Health",
      conn_all_brands_sub: "Check every brand's 4 channels at a glance.",
      queue_sub: "Tap any post to inspect per-platform links, First Comment, or retry.",
      q_all: "All",
      q_published: "Published",
      q_scheduled: "Scheduled",
      q_processing: "Processing",
      q_failed: "Failed / Attention",
      q_deleted: "Deleted / Cancelled",
      q_empty: "No posts found in this filter.",
      q_first_comment: "Auto First Comment (Guide + Prompt Link)",
      q_caption_preview: "Caption Preview",
      q_platform_status: "PLATFORM STATUS",
      q_view_live: "View ↗",
      q_retry: "Retry Failed Platforms",
      an_sub: "Live 7-day & profile performance for {brand}",
      an_week_ending: "Week ending",
      an_empty: "No weekly analytics report found yet. Click Generate Report to pull live data.",
      an_yt_views: "YouTube Views (7d)",
      an_yt_retention: "YouTube Retention",
      an_ig_reach: "Instagram Reach",
      an_fb_followers: "Facebook Followers",
      an_min_watched: "{n} min watched",
      an_subscribers: "{n} subscribers",
      an_followers_reels: "{f} followers · {r} reels",
      an_reel_plays: "{n} reel plays",
      an_yt_top: "YouTube Top Videos",
      an_ig_reels: "Instagram Reels",
      an_views_lbl: "views",
      an_likes_lbl: "likes",
      an_comments_lbl: "comments",
      an_avg_view_lbl: "avg view",
      an_reach_lbl: "reach",
      an_saves_lbl: "saves",
      an_avg_watch_lbl: "avg watch",
      set_sub: "Language, appearance, workspace account & preferences",
      set_lang_title: "Website Language (Hindi / English)",
      set_lang_sub: "Switch the full dashboard between Hindi (with English technical terms) and English.",
      set_theme_title: "Appearance",
      set_theme_sub: "Switch between crisp Light mode and Dark mode anytime.",
      set_light: "Light",
      set_dark: "Dark",
      set_system: "System",
      set_acc_title: "Account",
      set_signed_in_as: "Signed in as",
      bs_title: "Switch Brand",
      bs_sub: "Select a brand workspace or create a new one.",
      bs_search: "Search brands...",
      bm_create_title: "Create New Brand",
      bm_edit_title: "Edit Brand Settings",
      bm_sub: "Enter your channel or page name to set up a new brand workspace.",
      bm_name: "Brand Name *",
      bm_name_ph: "e.g. Food Masti or GK HACKTER",
      bm_name_help: "Your YouTube channel, Instagram page, or business name.",
      bm_lang: "Content Language",
      bm_lang_help: "Default language for titles, captions, and reports of this brand.",
      bm_adv_summary: "Advanced Settings (Optional — already set to best defaults)",
      bm_slug: "Brand Slug (URL & Folder Name)",
      bm_slug_ph: "auto-generated e.g. food-masti",
      bm_slug_help: "Auto-created from Brand Name. Used to match JSON files and Drive folders.",
      bm_drive_mode: "Google Drive Storage",
      bm_drive_mode_help: "Keep 'Main Google Drive' so all brands stay organized inside one Drive.",
      bm_drive_root: "Brand Google Drive Folder ID (Optional)",
      bm_drive_root_ph: "Leave blank to auto-link later",
      bm_drive_root_help: "Paste the folder ID from your Google Drive link if you already created a folder.",
      bm_category: "YouTube Category",
      bm_category_help: "Used automatically when uploading YouTube Shorts for this brand.",
      bm_ai_tag: "AI Content Label (YouTube)",
      bm_ai_tag_help: "Marks videos with YouTube's altered/synthetic media disclosure.",
      bm_trial: "Instagram Trial Reels (Test Before Main Feed)",
      bm_trial_help: "Trial Reels first show your Reel to non-followers to test engagement.",
      th_help_title: "How to Fix Threads Checkpoint",
      th_help_sub: "Why the Threads app opened normally and how to clear Meta's security check.",
      th_step1_title: "Why tapping threads.com didn't show the checkpoint",
      th_step1_desc: "On Android, tapping threads.com opens the Threads App directly to your normal feed. Meta's API checkpoint only appears in a web browser or Account Status.",
      th_step2_title: "Step 1: Clear the Checkpoint in Chrome Browser",
      th_step2_desc: "Open Chrome → Incognito tab → go to threads.com and log in with your Threads account. Complete any 'Confirm it's you' or 'Review account' prompt. Also check Threads App → Settings → Account → Account Status.",
      th_step3_title: "Step 2: Reconnect & Verify Live",
      th_step3_desc: "Once cleared, tap 'Reconnect Threads' below to get a fresh OAuth token, then tap 'Verify Live' to see your live @username and followers.",
      gh_title: "Connect Primary GitHub",
      gh_sub: "One GitHub token powers the video merge engine for all your brands.",
      gh_label: "Account Label",
      gh_repo: "Video Engine Repository (owner/repo)",
      gh_token: "Personal Access Token (repo + workflow scope)",
      gh_save: "Save & Connect",
      stat_subscribers: "Subscribers",
      stat_followers: "Followers",
      stat_videos: "Videos",
      stat_posts_reels: "Posts & Reels",
      stat_reels: "Reels",
      stat_views: "Total Views",
      stat_likes: "Page Likes",
      stat_status: "Status",
      stat_active: "Active",
      stat_ready: "Ready",
      toast_brand_saved: "Brand saved successfully!",
      toast_oauth_connected: "Connected {p} successfully!",
      toast_verified: "Verified: {acc}",
      toast_disconnected: "Account disconnected.",
      confirm_disconnect: "Disconnect this account from the brand?",
    },
    hi: {
      nav_brands: "Brands",
      nav_connections: "Connections",
      nav_queue: "Queue",
      nav_analytics: "Analytics",
      nav_settings: "Settings",
      title_brands: "Brands और Channels",
      title_connections: "Account Connections",
      title_queue: "Publish Queue",
      title_analytics: "Analytics रिपोर्ट",
      title_settings: "Settings",
      btn_create_brand: "+ नया Brand बनाएँ",
      btn_new_brand: "+ नया Brand",
      btn_edit_brand: "Brand बदलें",
      btn_logout: "Logout",
      btn_close: "बंद करें",
      btn_cancel: "रद्द करें",
      btn_save_brand: "Brand सेव करें",
      btn_verify_live: "Verify Live",
      btn_reconnect: "Reconnect",
      btn_connect: "Connect करें",
      btn_recheck: "दोबारा जाँचें",
      btn_fix_threads: "कैसे ठीक करें",
      btn_open_threads: "threads.com खोलें ↗",
      btn_scan_drive: "Drive Queue स्कैन करें",
      btn_generate_report: "नई रिपोर्ट बनाएँ",
      btn_open_drive_report: "Drive में Weekly Report खोलें ↗",
      btn_this_brand: "सिर्फ़ यह Brand",
      btn_all_brands: "सभी Brands",
      btn_sign_in: "Sign In करें",
      btn_create_account: "नया Account बनाएँ",
      btn_sign_out: "Sign Out करें",
      auth_signin_title: "GK Studio में Sign In करें",
      auth_signup_title: "अपना GK Studio Account बनाएँ",
      auth_sub: "एक ही जगह से अपने सभी Brands, Social Channels, Scheduled Queue और Weekly Analytics संभालें।",
      auth_email: "Email",
      auth_password: "Password",
      auth_new_here: "GK Studio पर नए हैं?",
      auth_have_acc: "पहले से Account है?",
      auth_switch_signup: "नया Account बनाएँ",
      auth_switch_signin: "Sign In करें",
      footer_tagline: "<strong>GK Studio</strong> — YouTube, Instagram, Facebook और Threads के लिए Multi-Brand Publishing व Analytics।",
      status_connected: "Connected",
      status_not_connected: "Connect नहीं है",
      status_action_needed: "ध्यान दें",
      status_reconnect: "Reconnect करें",
      connected_count: "{n}/4 Connected",
      action_needed_short: "सुधार ज़रूरी",
      drive_primary: "Main Google Drive फ़ोल्डर",
      drive_dedicated: "अलग Google Drive",
      trial_reels_on: "Trial Reels: चालू",
      trial_reels_off: "Trial Reels: बंद",
      not_connected_desc: "{brand} के Videos, Reels और Stories अपने आप Publish करने के लिए इस Channel को Connect करें।",
      verify_ok_default: "Live Verify हो गया",
      verify_fail_title: "Verification फेल हुआ",
      checked_at: "जाँच समय",
      alert_needs_check: "{brand} के {platform} में सुधार ज़रूरी है",
      alert_default_desc: "Auto-posting दोबारा शुरू करने के लिए {platform} पर अपना Login या Checkpoint कन्फ़र्म करें।",
      conn_sub: "1 Primary GitHub और 1 Primary Google Drive आपके सभी Brands के लिए एक साथ काम करते हैं।",
      conn_engine_ready: "{n}/2 Engine तैयार",
      conn_gh_title: "Primary GitHub",
      conn_gh_sub: "GitHub Actions से Video पार्ट्स जोड़ता है",
      conn_drv_title: "Primary Google Drive",
      conn_drv_sub: "Brand फ़ोल्डर, Queue JSON और Analytics सेव रखता है",
      conn_not_linked: "अभी Connect नहीं है",
      conn_all_brands_title: "सभी Brands की स्थिति",
      conn_all_brands_sub: "हर Brand के चारों Channels एक नज़र में देखें।",
      queue_sub: "किसी भी Post पर टैप करके उसके Platform Links, First Comment या Retry विकल्प देखें।",
      q_all: "सभी",
      q_published: "Publish हो चुके",
      q_scheduled: "Schedule हैं",
      q_processing: "Processing में",
      q_failed: "Failed / ध्यान दें",
      q_deleted: "Delete / Cancel",
      q_empty: "इस फ़िल्टर में अभी कोई Video या Post नहीं है।",
      q_first_comment: "Auto First Comment (Guide + Prompt Link)",
      q_caption_preview: "Caption प्रीव्यू",
      q_platform_status: "PLATFORM स्थिति",
      q_view_live: "देखें ↗",
      q_retry: "Failed Platforms दोबारा चलाएँ",
      an_sub: "{brand} का पिछले 7 दिनों का और Profile का Live प्रदर्शन",
      an_week_ending: "सप्ताह समाप्ति",
      an_empty: "अभी कोई Weekly Analytics रिपोर्ट नहीं है। Live डेटा लाने के लिए 'नई रिपोर्ट बनाएँ' दबाएँ।",
      an_yt_views: "YouTube Views (7 दिन)",
      an_yt_retention: "YouTube Retention",
      an_ig_reach: "Instagram Reach",
      an_fb_followers: "Facebook Followers",
      an_min_watched: "{n} मिनट देखा गया",
      an_subscribers: "{n} Subscribers",
      an_followers_reels: "{f} Followers · {r} Reels",
      an_reel_plays: "{n} Reel Plays",
      an_yt_top: "YouTube Top Videos",
      an_ig_reels: "Instagram Reels",
      an_views_lbl: "Views",
      an_likes_lbl: "Likes",
      an_comments_lbl: "Comments",
      an_avg_view_lbl: "Avg View",
      an_reach_lbl: "Reach",
      an_saves_lbl: "Saves",
      an_avg_watch_lbl: "Avg Watch",
      set_sub: "भाषा, थीम, Account और वेबसाइट की प्राथमिकताएँ",
      set_lang_title: "वेबसाइट की भाषा (हिन्दी / English)",
      set_lang_sub: "पूरी वेबसाइट को हिन्दी (अंग्रेज़ी Technical शब्दों के साथ) या English में बदलें।",
      set_theme_title: "थीम (Light / Dark)",
      set_theme_sub: "अपनी पसंद से Light या Dark मोड चुनें।",
      set_light: "Light",
      set_dark: "Dark",
      set_system: "System",
      set_acc_title: "Account जानकारी",
      set_signed_in_as: "लॉग-इन Email:",
      bs_title: "Brand बदलें",
      bs_sub: "काम करने के लिए कोई Brand चुनें या नया Brand बनाएँ।",
      bs_search: "Brand खोजें...",
      bm_create_title: "नया Brand बनाएँ",
      bm_edit_title: "Brand की Settings बदलें",
      bm_sub: "नया Brand शुरू करने के लिए बस चैनल या पेज का नाम और भाषा चुनें।",
      bm_name: "Brand का नाम *",
      bm_name_ph: "जैसे: Food Masti या GK HACKTER",
      bm_name_help: "यहाँ अपने YouTube चैनल, Instagram पेज या बिज़नेस का नाम लिखें।",
      bm_lang: "कंटेंट की भाषा",
      bm_lang_help: "इस Brand के टाइटल, कैप्शन और रिपोर्ट किस भाषा में रहेंगे।",
      bm_adv_summary: "Advanced Settings (वैकल्पिक — पहले से सही सेट हैं)",
      bm_slug: "Brand Slug (पहचान कोड)",
      bm_slug_ph: "अपने आप बन जाएगा जैसे food-masti",
      bm_slug_help: "यह Brand के नाम से अपने आप बनता है और JSON फ़ाइल व Drive फ़ोल्डर मिलाने के काम आता है।",
      bm_drive_mode: "Google Drive स्टोरेज",
      bm_drive_mode_help: "'Main Google Drive' चुनना सबसे बेहतर है ताकि सभी Brands एक ही Drive में रहें।",
      bm_drive_root: "Google Drive फ़ोल्डर ID (वैकल्पिक)",
      bm_drive_root_ph: "खाली छोड़ दें, बाद में भी जोड़ सकते हैं",
      bm_drive_root_help: "अगर आपने इस Brand का अलग Drive फ़ोल्डर बना रखा है तो उसका ID यहाँ डालें।",
      bm_category: "YouTube Category",
      bm_category_help: "YouTube Shorts अपलोड करते समय यह Category अपने आप चुनी जाएगी।",
      bm_ai_tag: "AI Content लेबल (YouTube)",
      bm_ai_tag_help: "YouTube की नीति के अनुसार AI से बने वीडियो पर अपने आप लेबल लगाता है।",
      bm_trial: "Instagram Trial Reels (टेस्ट रील)",
      bm_trial_help: "चालू रखने पर Reel पहले नए लोगों (non-followers) को दिखाकर टेस्ट की जाती है।",
      th_help_title: "Threads Checkpoint कैसे ठीक करें",
      th_help_sub: "Threads ऐप खुलने पर कुछ क्यों नहीं दिखा और इसे 1 मिनट में कैसे ठीक करें।",
      th_step1_title: "threads.com दबाने पर Checkpoint क्यों नहीं दिखा?",
      th_step1_desc: "फ़ोन में threads.com लिंक दबाते ही Android सीधे Threads App की नॉर्मल फ़ीड खोल देता है, जहाँ Meta का API Security Checkpoint नहीं दिखता।",
      th_step2_title: "स्टेप 1: Chrome Browser में लॉग-इन करके Checkpoint हटाएँ",
      th_step2_desc: "Chrome ब्राउज़र में Incognito टैब खोलें और threads.com पर जाकर लॉग-इन करें। वहाँ जो भी 'Confirm it's you' या Security Check दिखे उसे पूरा करें। साथ ही Threads App में Settings → Account → Account Status भी चेक करें।",
      th_step3_title: "स्टेप 2: नीचे से Reconnect और Verify Live दबाएँ",
      th_step3_desc: "Checkpoint हटते ही नीचे दिया गया 'Reconnect Threads' बटन दबाकर नया Token लें, फिर 'Verify Live' दबाते ही आपका असली @username और Followers दिख जाएँगे।",
      gh_title: "Primary GitHub जोड़ें",
      gh_sub: "एक ही GitHub Token आपके सभी Brands के वीडियो पार्ट्स जोड़ने का काम करता है।",
      gh_label: "Account का नाम",
      gh_repo: "Video Engine Repository (owner/repo)",
      gh_token: "Personal Access Token (repo + workflow अनुमति)",
      gh_save: "सेव करके Connect करें",
      stat_subscribers: "Subscribers",
      stat_followers: "Followers",
      stat_videos: "Videos",
      stat_posts_reels: "Posts & Reels",
      stat_reels: "Reels",
      stat_views: "कुल Views",
      stat_likes: "Page Likes",
      stat_status: "स्थिति",
      stat_active: "Active",
      stat_ready: "तैयार",
      toast_brand_saved: "Brand सफलतापूर्वक सेव हो गया!",
      toast_oauth_connected: "{p} सफलतापूर्वक Connect हो गया!",
      toast_verified: "Live Verify हुआ: {acc}",
      toast_disconnected: "Account हटा दिया गया।",
      confirm_disconnect: "क्या आप इस Account को इस Brand से हटाना चाहते हैं?",
    },
  };

  const state = {
    lang: localStorage.getItem("gk_lang") || "hi",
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
    verifyProofs: {},
    liveStats: {}, // slug -> { name, handle, avatarUrl, primaryValue, primaryLabel, secondaryText }
    slugManuallyEdited: false,
  };

  function t(key, vars) {
    const dict = I18N[state.lang] || I18N.en;
    let str = dict[key] != null ? dict[key] : (I18N.en[key] || key);
    if (vars) {
      Object.keys(vars).forEach((k) => {
        str = str.replace(new RegExp("\\{" + k + "\\}", "g"), String(vars[k]));
      });
    }
    return str;
  }

  const SOCIAL_PLATFORMS = [
    { slug: "youtube", name: "YouTube", icon: () => BrandIcons.youtube(22) },
    { slug: "instagram", name: "Instagram", icon: () => BrandIcons.instagram(22) },
    { slug: "facebook", name: "Facebook Page", icon: () => BrandIcons.facebook(22) },
    { slug: "threads", name: "Threads", icon: () => BrandIcons.threads(22) },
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
    if (!iso) return state.lang === "hi" ? "सिंक हो चुका" : "Synced";
    const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (diffMin < 1) return state.lang === "hi" ? "अभी-अभी" : "Just now";
    if (diffMin < 60) return diffMin + (state.lang === "hi" ? " मिनट पहले" : "m ago");
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return diffHr + (state.lang === "hi" ? " घंटे पहले" : "h ago");
    return Math.floor(diffHr / 24) + (state.lang === "hi" ? " दिन पहले" : "d ago");
  }

  function initials(name) {
    const clean = String(name || "GK").replace(/^@/, "").trim();
    const parts = clean.split(/\s+/);
    return ((parts[0]?.[0] || "") + (parts[1]?.[0] || parts[0]?.[1] || "")).toUpperCase() || "GK";
  }

  function toast(msg, type = "ok") {
    const host = $("toastHost");
    // Deduplicate: remove any existing toast with the same text
    Array.from(host.children).forEach((el) => {
      if (el.textContent === msg) el.remove();
    });
    // Keep at most 2 toasts on screen
    while (host.children.length >= 2) host.firstElementChild.remove();
    const div = document.createElement("div");
    div.className = "toast " + type;
    div.textContent = msg;
    host.appendChild(div);
    setTimeout(() => div.remove(), 3800);
  }

  window.closeModal = (id) => {
    const el = $(id);
    if (el) el.classList.add("hidden");
  };

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("gk_theme", isDark ? "dark" : "light");
    if (state.view === "settings") renderSettingsView();
  }

  function applyStaticI18n() {
    document.documentElement.lang = state.lang === "hi" ? "hi" : "en";
    const pillLabel = state.lang === "hi" ? "EN" : "हिं";
    ["btnLangDesk", "btnLangMob", "btnLangAuth"].forEach((id) => {
      const el = $(id);
      if (el) el.textContent = id === "btnLangAuth" ? (state.lang === "hi" ? "English" : "हिन्दी") : pillLabel;
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key === "footer_tagline") el.innerHTML = t(key);
      else el.textContent = t(key);
    });

    // Auth texts
    if ($("authTitle")) $("authTitle").textContent = authMode === "signup" ? t("auth_signup_title") : t("auth_signin_title");
    if ($("authSub")) $("authSub").textContent = t("auth_sub");
    if ($("lblAuthEmail")) $("lblAuthEmail").textContent = t("auth_email");
    if ($("lblAuthPass")) $("lblAuthPass").textContent = t("auth_password");
    if ($("btnSignIn")) $("btnSignIn").textContent = authMode === "signup" ? t("btn_create_account") : t("btn_sign_in");
    if ($("authSwitchText")) $("authSwitchText").textContent = authMode === "signup" ? t("auth_have_acc") : t("auth_new_here");
    if ($("btnToggleAuthMode")) $("btnToggleAuthMode").textContent = authMode === "signup" ? t("auth_switch_signin") : t("auth_switch_signup");

    // Brand switcher modal
    if ($("bsTitle")) $("bsTitle").textContent = t("bs_title");
    if ($("bsSub")) $("bsSub").textContent = t("bs_sub");
    if ($("brandSearchInput")) $("brandSearchInput").placeholder = t("bs_search");

    // New Brand Modal
    if ($("brandModalSub")) $("brandModalSub").textContent = t("bm_sub");
    if ($("lblBmName")) $("lblBmName").textContent = t("bm_name");
    if ($("bmName")) $("bmName").placeholder = t("bm_name_ph");
    if ($("helpBmName")) $("helpBmName").textContent = t("bm_name_help");
    if ($("lblBmLang")) $("lblBmLang").textContent = t("bm_lang");
    if ($("helpBmLang")) $("helpBmLang").textContent = t("bm_lang_help");
    if ($("lblBmAdvSummary")) $("lblBmAdvSummary").textContent = t("bm_adv_summary");
    if ($("lblBmSlug")) $("lblBmSlug").textContent = t("bm_slug");
    if ($("bmSlug")) $("bmSlug").placeholder = t("bm_slug_ph");
    if ($("helpBmSlug")) $("helpBmSlug").textContent = t("bm_slug_help");
    if ($("lblBmDriveMode")) $("lblBmDriveMode").textContent = t("bm_drive_mode");
    if ($("helpBmDriveMode")) $("helpBmDriveMode").textContent = t("bm_drive_mode_help");
    if ($("lblBmDriveRoot")) $("lblBmDriveRoot").textContent = t("bm_drive_root");
    if ($("bmDriveRoot")) $("bmDriveRoot").placeholder = t("bm_drive_root_ph");
    if ($("helpBmDriveRoot")) $("helpBmDriveRoot").textContent = t("bm_drive_root_help");
    if ($("lblBmCategory")) $("lblBmCategory").textContent = t("bm_category");
    if ($("helpBmCategory")) $("helpBmCategory").textContent = t("bm_category_help");
    if ($("lblBmAiTag")) $("lblBmAiTag").textContent = t("bm_ai_tag");
    if ($("helpBmAiTag")) $("helpBmAiTag").textContent = t("bm_ai_tag_help");
    if ($("lblBmTrialReel")) $("lblBmTrialReel").textContent = t("bm_trial");
    if ($("helpBmTrialReel")) $("helpBmTrialReel").textContent = t("bm_trial_help");

    // GitHub modal
    if ($("ghModalTitle")) $("ghModalTitle").textContent = t("gh_title");
    if ($("ghModalSub")) $("ghModalSub").textContent = t("gh_sub");
    if ($("lblGhLabel")) $("lblGhLabel").textContent = t("gh_label");
    if ($("lblGhRepo")) $("lblGhRepo").textContent = t("gh_repo");
    if ($("lblGhToken")) $("lblGhToken").textContent = t("gh_token");
    if ($("btnGhSave")) $("btnGhSave").textContent = t("gh_save");

    // Threads help modal
    if ($("thHelpTitle")) $("thHelpTitle").textContent = t("th_help_title");
    if ($("thHelpSub")) $("thHelpSub").textContent = t("th_help_sub");
    if ($("btnThReconnect")) $("btnThReconnect").textContent = t("btn_reconnect") + " Threads";
    if ($("btnThVerifyNow")) $("btnThVerifyNow").textContent = t("btn_verify_live");
  }

  window.setLang = (lang) => {
    state.lang = lang === "en" ? "en" : "hi";
    localStorage.setItem("gk_lang", state.lang);
    applyStaticI18n();
    if (state.session) {
      updateShellHeader();
      renderCurrentView();
    }
  };

  window.toggleLang = () => {
    window.setLang(state.lang === "hi" ? "en" : "hi");
  };

  /* ---------------- Brand & Live Analytics Snapshot Helpers ---------------- */
  function getActiveBrand() {
    return state.brands.find((b) => b.id === state.activeBrandId) || state.brands[0] || null;
  }

  function getConnector(slug) {
    return state.connectors.find((c) => c.slug === slug) || null;
  }

  function getLatestAnalyticsPayload(brandId) {
    const rows = state.analyticsRows.filter((r) => !brandId || !r.brand_id || r.brand_id === brandId);
    return rows[0]?.payload || null;
  }

  function getBrandAccounts(slug, brandId) {
    const conn = getConnector(slug);
    if (!conn) return [];
    const list = (conn.connected_accounts || []).filter((a) => a.status === "active");
    if (!brandId) return list;
    const exact = list.filter((a) => a.brand_id === brandId);
    if (exact.length) return exact;
    const firstBrand = state.brands[0];
    if (firstBrand && brandId === firstBrand.id) {
      return list.filter((a) => !a.brand_id);
    }
    return [];
  }

  function getPlatformStatus(slug, brandId) {
    const ap = getLatestAnalyticsPayload(brandId);
    const live = state.liveStats[slug] || null;
    const ytCh = ap?.youtube?.channel || {};
    const igProf = ap?.instagram?.profile || ap?.instagram?.account || {};
    const fbProf = ap?.facebook?.profile || ap?.facebook?.page || {};
    const thProf = ap?.threads?.profile || {};
    const auditErrs = Array.isArray(ap?.audit) ? ap.audit.filter((x) => x.status === "error") : [];

    // Instagram is connected directly OR via Facebook/Meta linked page
    if (slug === "instagram") {
      const igAccs = getBrandAccounts("instagram", brandId);
      const fbAccs = getBrandAccounts("facebook", brandId);
      let linkedPage = null;
      for (const a of fbAccs) {
        const p = (a.extra_config?.pages || []).find((pg) => pg.instagram_username || pg.instagram_id);
        if (p) { linkedPage = { acc: a, page: p }; break; }
      }
      const acc = igAccs[0] || linkedPage?.acc || null;
      if (acc) {
        const igUser = igProf.username || linkedPage?.page?.instagram_username || "";
        const igName = live?.name || igProf.name || linkedPage?.page?.instagram_name || (igUser ? "@" + igUser : acc.account_label || "Instagram");
        const igHandle = live?.handle || (igUser ? "@" + igUser + (linkedPage ? " · via Meta" : "") : "Instagram Business");
        const followers = live?.primaryValue ?? igProf.followers ?? igProf.followers_count ?? null;
        const mediaCount = igProf.mediaCount ?? igProf.media_count ?? (ap?.instagram?.reels?.length || null);
        const avatar = live?.avatarUrl || linkedPage?.page?.avatar || "";
        return {
          connected: true,
          health: acc.health_status || "connected",
          account: acc,
          name: igName,
          handle: igHandle,
          avatarUrl: avatar,
          stat1Val: followers != null ? fmtNum(followers) : t("stat_active"),
          stat1Lbl: followers != null ? t("stat_followers") : t("stat_status"),
          stat2Val: live?.secondaryText
            ? live.secondaryText.split(" ")[0]
            : (mediaCount != null ? fmtNum(mediaCount) : timeAgo(acc.updated_at)),
          stat2Lbl: mediaCount != null || live?.secondaryText ? t("stat_posts_reels") : t("status_connected"),
          issueMsg: acc.health_message || "",
          actionUrl: acc.health_action_url || "",
        };
      }
      return { connected: false, health: "disconnected" };
    }

    const accs = getBrandAccounts(slug, brandId);
    const acc = accs[0] || null;
    if (!acc) return { connected: false, health: "disconnected" };

    let name = live?.name || acc.account_label || slug;
    let handle = live?.handle || "";
    let avatarUrl = live?.avatarUrl || "";
    let stat1Val = t("stat_active");
    let stat1Lbl = t("stat_status");
    let stat2Val = timeAgo(acc.updated_at);
    let stat2Lbl = t("status_connected");
    let health = acc.health_status || "connected";
    let issueMsg = acc.health_message || "";
    let actionUrl = acc.health_action_url || "";

    if (slug === "youtube") {
      if (!live?.name && ytCh.title) name = ytCh.title;
      if (!live?.handle && ytCh.customUrl) handle = ytCh.customUrl;
      const subs = live?.primaryValue ?? ytCh.subscribers ?? null;
      const vids = ytCh.videoCount ?? null;
      if (subs != null) {
        stat1Val = fmtNum(subs);
        stat1Lbl = t("stat_subscribers");
      }
      if (vids != null) {
        stat2Val = fmtNum(vids);
        stat2Lbl = t("stat_videos");
      }
    } else if (slug === "facebook") {
      const pg = acc.extra_config?.pages?.[0];
      if (!live?.name) name = fbProf.name || pg?.name || name;
      if (!live?.handle) handle = pg?.id ? `Page ID: ${pg.id}` : (fbProf.id ? `Page ID: ${fbProf.id}` : "Facebook Page");
      if (!avatarUrl && pg?.avatar) avatarUrl = pg.avatar;
      const followers = live?.primaryValue ?? fbProf.followers ?? fbProf.fans ?? null;
      const reels = ap?.facebook?.allTimeReelTotals?.count ?? ap?.facebook?.weeklyReelTotals?.count ?? null;
      if (followers != null) {
        stat1Val = fmtNum(followers);
        stat1Lbl = t("stat_followers");
      }
      if (reels != null) {
        stat2Val = fmtNum(reels);
        stat2Lbl = t("stat_reels");
      } else if (fbProf.fans != null) {
        stat2Val = fmtNum(fbProf.fans);
        stat2Lbl = t("stat_likes");
      }
    } else if (slug === "threads") {
      if (!live?.name && (thProf.name || thProf.username)) name = thProf.name || ("@" + thProf.username);
      if (!live?.handle && thProf.username) handle = "@" + thProf.username;
      const thFollowers = live?.primaryValue ?? thProf.followers ?? null;
      if (thFollowers != null) {
        stat1Val = fmtNum(thFollowers);
        stat1Lbl = t("stat_followers");
        stat2Val = t("stat_ready");
        stat2Lbl = t("stat_status");
      }
      const thAuditErr = auditErrs.find((x) => x.platform === "threads");
      const verifyOk = state.verifyProofs.threads?.ok === true;
      if (!verifyOk && (thAuditErr || (acc.health_status && acc.health_status !== "connected"))) {
        health = "action_needed";
        issueMsg = issueMsg || thAuditErr?.detail || "Threads security checkpoint required.";
        actionUrl = actionUrl || "https://www.threads.com/";
      }
    }

    return {
      connected: true,
      health,
      account: acc,
      name,
      handle,
      avatarUrl,
      stat1Val,
      stat1Lbl,
      stat2Val,
      stat2Lbl,
      issueMsg,
      actionUrl,
    };
  }

  function countBrandHealth(brandId) {
    let connected = 0;
    let issues = 0;
    SOCIAL_PLATFORMS.forEach((p) => {
      const st = getPlatformStatus(p.slug, brandId);
      if (st.connected) connected++;
      if (st.health === "action_needed" || st.health === "expired") issues++;
    });
    return { connected, total: SOCIAL_PLATFORMS.length, issues };
  }

  /* ---------------- Data Loading ---------------- */
  async function loadAllData() {
    const userId = state.session?.user?.id;
    if (!userId) return;

    const [brandsRes, connRes, linksRes, queueRes, analyticsRes, gwRes] = await Promise.all([
      sb.from("brands").select("*").order("created_at", { ascending: true }),
      sb.from("connectors").select("id, slug, display_name, auth_type, is_active, connected_accounts(*)").order("display_name"),
      sb.from("user_workspace_links").select("*").order("provider"),
      sb.from("publish_queue").select("*").order("created_at", { ascending: false }).limit(200),
      sb.from("analytics_weekly").select("*").order("week_ending", { ascending: false }).limit(24),
      sb.from("gateway_tokens").select("token").maybeSingle(),
    ]);

    state.brands = brandsRes.data || [];
    state.connectors = connRes.data || [];
    state.workspaceLinks = linksRes.data || [];
    state.queueRows = queueRes.data || [];
    state.analyticsRows = analyticsRes.data || [];
    state.gatewayToken = gwRes.data?.token || "";

    if (!state.brands.length) {
      const { data: created } = await sb.from("brands").insert({
        user_id: userId,
        slug: "my-brand",
        name: "My Brand",
        drive_mode: "primary_folder",
      }).select().single();
      if (created) state.brands = [created];
    }

    if (!state.activeBrandId || !state.brands.some((b) => b.id === state.activeBrandId)) {
      state.activeBrandId = state.brands[0]?.id || null;
      if (state.activeBrandId) localStorage.setItem("gk_active_brand_id", state.activeBrandId);
    }

    updateShellHeader();
    renderCurrentView();
  }

  /* ---------------- Shell & Navigation ---------------- */
  function updateShellHeader() {
    const b = getActiveBrand();
    const health = b ? countBrandHealth(b.id) : { connected: 0, total: 4, issues: 0 };
    const av = initials(b?.name || "GK");

    $("deskBrandAvatar").textContent = av;
    $("deskBrandName").textContent = b?.name || "Select Brand";
    $("deskBrandSub").textContent = t("connected_count", { n: health.connected }) + (health.issues ? " · " + t("action_needed_short") : "");
    $("mobBrandAvatar").textContent = av;
    $("mobBrandName").textContent = b?.name || "Brand";
    $("deskUserEmail").textContent = state.session?.user?.email || "";

    const anyIssue = state.brands.some((br) => countBrandHealth(br.id).issues > 0);
    $("badgeBrandsDesk").classList.toggle("hidden", !anyIssue);
    $("badgeBrandsMob").classList.toggle("hidden", !anyIssue);

    const titles = {
      brands: t("title_brands"),
      connections: t("title_connections"),
      queue: t("title_queue"),
      analytics: t("title_analytics"),
      settings: t("title_settings"),
    };
    $("topbarTitle").textContent = titles[state.view] || "GK Studio";
  }

  window.switchTab = (tab) => {
    state.view = tab;
    if (window.location.hash !== "#" + tab) history.replaceState(null, "", "#" + tab);
    document.querySelectorAll(".nav-item, .bottom-nav-item").forEach((el) => {
      el.classList.toggle("active", el.dataset.tab === tab);
    });
    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.toggle("hidden", sec.id !== "view-" + tab);
    });
    updateShellHeader();
    renderCurrentView();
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
        <strong>✗ ${esc(t("verify_fail_title"))}</strong>
        <div style="margin-top:3px">${esc(pr.error || "Check connection or reconnect.")}</div>
      </div>`;
    }
    const items = (pr.details || []).map((d) => `<li>${esc(d)}</li>`).join("");
    return `<div class="verify-proof-box">
      <strong>✓ ${esc(pr.headline || t("verify_ok_default"))}</strong>
      <div style="opacity:0.9;margin-top:2px">${esc(pr.account || slug)} &middot; ${esc(t("checked_at"))} ${esc(pr.checkedAt)}</div>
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
          <div class="alert-banner-title">${esc(t("alert_needs_check", { platform: platform.name, brand: b.name }))}</div>
          <div class="alert-banner-desc">${esc(status.issueMsg.slice(0, 190) || t("alert_default_desc", { platform: platform.name }))}</div>
        </div>
        <div class="alert-banner-actions">
          ${platform.slug === "threads"
            ? `<button class="btn btn-warn btn-sm" type="button" onclick="openThreadsHelpModal()">${esc(t("btn_fix_threads"))}</button>`
            : (status.actionUrl ? `<a class="btn btn-warn btn-sm" href="${esc(status.actionUrl)}" target="_blank" rel="noopener">${esc(t("btn_fix_threads"))} ↗</a>` : "")}
          <button class="btn btn-secondary btn-sm" type="button" onclick="verifyPlatform('${platform.slug}', this)">${esc(t("btn_recheck"))}</button>
        </div>
      </div>
    `).join("");

    const cardsHtml = SOCIAL_PLATFORMS.map((p) => {
      const st = getPlatformStatus(p.slug, b.id);
      let pillHtml = `<span class="pill pill-idle"><span class="pill-dot"></span>${esc(t("status_not_connected"))}</span>`;
      if (st.health === "action_needed") {
        pillHtml = `<span class="pill pill-warn"><span class="pill-dot"></span>${esc(t("status_action_needed"))}</span>`;
      } else if (st.health === "expired") {
        pillHtml = `<span class="pill pill-err"><span class="pill-dot"></span>${esc(t("status_reconnect"))}</span>`;
      } else if (st.connected) {
        pillHtml = `<span class="pill pill-ok"><span class="pill-dot"></span>${esc(t("status_connected"))}</span>`;
      }

      const avatarHtml = st.avatarUrl
        ? `<img class="channel-avatar-img" src="${esc(st.avatarUrl)}" alt="${esc(st.name)}" loading="lazy" onerror="this.style.display='none'" />`
        : `<div class="channel-avatar-badge">${esc(initials(st.name || p.name))}</div>`;

      const identityHtml = st.connected || st.health === "action_needed" || st.health === "expired"
        ? `<div class="channel-identity">
             ${avatarHtml}
             <div class="channel-id-meta">
               <div class="channel-account-name">${esc(st.name || p.name)}</div>
               <div class="channel-account-handle">${esc(st.handle || p.name)}</div>
             </div>
           </div>
           <div class="stat-tiles">
             <div class="stat-tile">
               <div class="stat-tile-val">${esc(st.stat1Val)}</div>
               <div class="stat-tile-lbl">${esc(st.stat1Lbl)}</div>
             </div>
             <div class="stat-tile">
               <div class="stat-tile-val">${esc(st.stat2Val)}</div>
               <div class="stat-tile-lbl">${esc(st.stat2Lbl)}</div>
             </div>
           </div>`
        : `<div class="channel-empty-note">${esc(t("not_connected_desc", { brand: b.name }))}</div>`;

      const inlineWarn = (st.health === "action_needed" || st.health === "expired") && st.issueMsg
        ? `<div class="inline-warn-note">${esc(st.issueMsg.slice(0, 160))}</div>` : "";

      const proofHtml = renderVerifyProofHtml(p.slug);

      let actionsHtml = "";
      if (st.health === "action_needed" && p.slug === "threads") {
        actionsHtml = `
          <button class="btn btn-warn btn-sm" style="flex:1" type="button" onclick="openThreadsHelpModal()">${esc(t("btn_fix_threads"))}</button>
          <button class="btn btn-secondary btn-sm" type="button" onclick="verifyPlatform('threads', this)">${esc(t("btn_verify_live"))}</button>
        `;
      } else if (st.connected) {
        actionsHtml = `
          <button class="btn btn-secondary btn-sm" style="flex:1" type="button" onclick="verifyPlatform('${p.slug}', this)">${esc(t("btn_verify_live"))}</button>
          <button class="btn btn-ghost btn-sm" type="button" onclick="startOAuth('${p.slug === "instagram" ? "facebook" : p.slug}')">${esc(t("btn_reconnect"))}</button>
          ${st.account && p.slug !== "instagram" ? `<button class="btn btn-ghost btn-sm" type="button" title="Disconnect" onclick="disconnectAccount('${st.account.id}')">✕</button>` : ""}
        `;
      } else {
        actionsHtml = `
          <button class="btn btn-primary btn-full btn-sm" type="button" onclick="startOAuth('${p.slug === "instagram" ? "facebook" : p.slug}')">${esc(t("btn_connect"))} ${esc(p.name)}</button>
        `;
      }

      return `
        <article class="channel-card card-${p.slug}">
          <div class="channel-top">
            <div class="channel-head">
              <div class="platform-badge">${p.icon()}</div>
              <div class="channel-name">${esc(p.name)}</div>
            </div>
            ${pillHtml}
          </div>
          ${identityHtml}
          ${inlineWarn}
          ${proofHtml}
          <div class="channel-actions">${actionsHtml}</div>
        </article>
      `;
    }).join("");

    const driveLabel = b.drive_mode === "dedicated_drive" ? t("drive_dedicated") : t("drive_primary");
    const trialLabel = b.brand_defaults?.trial_reel_default ? t("trial_reels_on") : t("trial_reels_off");

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${esc(b.name)}</h1>
          <div class="page-sub">${esc(driveLabel)} &middot; ${esc((b.brand_defaults?.language || "hi").toUpperCase())} &middot; ${esc(trialLabel)}</div>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary btn-sm" type="button" onclick="openBrandModal('${b.id}')">${esc(t("btn_edit_brand"))}</button>
          <button class="btn btn-primary btn-sm" type="button" onclick="openBrandModal()">${esc(t("btn_new_brand"))}</button>
        </div>
      </div>
      ${alertHtml}
      <div class="channels-grid">${cardsHtml}</div>
    `;
  }

  /* ---------------- THREADS STEP-BY-STEP FIX MODAL ---------------- */
  window.openThreadsHelpModal = () => {
    const body = $("thHelpBody");
    body.innerHTML = `
      <div class="step-list">
        <div class="step-item">
          <span class="step-num">!</span>
          <div class="step-text">
            <strong>${esc(t("th_step1_title"))}</strong>
            <small>${esc(t("th_step1_desc"))}</small>
          </div>
        </div>
        <div class="step-item">
          <span class="step-num">1</span>
          <div class="step-text">
            <strong>${esc(t("th_step2_title"))}</strong>
            <small>${esc(t("th_step2_desc"))}</small>
            <div style="margin-top:8px">
              <a class="btn btn-warn btn-sm" href="https://www.threads.com/login" target="_blank" rel="noopener">${esc(t("btn_open_threads"))}</a>
            </div>
          </div>
        </div>
        <div class="step-item">
          <span class="step-num">2</span>
          <div class="step-text">
            <strong>${esc(t("th_step3_title"))}</strong>
            <small>${esc(t("th_step3_desc"))}</small>
          </div>
        </div>
      </div>
    `;
    $("threadsHelpModal").classList.remove("hidden");
  };

  /* ---------------- VIEW 2: ACCOUNT CONNECTIONS ---------------- */
  function renderConnectionsView() {
    const container = $("view-connections");
    const ghLink = state.workspaceLinks.find((l) => l.provider === "github" && l.is_primary);
    const drvLink = state.workspaceLinks.find((l) => l.provider === "google_drive" && l.is_primary);
    const ghAcc = (getConnector("github")?.connected_accounts || []).find((a) => a.status === "active");
    const drvAcc = (getConnector("google-drive")?.connected_accounts || []).find((a) => a.status === "active");

    const ghConnected = !!(ghLink || ghAcc);
    const drvConnected = !!(drvLink || drvAcc);
    const readyCount = (ghConnected ? 1 : 0) + (drvConnected ? 1 : 0);

    const brandsHealthHtml = state.brands.map((br) => {
      const chips = SOCIAL_PLATFORMS.map((p) => {
        const st = getPlatformStatus(p.slug, br.id);
        const cls = st.health === "action_needed" ? "warn" : st.connected ? "ok" : "idle";
        return `<span class="mini-chip ${cls}">${esc(p.name.split(" ")[0])}</span>`;
      }).join("");
      return `
        <div class="brand-health-row" onclick="selectBrand('${br.id}'); switchTab('brands');">
          <div style="min-width:0">
            <div style="font-weight:700;font-size:14px">${esc(br.name)}</div>
            <div style="font-size:12px;color:var(--text-3)">${esc(br.slug)}</div>
          </div>
          <div class="mini-chips">${chips}</div>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${esc(t("title_connections"))}</h1>
          <div class="page-sub">${esc(t("conn_sub"))}</div>
        </div>
        <span class="pill ${readyCount === 2 ? "pill-ok" : "pill-warn"}">${esc(t("conn_engine_ready", { n: readyCount }))}</span>
      </div>

      <div class="workspace-grid">
        <article class="channel-card">
          <div class="channel-top">
            <div class="channel-head">
              <div class="platform-badge">${BrandIcons.github(22)}</div>
              <div>
                <div class="channel-name">${esc(t("conn_gh_title"))}</div>
                <div class="channel-sub-inline">${esc(t("conn_gh_sub"))}</div>
              </div>
            </div>
            <span class="pill ${ghConnected ? "pill-ok" : "pill-idle"}"><span class="pill-dot"></span>${esc(ghConnected ? t("status_connected") : t("status_not_connected"))}</span>
          </div>
          <div class="channel-stat-bar">
            <span class="channel-stat-val" style="font-size:14px">${esc(ghLink?.external_label || ghAcc?.account_label || t("conn_not_linked"))}</span>
            <span class="channel-stat-extra">${esc(ghLink?.default_repo_full_name || "gk-video-engine")}</span>
          </div>
          ${renderVerifyProofHtml("github")}
          <div class="channel-actions">
            ${ghConnected ? `<button class="btn btn-secondary btn-sm" style="flex:1" type="button" onclick="verifyPlatform('github', this)">${esc(t("btn_verify_live"))}</button>` : ""}
            <button class="btn btn-primary btn-sm" style="flex:1" type="button" onclick="openGithubModal()">${esc(ghConnected ? t("btn_reconnect") : t("btn_connect"))}</button>
          </div>
        </article>

        <article class="channel-card">
          <div class="channel-top">
            <div class="channel-head">
              <div class="platform-badge">${BrandIcons.drive(22)}</div>
              <div>
                <div class="channel-name">${esc(t("conn_drv_title"))}</div>
                <div class="channel-sub-inline">${esc(t("conn_drv_sub"))}</div>
              </div>
            </div>
            <span class="pill ${drvConnected ? "pill-ok" : "pill-idle"}"><span class="pill-dot"></span>${esc(drvConnected ? t("status_connected") : t("status_not_connected"))}</span>
          </div>
          <div class="channel-stat-bar">
            <span class="channel-stat-val" style="font-size:14px">${esc(drvLink?.external_label || drvAcc?.account_label || t("conn_not_linked"))}</span>
            <span class="channel-stat-extra">${esc(drvAcc ? timeAgo(drvAcc.updated_at) : "OAuth 2.0")}</span>
          </div>
          ${renderVerifyProofHtml("google-drive")}
          <div class="channel-actions">
            ${drvConnected ? `<button class="btn btn-secondary btn-sm" style="flex:1" type="button" onclick="verifyPlatform('google-drive', this)">${esc(t("btn_verify_live"))}</button>` : ""}
            <button class="btn btn-primary btn-sm" style="flex:1" type="button" onclick="startOAuth('google-drive')">${esc(drvConnected ? t("btn_reconnect") : t("btn_connect"))}</button>
          </div>
        </article>
      </div>

      <div class="card">
        <div class="section-head">
          <div>
            <h3>${esc(t("conn_all_brands_title"))}</h3>
            <p>${esc(t("conn_all_brands_sub"))}</p>
          </div>
          <button class="btn btn-primary btn-sm" type="button" onclick="openBrandModal()">${esc(t("btn_new_brand"))}</button>
        </div>
        <div class="brand-health-list">${brandsHealthHtml}</div>
      </div>
    `;
  }

  /* ---------------- VIEW 3: PUBLISH QUEUE (WITH LIVE STATUS COUNTERS) ---------------- */
  function classifyQueueRow(r) {
    const s = String(r.status || "").toLowerCase();
    const res = r.publish_results || {};
    const hasPlatformErr = Object.values(res).some((v) => v && v.ok === false);
    if (s === "deleted" || s === "cancelled" || s === "canceled" || s === "archived") return "deleted";
    if (s === "failed" || s === "error" || s === "partial" || hasPlatformErr) return "failed";
    if (s === "processing" || s === "merging" || s === "uploading" || s === "running") return "processing";
    if (s === "scheduled" || s === "queued" || s === "pending") return "scheduled";
    if (s === "published" || s === "done" || s === "completed") return "published";
    return "scheduled";
  }

  function renderQueueView() {
    const container = $("view-queue");
    const activeBrand = getActiveBrand();

    let scoped = state.queueRows.slice();
    if (state.queueScope === "brand" && activeBrand) {
      scoped = scoped.filter((r) => !r.brand_id || r.brand_id === activeBrand.id);
    }

    // Live counts per status bucket
    const counts = { all: scoped.length, published: 0, scheduled: 0, processing: 0, failed: 0, deleted: 0 };
    scoped.forEach((r) => {
      const bucket = classifyQueueRow(r);
      if (counts[bucket] != null) counts[bucket]++;
    });

    let rows = scoped;
    if (state.queueFilter !== "all") {
      rows = scoped.filter((r) => classifyQueueRow(r) === state.queueFilter);
    }

    const summaryCards = [
      { id: "published", label: t("q_published"), count: counts.published, tone: "tone-ok" },
      { id: "scheduled", label: t("q_scheduled"), count: counts.scheduled, tone: "tone-accent" },
      { id: "processing", label: t("q_processing"), count: counts.processing, tone: "tone-warn" },
      { id: "failed", label: t("q_failed"), count: counts.failed, tone: "tone-err" },
      { id: "deleted", label: t("q_deleted"), count: counts.deleted, tone: "" },
    ].map((c) => `
      <button type="button" class="qstat-card ${c.tone} ${state.queueFilter === c.id ? "active" : ""}" onclick="setQueueFilter('${c.id}')">
        <div class="qstat-num">${c.count}</div>
        <div class="qstat-label">${esc(c.label)}</div>
      </button>
    `).join("");

    const filters = [
      { id: "all", label: t("q_all"), count: counts.all },
      { id: "published", label: t("q_published"), count: counts.published },
      { id: "scheduled", label: t("q_scheduled"), count: counts.scheduled },
      { id: "processing", label: t("q_processing"), count: counts.processing },
      { id: "failed", label: t("q_failed"), count: counts.failed },
      { id: "deleted", label: t("q_deleted"), count: counts.deleted },
    ].map((f) => `
      <button type="button" class="filter-pill ${state.queueFilter === f.id ? "active" : ""}" onclick="setQueueFilter('${f.id}')">
        ${esc(f.label)}<span class="pill-count">${f.count}</span>
      </button>
    `).join("");

    const listHtml = rows.length ? rows.map((r) => {
      const bucket = classifyQueueRow(r);
      const stCls = bucket === "published" ? "pill-ok"
        : bucket === "failed" ? "pill-err"
        : bucket === "processing" ? "pill-warn"
        : bucket === "deleted" ? "pill-idle" : "pill-accent";

      const pr = r.publish_results || {};
      const chips = [];
      const addChip = (key, label) => {
        if (!pr[key]) return;
        const ok = pr[key].ok;
        const sched = pr[key].detail === "scheduled_for_cron";
        const cls = ok ? (sched ? "sched" : "ok") : "err";
        chips.push(`<span class="p-chip ${cls}">${esc(label)}</span>`);
      };
      addChip("youtube", "YT Short");
      addChip("instagram_reel", pr.instagram_reel?.is_trial ? "IG Trial Reel" : "IG Reel");
      addChip("instagram_story", "IG Story");
      addChip("facebook_reel", "FB Reel");
      addChip("facebook_story", "FB Story");
      addChip("threads", "Threads");

      return `
        <article class="queue-row" onclick="openQueueDrawer('${r.id}')">
          <div class="queue-thumb">9:16</div>
          <div class="queue-main">
            <div class="queue-top-row">
              <div class="queue-title">${esc(r.youtube_title || r.slug || "Untitled Post")}</div>
              <span class="pill ${stCls}">${esc(r.status || bucket)}</span>
            </div>
            <div class="queue-meta">
              ${esc(fmtIst(r.schedule_ist || r.created_at))}
              ${r.schema_version === "2.0" ? ' &middot; <strong style="color:var(--accent)">v2.0</strong>' : ""}
            </div>
            ${chips.length ? `<div class="platform-chips">${chips.join("")}</div>` : ""}
          </div>
        </article>
      `;
    }).join("") : `<div class="card empty-state">${esc(t("q_empty"))}</div>`;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${esc(t("title_queue"))}</h1>
          <div class="page-sub">${esc(t("queue_sub"))}</div>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary btn-sm" type="button" onclick="triggerQueueScan(this)">${esc(t("btn_scan_drive"))}</button>
        </div>
      </div>

      <div class="queue-summary-grid">${summaryCards}</div>

      <div class="queue-toolbar">
        <div class="filter-pills">${filters}</div>
        <button class="btn btn-secondary btn-sm" type="button" onclick="toggleQueueScope()">
          ${esc(state.queueScope === "brand" ? t("btn_this_brand") : t("btn_all_brands"))}
        </button>
      </div>

      <div class="queue-list">${listHtml}</div>
    `;
  }

  window.setQueueFilter = (f) => { state.queueFilter = f; renderQueueView(); };
  window.toggleQueueScope = () => { state.queueScope = state.queueScope === "brand" ? "all" : "brand"; renderQueueView(); };

  window.openQueueDrawer = (id) => {
    const r = state.queueRows.find((x) => x.id === id);
    if (!r) return;
    $("qdTitle").textContent = r.youtube_title || r.slug;
    $("qdSub").textContent = `${r.slug} · ${fmtIst(r.schedule_ist || r.created_at)} · Schema ${r.schema_version || "1.0"}`;

    const pr = r.publish_results || {};
    const rowsHtml = [
      ["YouTube", pr.youtube],
      ["Instagram Reel", pr.instagram_reel],
      ["Instagram Story", pr.instagram_story],
      ["Facebook Reel", pr.facebook_reel],
      ["Facebook Story", pr.facebook_story],
      ["Threads", pr.threads],
    ].filter(([, v]) => v).map(([label, v]) => {
      const ok = v.ok;
      const sched = v.detail === "scheduled_for_cron";
      const cls = ok ? (sched ? "pill-accent" : "pill-ok") : "pill-err";
      const txt = ok ? (sched ? t("q_scheduled") : t("q_published")) : "Error";
      return `
        <div class="drawer-plat-row">
          <div>
            <div style="font-weight:700;font-size:13.5px">${esc(label)}</div>
            ${v.error ? `<div style="font-size:12px;color:var(--err);margin-top:2px">${esc(v.error)}</div>` : ""}
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            ${v.url ? `<a href="${esc(v.url)}" target="_blank" rel="noopener" style="font-size:12.5px;font-weight:700;color:var(--accent)">${esc(t("q_view_live"))}</a>` : ""}
            <span class="pill ${cls}">${esc(txt)}</span>
          </div>
        </div>
      `;
    }).join("");

    const fc = r.payload_v2?.platforms?.youtube?.first_comment || r.payload_v2?.platforms?.instagram?.feed_post?.first_comment || "";
    $("qdBody").innerHTML = `
      <div class="drawer-section-lbl">${esc(t("q_platform_status"))}</div>
      <div class="drawer-plat-list">${rowsHtml || `<div style="font-size:13px;color:var(--text-3)">—</div>`}</div>
      ${fc ? `
        <div class="drawer-box">
          <div class="drawer-box-title">${esc(t("q_first_comment"))}</div>
          <div class="drawer-box-text">${esc(fc)}</div>
        </div>
      ` : ""}
      ${r.social_caption ? `
        <div class="drawer-box">
          <div class="drawer-box-title">${esc(t("q_caption_preview"))}</div>
          <div class="drawer-box-text">${esc(r.social_caption)}</div>
        </div>
      ` : ""}
    `;
    $("queueDrawer").classList.remove("hidden");
  };

  /* ---------------- VIEW 4: ANALYTICS ---------------- */
  function renderAnalyticsView() {
    const container = $("view-analytics");
    const activeBrand = getActiveBrand();
    const rows = state.analyticsRows.filter((r) => !activeBrand || !r.brand_id || r.brand_id === activeBrand.id);
    const row = rows[state.selectedWeekIdx] || rows[0] || null;
    const p = row?.payload || {};

    const yt = p.youtube || {};
    const ytCh = yt.channel || {};
    const ytWeek = yt.week || {};
    const ytViews = ytWeek.views ?? yt.views ?? ytCh.totalViews ?? null;
    const ytMin = ytWeek.estimatedMinutesWatched ?? yt.estimatedMinutesWatched ?? null;
    const ytAvgPct = ytWeek.averageViewPercentage ?? yt.averageViewPercentage ?? null;
    const ytSubs = ytCh.subscribers ?? null;

    const ig = p.instagram || {};
    const igProf = ig.profile || ig.account || {};
    const igTotals = ig.weeklyTotals || ig.accountTotals || {};
    const igFollowers = igProf.followers ?? igProf.followers_count ?? null;
    const igReach = igTotals.reach ?? igTotals.views ?? null;
    const igReels = Array.isArray(ig.reels) ? ig.reels : [];

    const fb = p.facebook || {};
    const fbProf = fb.profile || fb.page || {};
    const fbFollowers = fbProf.followers ?? fbProf.fans ?? null;
    const fbPlays = fb.weeklyReelTotals?.totalPlays ?? fb.allTimeReelTotals?.totalPlays ?? null;

    const weekOpts = rows.map((r, i) => `
      <option value="${i}" ${i === state.selectedWeekIdx ? "selected" : ""}>${esc(t("an_week_ending"))} ${esc(r.week_ending || "—")}</option>
    `).join("");

    const ytVideos = (yt.perVideo || []).slice(0, 8).map((v) => {
      const views = v.weekViews ?? v.liveViews ?? v.views ?? 0;
      const likes = v.liveLikes ?? v.likes ?? 0;
      const comments = v.liveComments ?? v.comments ?? 0;
      const pct = v.avgViewPct != null ? `${Number(v.avgViewPct).toFixed(1)}%` : "";
      return `
        <div class="metric-row">
          <div class="metric-title">${esc(v.title || v.id || "Video")}</div>
          <div class="metric-stats">
            <span><strong>${fmtNum(views)}</strong> ${esc(t("an_views_lbl"))}</span>
            <span><strong>${fmtNum(likes)}</strong> ${esc(t("an_likes_lbl"))}</span>
            <span><strong>${fmtNum(comments)}</strong> ${esc(t("an_comments_lbl"))}</span>
            ${pct ? `<span><strong>${esc(pct)}</strong> ${esc(t("an_avg_view_lbl"))}</span>` : ""}
          </div>
        </div>
      `;
    }).join("");

    const igReelsHtml = igReels.slice(0, 6).map((r) => `
      <div class="metric-row">
        <div class="metric-title">${esc((r.caption || "Instagram Reel").slice(0, 90))}</div>
        <div class="metric-stats">
          <span><strong>${fmtNum(r.views)}</strong> ${esc(t("an_views_lbl"))}</span>
          <span><strong>${fmtNum(r.reach)}</strong> ${esc(t("an_reach_lbl"))}</span>
          <span><strong>${fmtNum(r.likes)}</strong> ${esc(t("an_likes_lbl"))}</span>
          <span><strong>${fmtNum(r.saves)}</strong> ${esc(t("an_saves_lbl"))}</span>
          ${r.avgWatchMs ? `<span><strong>${(r.avgWatchMs / 1000).toFixed(1)}s</strong> ${esc(t("an_avg_watch_lbl"))}</span>` : ""}
        </div>
      </div>
    `).join("");

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${esc(t("title_analytics"))}</h1>
          <div class="page-sub">${esc(t("an_sub", { brand: activeBrand?.name || "" }))}</div>
        </div>
        <div class="page-actions">
          <button class="btn btn-primary btn-sm" type="button" onclick="triggerAnalyticsRun(this)">${esc(t("btn_generate_report"))}</button>
        </div>
      </div>

      ${row ? `
        <div class="analytics-controls">
          <select class="week-select" onchange="selectAnalyticsWeek(this.value)">${weekOpts}</select>
          ${row.drive_url ? `<a class="btn btn-secondary btn-sm" href="${esc(row.drive_url)}" target="_blank" rel="noopener">${esc(t("btn_open_drive_report"))}</a>` : ""}
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">${esc(t("an_yt_views"))}</div>
            <div class="kpi-val">${fmtNum(ytViews)}</div>
            <div class="kpi-sub">${esc(t("an_subscribers", { n: fmtNum(ytSubs) }))}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">${esc(t("an_yt_retention"))}</div>
            <div class="kpi-val">${ytAvgPct != null ? Number(ytAvgPct).toFixed(1) + "%" : "—"}</div>
            <div class="kpi-sub">${esc(t("an_min_watched", { n: fmtNum(ytMin) }))}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">${esc(t("an_ig_reach"))}</div>
            <div class="kpi-val">${fmtNum(igReach)}</div>
            <div class="kpi-sub">${esc(t("an_followers_reels", { f: fmtNum(igFollowers), r: igReels.length }))}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">${esc(t("an_fb_followers"))}</div>
            <div class="kpi-val">${fmtNum(fbFollowers)}</div>
            <div class="kpi-sub">${esc(t("an_reel_plays", { n: fmtNum(fbPlays) }))}</div>
          </div>
        </div>

        <div class="analytics-two-col">
          <div class="card">
            <div class="card-head-icon">${BrandIcons.youtube(20)}<h3>${esc(t("an_yt_top"))}</h3></div>
            <div class="metric-list">${ytVideos || `<div style="color:var(--text-3);font-size:13px">—</div>`}</div>
          </div>
          <div class="card">
            <div class="card-head-icon">${BrandIcons.instagram(20)}<h3>${esc(t("an_ig_reels"))}</h3></div>
            <div class="metric-list">${igReelsHtml || `<div style="color:var(--text-3);font-size:13px">—</div>`}</div>
          </div>
        </div>
      ` : `<div class="card empty-state">${esc(t("an_empty"))}</div>`}
    `;
  }

  window.selectAnalyticsWeek = (idx) => { state.selectedWeekIdx = Number(idx) || 0; renderAnalyticsView(); };

  /* ---------------- VIEW 5: SETTINGS ---------------- */
  function renderSettingsView() {
    const container = $("view-settings");
    const theme = localStorage.getItem("gk_theme") || "system";

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${esc(t("title_settings"))}</h1>
          <div class="page-sub">${esc(t("set_sub"))}</div>
        </div>
      </div>

      <div class="settings-grid">
        <div class="card">
          <h3 style="margin:0 0 4px">${esc(t("set_lang_title"))}</h3>
          <p style="margin:0 0 14px;font-size:13px;color:var(--text-2)">${esc(t("set_lang_sub"))}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn ${state.lang === "hi" ? "btn-primary" : "btn-secondary"} btn-sm" onclick="setLang('hi')">हिन्दी (Hindi + English Tech)</button>
            <button type="button" class="btn ${state.lang === "en" ? "btn-primary" : "btn-secondary"} btn-sm" onclick="setLang('en')">English</button>
          </div>
        </div>

        <div class="card">
          <h3 style="margin:0 0 4px">${esc(t("set_theme_title"))}</h3>
          <p style="margin:0 0 14px;font-size:13px;color:var(--text-2)">${esc(t("set_theme_sub"))}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn ${theme === "light" ? "btn-primary" : "btn-secondary"} btn-sm" onclick="setThemeMode('light')">${esc(t("set_light"))}</button>
            <button type="button" class="btn ${theme === "dark" ? "btn-primary" : "btn-secondary"} btn-sm" onclick="setThemeMode('dark')">${esc(t("set_dark"))}</button>
            <button type="button" class="btn ${theme === "system" ? "btn-primary" : "btn-secondary"} btn-sm" onclick="setThemeMode('system')">${esc(t("set_system"))}</button>
          </div>
        </div>

        <div class="card">
          <h3 style="margin:0 0 4px">${esc(t("set_acc_title"))}</h3>
          <p style="margin:0 0 14px;font-size:13px;color:var(--text-2)">${esc(t("set_signed_in_as"))} <strong>${esc(state.session?.user?.email || "")}</strong></p>
          <button type="button" class="btn btn-secondary btn-sm" onclick="doSignOut()">${esc(t("btn_sign_out"))}</button>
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

  /* ---------------- ACTIONS: OAUTH, VERIFY LIVE, GITHUB, QUEUE, ANALYTICS ---------------- */
  window.startOAuth = async (slug) => {
    const conn = getConnector(slug);
    if (!conn) return toast("Connector not found: " + slug, "err");
    try {
      const { data: { session } } = await sb.auth.getSession();
      const b = getActiveBrand();
      // Always redirect back to canonical custom domain https://gkgameuniverse.com
      const origin = (location.hostname === "localhost" || location.hostname === "127.0.0.1")
        ? location.origin
        : CANONICAL_ORIGIN;
      const returnUrl = origin + "/#" + state.view;
      const res = await fetch(FN + "/oauth-connect", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({
          connector_id: conn.id,
          brand_id: b?.id || null,
          account_label: b?.name || slug,
          return_to: returnUrl,
          redirect_to: returnUrl,
        }),
      });
      const out = await res.json();
      if (out.authorize_url) window.location.href = out.authorize_url;
      else toast(out.error || "Could not start OAuth.", "err");
    } catch (e) {
      toast("OAuth error: " + e.message, "err");
    }
  };

  window.openGithubModal = () => { $("githubModal").classList.remove("hidden"); };

  window.saveGithubToken = async () => {
    const label = $("ghLabel").value.trim() || "Primary GitHub";
    const repo = $("ghRepo").value.trim() || "gkdigitaluniverse/gk-video-engine";
    const token = $("ghToken").value.trim();
    if (!token) return toast("Please paste your GitHub Personal Access Token.", "warn");
    const ghConn = getConnector("github");
    if (!ghConn) return toast("GitHub connector missing.", "err");
    const { error } = await sb.from("connected_accounts").insert({
      user_id: state.session.user.id,
      connector_id: ghConn.id,
      scope_level: "account",
      account_label: label,
      api_key_or_header_value: token,
      status: "active",
      extra_config: { repo },
    });
    if (error) return toast(error.message, "err");
    closeModal("githubModal");
    toast("GitHub connected!");
    loadAllData();
  };

  window.verifyPlatform = async (slug, btn) => {
    const orig = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>'; }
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
        headline: out.headline || (out.ok ? t("verify_ok_default") : t("verify_fail_title")),
        account: out.account || slug,
        provider: out.provider || slug,
        details: out.details || [],
        error: out.error || "",
        checkedAt: nowLabel,
      };
      if (out.ok && out.stats) {
        state.liveStats[slug] = out.stats;
      }
      if (!out.ok) toast(`${slug}: ${out.error || t("verify_fail_title")}`, "warn");
      else toast(t("toast_verified", { acc: out.account || slug }), "ok");
      renderCurrentView();
    } catch (e) {
      state.verifyProofs[slug] = { ok: false, error: e.message, checkedAt: "now" };
      toast("Verify failed: " + e.message, "err");
      renderCurrentView();
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = orig; }
    }
  };

  window.disconnectAccount = async (accountId) => {
    if (!confirm(t("confirm_disconnect"))) return;
    const { error } = await sb.from("connected_accounts").delete().eq("id", accountId);
    if (error) return toast(error.message, "err");
    toast(t("toast_disconnected"));
    loadAllData();
  };

  /* ---------------- BRAND SWITCHER & SIMPLIFIED NEW BRAND MODAL ---------------- */
  window.openBrandSwitcher = () => {
    renderBrandSwitcherList("");
    $("brandSearchInput").value = "";
    $("brandSwitcherModal").classList.remove("hidden");
  };

  window.filterBrandSwitcher = (q) => renderBrandSwitcherList(q);

  function renderBrandSwitcherList(query) {
    const q = String(query || "").toLowerCase().trim();
    const list = state.brands.filter((b) => !q || b.name.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q));
    $("brandSwitcherList").innerHTML = list.map((b) => {
      const h = countBrandHealth(b.id);
      const isActive = b.id === state.activeBrandId;
      return `
        <button type="button" class="brand-picker-item ${isActive ? "active" : ""}" onclick="selectBrand('${b.id}'); closeModal('brandSwitcherModal');">
          <div class="brand-avatar">${esc(initials(b.name))}</div>
          <div style="min-width:0;flex:1;text-align:left">
            <div style="font-weight:700;font-size:14px">${esc(b.name)}</div>
            <div style="font-size:12px;color:var(--text-3)">${esc(t("connected_count", { n: h.connected }))}</div>
          </div>
          ${isActive ? '<span style="color:var(--accent);font-weight:800">✓</span>' : ""}
        </button>
      `;
    }).join("");
  }

  window.selectBrand = (id) => {
    state.activeBrandId = id;
    localStorage.setItem("gk_active_brand_id", id);
    state.verifyProofs = {};
    state.liveStats = {};
    updateShellHeader();
    renderCurrentView();
  };

  function slugify(str) {
    return String(str || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my-brand";
  }

  window.openBrandModal = (brandId) => {
    const b = brandId ? state.brands.find((x) => x.id === brandId) : null;
    state.slugManuallyEdited = !!b;
    $("brandModalTitle").textContent = b ? t("bm_edit_title") : t("bm_create_title");
    $("bmId").value = b?.id || "";
    $("bmName").value = b?.name || "";
    $("bmSlug").value = b?.slug || "";
    $("bmDriveMode").value = b?.drive_mode || "primary_folder";
    $("bmDriveRoot").value = b?.drive_root_folder_id || "";
    $("bmLang").value = b?.brand_defaults?.language || "hi";
    $("bmCategory").value = b?.brand_defaults?.category_id || "28";
    $("bmAiTag").value = String(b?.brand_defaults?.ai_tag_default !== false);
    const trialOn = b?.brand_defaults?.trial_reel_default;
    $("bmTrialReel").value = trialOn ? (b?.brand_defaults?.trial_graduation_strategy || "SS_PERFORMANCE") : "false";
    if ($("bmAdvDetails")) $("bmAdvDetails").open = false;
    $("brandModal").classList.remove("hidden");
  };

  window.saveBrandModal = async () => {
    const id = $("bmId").value.trim();
    const name = $("bmName").value.trim();
    if (!name) return toast(state.lang === "hi" ? "कृपया Brand का नाम लिखें।" : "Please enter a Brand Name.", "warn");
    const slug = slugify($("bmSlug").value.trim() || name);
    const trialVal = $("bmTrialReel").value;
    const payload = {
      name,
      slug,
      drive_mode: $("bmDriveMode").value,
      drive_root_folder_id: $("bmDriveRoot").value.trim() || null,
      brand_defaults: {
        language: $("bmLang").value,
        category_id: $("bmCategory").value,
        ai_tag_default: $("bmAiTag").value === "true",
        trial_reel_default: trialVal !== "false",
        trial_graduation_strategy: trialVal === "false" ? "SS_PERFORMANCE" : trialVal,
      },
    };
    let err = null;
    if (id) {
      ({ error: err } = await sb.from("brands").update(payload).eq("id", id));
    } else {
      const res = await sb.from("brands").insert({ ...payload, user_id: state.session.user.id }).select().single();
      err = res.error;
      if (res.data?.id) {
        state.activeBrandId = res.data.id;
        localStorage.setItem("gk_active_brand_id", res.data.id);
      }
    }
    if (err) return toast(err.message, "err");
    closeModal("brandModal");
    toast(t("toast_brand_saved"));
    loadAllData();
  };

  window.triggerQueueScan = async (btn) => {
    const orig = btn.textContent;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>';
    try {
      const { data: { session } } = await sb.auth.getSession();
      const res = await fetch(FN + "/queue-worker", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ brand_id: getActiveBrand()?.id || null, mode: "scan" }),
      });
      const out = await res.json();
      if (out.error) toast(out.error, "warn");
      else toast(state.lang === "hi" ? "Drive Queue स्कैन पूरा हुआ!" : "Drive queue scan complete!");
      loadAllData();
    } catch (e) {
      toast(e.message, "err");
    } finally {
      btn.disabled = false;
      btn.textContent = orig;
    }
  };

  window.triggerAnalyticsRun = async (btn) => {
    const orig = btn.textContent;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>';
    try {
      const { data: { session } } = await sb.auth.getSession();
      const res = await fetch(FN + "/analytics-worker", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ brand_id: getActiveBrand()?.id || null }),
      });
      const out = await res.json();
      if (out.error) toast(out.error, "warn");
      else toast(state.lang === "hi" ? "नई Weekly Analytics रिपोर्ट तैयार हो गई!" : "Weekly analytics report generated!");
      loadAllData();
    } catch (e) {
      toast(e.message, "err");
    } finally {
      btn.disabled = false;
      btn.textContent = orig;
    }
  };

  /* ---------------- AUTH FLOW & BOOTSTRAP ---------------- */
  let authMode = "signin";

  function bindAuthUI() {
    $("btnToggleAuthMode").onclick = () => {
      authMode = authMode === "signin" ? "signup" : "signin";
      $("authError").textContent = "";
      applyStaticI18n();
    };
    $("btnSignIn").onclick = async () => {
      const email = $("authEmail").value.trim();
      const password = $("authPassword").value;
      $("authError").textContent = "";
      if (!email || !password) {
        $("authError").textContent = state.lang === "hi" ? "कृपया Email और Password दोनों डालें।" : "Please enter both email and password.";
        return;
      }
      const res = authMode === "signup"
        ? await sb.auth.signUp({ email, password })
        : await sb.auth.signInWithPassword({ email, password });
      if (res.error) { $("authError").textContent = res.error.message; return; }
      bootSession();
    };
  }

  window.doSignOut = async () => {
    await sb.auth.signOut();
    state.session = null;
    $("appShell").classList.add("hidden");
    $("authScreen").classList.remove("hidden");
  };

  async function bootSession() {
    const { data: { session } } = await sb.auth.getSession();
    state.session = session;
    applyStaticI18n();
    if (!session) {
      $("appShell").classList.add("hidden");
      $("authScreen").classList.remove("hidden");
      return;
    }
    $("authScreen").classList.add("hidden");
    $("appShell").classList.remove("hidden");

    const hashTab = (window.location.hash || "").replace("#", "").trim();
    if (["brands", "connections", "queue", "analytics", "settings"].includes(hashTab)) {
      state.view = hashTab;
    }
    const params = new URLSearchParams(window.location.search);
    if (params.get("connected")) {
      toast(t("toast_oauth_connected", { p: params.get("connected") }));
      history.replaceState(null, "", window.location.pathname + "#" + state.view);
    }

    await loadAllData();
    switchTab(state.view);
  }

  function gkLogoSvg(size) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none"><rect width="36" height="36" rx="10" fill="url(#gkGrad)"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#fff" font-family="Inter,sans-serif" font-weight="800" font-size="14">GK</text><defs><linearGradient id="gkGrad" x1="0" y1="0" x2="36" y2="36"><stop stop-color="#6366F1"/><stop offset="1" stop-color="#EC4899"/></linearGradient></defs></svg>`;
  }
  function initIconsAndBindings() {
    if ($("authLogoSlot")) $("authLogoSlot").innerHTML = gkLogoSvg(36);
    if ($("sidebarLogoSlot")) $("sidebarLogoSlot").innerHTML = gkLogoSvg(28);
    document.querySelectorAll("[data-nav-icon]").forEach((el) => {
      const k = el.getAttribute("data-nav-icon");
      if (typeof BrandIcons.nav === 'function') el.innerHTML = BrandIcons.nav(k);
    });
    if ($("btnThemeDesk")) $("btnThemeDesk").onclick = toggleTheme;
    if ($("btnThemeMob")) $("btnThemeMob").onclick = toggleTheme;
    if ($("bmName")) {
      $("bmName").addEventListener("input", () => {
        if (!state.slugManuallyEdited) $("bmSlug").value = slugify($("bmName").value);
      });
    }
    if ($("bmSlug")) {
      $("bmSlug").addEventListener("input", () => { state.slugManuallyEdited = true; });
    }
    bindAuthUI();
    applyStaticI18n();
  }

  initIconsAndBindings();
  bootSession();
})();
