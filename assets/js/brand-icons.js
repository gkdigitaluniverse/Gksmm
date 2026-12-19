/* ============================================================================
   Official-Style Crisp Inline SVG Brand Badges + Clean UI Icons
   ============================================================================ */
(function () {
  let uidCounter = 0;

  window.BrandIcons = {
    youtube(size = 22) {
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="YouTube">
        <rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="#FF0000"/>
        <path d="M10 8.9v6.2L15.4 12 10 8.9z" fill="#FFFFFF"/>
      </svg>`;
    },

    instagram(size = 22) {
      uidCounter += 1;
      const gid = "ig-grad-" + uidCounter;
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="Instagram">
        <defs>
          <radialGradient id="${gid}" cx="28%" cy="107%" r="150%">
            <stop offset="0%" stop-color="#FDF497"/>
            <stop offset="5%" stop-color="#FDF497"/>
            <stop offset="45%" stop-color="#FD5949"/>
            <stop offset="60%" stop-color="#D6249F"/>
            <stop offset="90%" stop-color="#285AEB"/>
          </radialGradient>
        </defs>
        <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="url(#${gid})"/>
        <rect x="5.75" y="5.75" width="12.5" height="12.5" rx="3.75" fill="none" stroke="#FFFFFF" stroke-width="1.8"/>
        <circle cx="12" cy="12" r="3" fill="none" stroke="#FFFFFF" stroke-width="1.8"/>
        <circle cx="16" cy="8" r="1.05" fill="#FFFFFF"/>
      </svg>`;
    },

    facebook(size = 22) {
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="Facebook">
        <circle cx="12" cy="12" r="10.5" fill="#1877F2"/>
        <path d="M15.4 12.9l.45-2.9h-2.8V8.12c0-.8.39-1.57 1.64-1.57h1.27V4.08s-1.15-.2-2.25-.2c-2.3 0-3.8 1.39-3.8 3.91V10H7.34v2.9h2.57v7a10.2 10.2 0 003.14 0v-7h2.35z" fill="#FFFFFF"/>
      </svg>`;
    },

    threads(size = 22) {
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="Threads">
        <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="currentColor"/>
        <path d="M15.95 11.48c-.1-.05-.2-.1-.31-.14-.18-2.35-1.57-3.71-3.95-3.73h-.03c-1.43 0-2.61.6-3.34 1.69l1.28.88c.53-.8 1.37-.98 2.06-.98h.02c.83.01 1.46.25 1.86.72.29.34.49.81.58 1.4-.72-.12-1.5-.16-2.33-.11-2.34.13-3.84 1.49-3.74 3.38.05.96.53 1.78 1.34 2.33.69.46 1.58.69 2.51.64 1.22-.07 2.18-.53 2.85-1.38.51-.64.83-1.47.97-2.51.58.35 1.01.81 1.25 1.37.41.94.43 2.49-.84 3.76-1.12 1.12-2.46 1.6-4.49 1.62-2.25-.02-3.95-.74-5.06-2.14-1.04-1.31-1.58-3.21-1.6-5.64.02-2.43.56-4.33 1.6-5.64C7.99 5.56 9.69 4.84 11.94 4.82c2.26.02 3.99.74 5.13 2.15.56.69.98 1.56 1.26 2.58l1.48-.39c-.34-1.25-.86-2.32-1.57-3.19-1.45-1.79-3.57-2.71-6.29-2.73h-.01c-2.72.02-4.81.94-6.22 2.74-1.26 1.6-1.91 3.84-1.93 6.66v.01c.02 2.82.67 5.06 1.93 6.66 1.41 1.8 3.5 2.72 6.22 2.74h.01c2.42-.02 4.13-.65 5.54-2.06 1.82-1.82 1.77-4.1 1.17-5.5-.43-.99-1.24-1.79-2.35-2.33l-.36-.68zm-3.71 4.53c-1.02.06-2.08-.4-2.13-1.38-.04-.72.52-1.53 2.19-1.63.19-.01.38-.02.57-.02.61 0 1.19.06 1.71.17-.2 2.43-1.34 2.8-2.34 2.86z" fill="var(--bg-surface)"/>
      </svg>`;
    },

    googleDrive(size = 22) {
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="Google Drive">
        <path d="M8.45 3.5L2.25 14.25l3.55 6.25L12 9.75 8.45 3.5z" fill="#00AC47"/>
        <path d="M15.55 3.5H8.45L14.65 14.25h7.1L15.55 3.5z" fill="#FFBA00"/>
        <path d="M5.8 20.5h12.4l3.55-6.25H9.35L5.8 20.5z" fill="#0066DA"/>
      </svg>`;
    },

    github(size = 22) {
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="GitHub">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" fill="currentColor"/>
      </svg>`;
    },

    nav(name) {
      const icons = {
        brands: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`,
        connections: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
        queue: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
        analytics: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
        settings: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
      };
      return icons[name] || "";
    },
  };
})();
