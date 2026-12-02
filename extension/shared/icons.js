/**
 * Curated Lucide icons (ISC License - https://lucide.dev).
 * Stored as structured SVG primitive definitions to avoid innerHTML usage.
 */
window.VSSIcons = (() => {
  const SVG_NS = "http://www.w3.org/2000/svg";

  const LUCIDE_ICONS = [
    {
      id: "house",
      labelKey: "iconPerso",
      shapes: [
        ["path", { d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" }],
        ["path", { d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }]
      ]
    },
    {
      id: "user",
      labelKey: "iconUser",
      shapes: [
        ["path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }],
        ["circle", { cx: "12", cy: "7", r: "4" }]
      ]
    },
    {
      id: "briefcase",
      labelKey: "iconPro",
      shapes: [
        ["path", { d: "M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" }],
        ["rect", { width: "20", height: "14", x: "2", y: "6", rx: "2" }]
      ]
    },
    {
      id: "landmark",
      labelKey: "iconBank",
      shapes: [
        ["line", { x1: "3", x2: "21", y1: "22", y2: "22" }],
        ["line", { x1: "6", x2: "6", y1: "18", y2: "11" }],
        ["line", { x1: "10", x2: "10", y1: "18", y2: "11" }],
        ["line", { x1: "14", x2: "14", y1: "18", y2: "11" }],
        ["line", { x1: "18", x2: "18", y1: "18", y2: "11" }],
        ["polygon", { points: "12 2 20 7 4 7" }]
      ]
    },
    {
      id: "wallet",
      labelKey: "iconBudget",
      shapes: [
        ["path", { d: "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" }],
        ["path", { d: "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" }]
      ]
    },
    {
      id: "piggy-bank",
      labelKey: "iconSavings",
      shapes: [
        ["path", { d: "M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z" }],
        ["path", { d: "M16 10h.01" }],
        ["path", { d: "M2 8v1a2 2 0 0 0 2 2h1" }]
      ]
    },
    {
      id: "credit-card",
      labelKey: "iconCard",
      shapes: [
        ["rect", { width: "20", height: "14", x: "2", y: "5", rx: "2" }],
        ["path", { d: "M2 10h20" }]
      ]
    },
    {
      id: "chart-line",
      labelKey: "iconFinance",
      shapes: [
        ["path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }],
        ["path", { d: "m19 9-5 5-4-4-3 3" }]
      ]
    },
    {
      id: "folder-kanban",
      labelKey: "iconProjects",
      shapes: [
        ["path", { d: "M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" }],
        ["path", { d: "M8 10v4" }],
        ["path", { d: "M12 10v2" }],
        ["path", { d: "M16 10v6" }]
      ]
    },
    {
      id: "layers",
      labelKey: "iconLayers",
      shapes: [
        ["path", { d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" }],
        ["path", { d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" }],
        ["path", { d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" }]
      ]
    },
    {
      id: "target",
      labelKey: "iconTargets",
      shapes: [
        ["circle", { cx: "12", cy: "12", r: "10" }],
        ["circle", { cx: "12", cy: "12", r: "6" }],
        ["circle", { cx: "12", cy: "12", r: "2" }]
      ]
    },
    {
      id: "code",
      labelKey: "iconCode",
      shapes: [
        ["polyline", { points: "16 18 22 12 16 6" }],
        ["polyline", { points: "8 6 2 12 8 18" }]
      ]
    },
    {
      id: "terminal",
      labelKey: "iconTerminal",
      shapes: [
        ["polyline", { points: "4 17 10 11 4 5" }],
        ["line", { x1: "12", x2: "20", y1: "19", y2: "19" }]
      ]
    },
    {
      id: "search",
      labelKey: "iconSearch",
      shapes: [
        ["circle", { cx: "11", cy: "11", r: "8" }],
        ["path", { d: "m21 21-4.3-4.3" }]
      ]
    },
    {
      id: "book-open",
      labelKey: "iconDocs",
      shapes: [
        ["path", { d: "M12 7v14" }],
        ["path", { d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" }]
      ]
    },
    {
      id: "flask-conical",
      labelKey: "iconLab",
      shapes: [
        ["path", { d: "M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" }],
        ["path", { d: "M6.453 15h11.094" }],
        ["path", { d: "M8.5 2h7" }]
      ]
    },
    {
      id: "shopping-cart",
      labelKey: "iconShopping",
      shapes: [
        ["circle", { cx: "8", cy: "21", r: "1" }],
        ["circle", { cx: "19", cy: "21", r: "1" }],
        ["path", { d: "M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" }]
      ]
    },
    {
      id: "sparkles",
      labelKey: "iconIdeas",
      shapes: [
        ["path", { d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" }],
        ["path", { d: "M20 2v4" }],
        ["path", { d: "M22 4h-4" }],
        ["circle", { cx: "4", cy: "20", r: "2" }]
      ]
    },
    {
      id: "tv",
      labelKey: "iconTv",
      shapes: [
        ["path", { d: "m17 2-5 5-5-5" }],
        ["rect", { width: "20", height: "15", x: "2", y: "7", rx: "2" }]
      ]
    },
    {
      id: "film",
      labelKey: "iconFilm",
      shapes: [
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
        ["path", { d: "M7 3v18" }],
        ["path", { d: "M17 3v18" }],
        ["path", { d: "M3 7.5h4" }],
        ["path", { d: "M3 12h18" }],
        ["path", { d: "M3 16.5h4" }],
        ["path", { d: "M17 16.5h4" }],
        ["path", { d: "M17 7.5h4" }]
      ]
    },
    {
      id: "music",
      labelKey: "iconMusic",
      shapes: [
        ["path", { d: "M9 18V5l12-2v13" }],
        ["circle", { cx: "6", cy: "18", r: "3" }],
        ["circle", { cx: "18", cy: "16", r: "3" }]
      ]
    },
    {
      id: "gamepad-2",
      labelKey: "iconGaming",
      shapes: [
        ["line", { x1: "6", x2: "10", y1: "11", y2: "11" }],
        ["line", { x1: "8", x2: "8", y1: "9", y2: "13" }],
        ["line", { x1: "15", x2: "15.01", y1: "12", y2: "12" }],
        ["line", { x1: "18", x2: "18.01", y1: "10", y2: "10" }],
        ["path", { d: "M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.104-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 10.828 16h2.344a2 2 0 0 1 1.414.586L16 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.544-.604-6.584-.685-7.258-.007-.048-.011-.1-.017-.152A4 4 0 0 0 17.32 5z" }]
      ]
    },
    {
      id: "graduation-cap",
      labelKey: "iconStudy",
      shapes: [
        ["path", { d: "M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" }],
        ["path", { d: "M22 10v6" }],
        ["path", { d: "M6 12.5V16a6 3 0 0 0 12 0v-3.5" }]
      ]
    },
    {
      id: "plane",
      labelKey: "iconTravel",
      shapes: [
        ["path", { d: "M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8L4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1l3 2l2 3l1-1v-3l3-2l3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2" }]
      ]
    },
    {
      id: "heart",
      labelKey: "iconHealth",
      shapes: [
        ["path", { d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676a.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-2.944 0L5 15c-1.5-1.5-3-3.21-3-5.5z" }]
      ]
    },
    {
      id: "palette",
      labelKey: "iconDesign",
      shapes: [
        ["path", { d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" }],
        ["circle", { cx: "13.5", cy: "6.5", r: ".5", fill: "currentColor" }],
        ["circle", { cx: "17.5", cy: "10.5", r: ".5", fill: "currentColor" }],
        ["circle", { cx: "6.5", cy: "12.5", r: ".5", fill: "currentColor" }],
        ["circle", { cx: "8.5", cy: "7.5", r: ".5", fill: "currentColor" }]
      ]
    },
    {
      id: "newspaper",
      labelKey: "iconNews",
      shapes: [
        ["path", { d: "M15 18h-5" }],
        ["path", { d: "M18 14h-8" }],
        ["path", { d: "M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2" }],
        ["rect", { x: "10", y: "6", width: "8", height: "4", rx: "1" }]
      ]
    },
    {
      id: "shield",
      labelKey: "iconSecurity",
      shapes: [
        ["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }]
      ]
    },
    {
      id: "message-circle",
      labelKey: "iconSocial",
      shapes: [
        ["path", { d: "M7.9 20A9 9 0 1 0 4 16.1L2 22Z" }]
      ]
    },
    {
      id: "coffee",
      labelKey: "iconChill",
      shapes: [
        ["path", { d: "M10 2v2" }],
        ["path", { d: "M14 2v2" }],
        ["path", { d: "M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" }],
        ["path", { d: "M6 2v2" }]
      ]
    },
    {
      id: "dumbbell",
      labelKey: "iconSport",
      shapes: [
        ["path", { d: "M14.4 14.4 9.6 9.6" }],
        ["path", { d: "M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z" }],
        ["path", { d: "m21.5 21.5-1.4-1.4" }],
        ["path", { d: "M3.9 3.9 2.5 2.5" }],
        ["path", { d: "M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.9 2.9l1.767-1.768a2 2 0 1 1 2.829 2.829z" }]
      ]
    },
    {
      id: "utensils",
      labelKey: "iconFood",
      shapes: [
        ["path", { d: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" }],
        ["path", { d: "M7 2v20" }],
        ["path", { d: "M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" }]
      ]
    },
    {
      id: "camera",
      labelKey: "iconPhoto",
      shapes: [
        ["path", { d: "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" }],
        ["circle", { cx: "12", cy: "13", r: "3" }]
      ]
    },
    {
      id: "key-round",
      labelKey: "iconKeys",
      shapes: [
        ["path", { d: "M2 18v3c0 .6.4 1 1 1h4v-3h3v-3h2l1.4-1.4a6.5 6.5 0 1 0-4-4Z" }],
        ["circle", { cx: "16.5", cy: "7.5", r: ".5", fill: "currentColor" }]
      ]
    },
    {
      id: "monitor",
      labelKey: "iconMonitor",
      shapes: [
        ["rect", { x: "2", y: "3", width: "20", height: "14", rx: "2" }],
        ["line", { x1: "8", y1: "21", x2: "16", y2: "21" }],
        ["line", { x1: "12", y1: "17", x2: "12", y2: "21" }]
      ]
    },
    {
      id: "laptop",
      labelKey: "iconLaptop",
      shapes: [
        ["path", { d: "M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16" }]
      ]
    },
    {
      id: "banknote",
      labelKey: "iconBanknote",
      shapes: [
        ["rect", { width: "20", height: "12", x: "2", y: "6", rx: "2" }],
        ["circle", { cx: "12", cy: "12", r: "2" }],
        ["path", { d: "M6 12h.01" }],
        ["path", { d: "M18 12h.01" }]
      ]
    },
    {
      id: "dollar-sign",
      labelKey: "iconDollar",
      shapes: [
        ["line", { x1: "12", x2: "12", y1: "2", y2: "22" }],
        ["path", { d: "M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" }]
      ]
    },
    {
      id: "coins",
      labelKey: "iconCoins",
      shapes: [
        ["circle", { cx: "8", cy: "8", r: "6" }],
        ["path", { d: "M18.09 10.37A6 6 0 1 1 10.34 18" }],
        ["path", { d: "M7 6h1v4" }],
        ["path", { d: "m16.71 13.88.7-.7 2.12 2.12-.7.7" }]
      ]
    },
    {
      id: "bitcoin",
      labelKey: "iconBitcoin",
      shapes: [
        ["path", { d: "M11.767 19.089c4.924.868 6.14-6.025 1.216-6.894m-1.216 6.894L5.86 18.047m5.908 1.042-.347 1.97m1.563-8.864c4.924.869 6.14-6.025 1.215-6.893m-1.215 6.893-3.94-.694m5.155-6.2L8.29 4.26m5.908 1.042.348-1.97M7.48 20.364l3.126-17.727" }]
      ]
    }
  ];

  const ICON_MAP = new Map(LUCIDE_ICONS.map((icon) => [icon.id, icon]));

  function getIconDefinition(iconId) {
    return ICON_MAP.get(iconId) || LUCIDE_ICONS[0];
  }

  function getIconLabel(iconDef) {
    return window.VSSI18n ? window.VSSI18n.t(iconDef.labelKey) : iconDef.labelKey;
  }

  /**
   * Build an SVG DOM element safely without innerHTML.
   */
  function createSvgElement(iconId, size = 16, color = "currentColor", strokeWidth = 2) {
    const def = getIconDefinition(iconId);
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("xmlns", SVG_NS);
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", color);
    svg.setAttribute("stroke-width", String(strokeWidth));
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.classList.add("vss-icon");

    for (const [tag, attrs] of def.shapes) {
      const node = document.createElementNS(SVG_NS, tag);
      for (const [key, val] of Object.entries(attrs)) {
        const resolved = key === "fill" && val === "currentColor" ? color : String(val);
        node.setAttribute(key, resolved);
      }
      svg.appendChild(node);
    }
    return svg;
  }

  function hexToRgba(hex, alpha) {
    const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#38bdf8";
    const r = parseInt(clean.slice(1, 3), 16);
    const g = parseInt(clean.slice(3, 5), 16);
    const b = parseInt(clean.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  return {
    LUCIDE_ICONS,
    getIconDefinition,
    getIconLabel,
    createSvgElement,
    hexToRgba
  };
})();
