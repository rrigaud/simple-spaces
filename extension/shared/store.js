/**
 * Persistent storage and workspace data helpers.
 */
window.VSSStore = (() => {
  function tr(key, fallback) {
    return window.VSSI18n ? window.VSSI18n.t(key) : fallback;
  }

  function getColorPresets() {
    return [
      { label: tr("colorSky", "Sky blue"), value: "#38bdf8" },
      { label: tr("colorRed", "Red"), value: "#ef4444" },
      { label: tr("colorEmerald", "Emerald"), value: "#10b981" },
      { label: tr("colorYellow", "Yellow"), value: "#eab308" },
      { label: tr("colorOrange", "Orange"), value: "#f97316" },
      { label: tr("colorViolet", "Purple"), value: "#a855f7" },
      { label: tr("colorIndigo", "Indigo"), value: "#818cf8" },
      { label: tr("colorCoral", "Coral"), value: "#f43f5e" },
      { label: tr("colorAmber", "Amber"), value: "#f59e0b" },
      { label: tr("colorSlate", "Slate"), value: "#94a3b8" }
    ];
  }

  function getDefaultSpaces() {
    return [
      { id: "perso", name: tr("spaceDefaultPerso", "PERSONAL"), icon: "house", color: "#38bdf8", containerId: null },
      { id: "pro", name: tr("spaceDefaultPro", "PROFESSIONAL"), icon: "briefcase", color: "#ef4444", containerId: null },
      { id: "finance", name: tr("spaceDefaultFinance", "FINANCE"), icon: "landmark", color: "#10b981", containerId: null },
      { id: "shopping", name: tr("spaceDefaultShopping", "SHOPPING"), icon: "shopping-cart", color: "#eab308", containerId: null },
      { id: "leisure", name: tr("spaceDefaultLeisure", "LEISURE"), icon: "tv", color: "#f97316", containerId: null }
    ];
  }

  const VALID_SOFT_THEME_MODES = new Set(["none", "subtle", "strong"]);
  const VALID_SIDEBAR_MODES = new Set(["accordion", "icons", "labels"]);
  const VALID_BADGE_MODES = new Set(["none", "active", "all"]);

  const DEFAULT_SETTINGS = {
    softThemeMode: "strong",
    sidebarMode: "labels",
    badgeMode: "all"
  };

  function normalizeHexColor(value) {
    return /^#[0-9a-fA-F]{6}$/.test(value) ? value.toLowerCase() : "#38bdf8";
  }

  function normalizeSpaceName(value) {
    const trimmed = String(value || "").trim();
    return trimmed ? trimmed.slice(0, 32) : tr("fallbackSpaceName", "SPACE");
  }

  function sanitizeSpaces(spaces) {
    if (!Array.isArray(spaces) || spaces.length === 0) {
      return getDefaultSpaces();
    }
    return spaces.map((space, idx) => ({
      id: typeof space.id === "string" && space.id ? space.id : `space-${idx + 1}`,
      name: normalizeSpaceName(space.name),
      icon: typeof space.icon === "string" && space.icon ? space.icon : "house",
      color: normalizeHexColor(space.color),
      containerId: typeof space.containerId === "string" && space.containerId ? space.containerId : null
    }));
  }

  function sanitizeSettings(raw) {
    let softThemeMode = DEFAULT_SETTINGS.softThemeMode;
    if (raw && VALID_SOFT_THEME_MODES.has(raw.softThemeMode)) {
      softThemeMode = raw.softThemeMode;
    } else if (raw && typeof raw.softTheme === "boolean") {
      softThemeMode = raw.softTheme ? "strong" : "none";
    }

    const sidebarMode = raw && VALID_SIDEBAR_MODES.has(raw.sidebarMode)
      ? raw.sidebarMode
      : DEFAULT_SETTINGS.sidebarMode;

    let badgeMode = DEFAULT_SETTINGS.badgeMode;
    if (raw && VALID_BADGE_MODES.has(raw.badgeMode)) {
      badgeMode = raw.badgeMode;
    } else if (raw && typeof raw.showBadge === "boolean") {
      badgeMode = raw.showBadge ? "all" : "none";
    }

    return {
      softThemeMode,
      sidebarMode,
      badgeMode
    };
  }

  function sanitizeDomainRules(rawRules, validSpaceIds) {
    if (!rawRules || typeof rawRules !== "object") return {};
    const cleaned = {};
    for (const [domain, spaceId] of Object.entries(rawRules)) {
      const normalized = window.VSSDomains ? window.VSSDomains.extractDomain(domain) : domain;
      if (normalized && (!validSpaceIds || validSpaceIds.has(spaceId))) {
        cleaned[normalized] = spaceId;
      }
    }
    return cleaned;
  }

  async function loadState() {
    const stored = await browser.storage.local.get([
      "spaces",
      "settings",
      "domainRules",
      "activeSpaceByWindow",
      "lastActiveSpaceId",
      "tabSpaces",
      "lastActiveTabByWindowSpace"
    ]);
    const spaces = sanitizeSpaces(stored.spaces);
    const validIds = new Set(spaces.map((s) => s.id));
    const fallbackSpaceId = validIds.has(stored.lastActiveSpaceId)
      ? stored.lastActiveSpaceId
      : spaces[0].id;

    return {
      spaces,
      settings: sanitizeSettings(stored.settings),
      domainRules: sanitizeDomainRules(stored.domainRules, validIds),
      activeSpaceByWindow: stored.activeSpaceByWindow || {},
      lastActiveSpaceId: fallbackSpaceId,
      tabSpaces: stored.tabSpaces || {},
      lastActiveTabByWindowSpace: stored.lastActiveTabByWindowSpace || {}
    };
  }

  async function saveSpaces(spaces) {
    const sanitized = sanitizeSpaces(spaces);
    await browser.storage.local.set({ spaces: sanitized });
    return sanitized;
  }

  async function saveSettings(settings) {
    const sanitized = sanitizeSettings(settings);
    await browser.storage.local.set({ settings: sanitized });
    return sanitized;
  }

  async function saveDomainRules(domainRules, spaces) {
    const validIds = spaces ? new Set(spaces.map((s) => s.id)) : null;
    const sanitized = sanitizeDomainRules(domainRules, validIds);
    await browser.storage.local.set({ domainRules: sanitized });
    return sanitized;
  }

  function getContrastTextColor(hex) {
    const clean = normalizeHexColor(hex);
    const r = parseInt(clean.slice(1, 3), 16);
    const g = parseInt(clean.slice(3, 5), 16);
    const b = parseInt(clean.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.62 ? "#0f172a" : "#ffffff";
  }

  function mapHexToContainerColor(hex) {
    const clean = normalizeHexColor(hex);
    const palette = {
      "#38bdf8": "blue",
      "#ef4444": "red",
      "#10b981": "green",
      "#eab308": "yellow",
      "#f97316": "orange",
      "#818cf8": "purple",
      "#a855f7": "purple",
      "#f59e0b": "orange",
      "#f43f5e": "pink",
      "#94a3b8": "toolbar"
    };
    return palette[clean] || "blue";
  }

  return {
    getColorPresets,
    getDefaultSpaces,
    DEFAULT_SETTINGS,
    normalizeHexColor,
    normalizeSpaceName,
    sanitizeSpaces,
    sanitizeSettings,
    sanitizeDomainRules,
    loadState,
    saveSpaces,
    saveSettings,
    saveDomainRules,
    getContrastTextColor,
    mapHexToContainerColor
  };
})();
