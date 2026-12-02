/**
 * Dynamic Arc-inspired smooth gradient Firefox theme per window.
 * Uses native Firefox CSS gradients + backgrounds_area: "window" (zero CPU/RAM loop)
 * with graceful fallback for older Firefox versions.
 */
window.VSSTheme = (() => {
  function parseHex(hex) {
    const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#38bdf8";
    return [
      parseInt(clean.slice(1, 3), 16),
      parseInt(clean.slice(3, 5), 16),
      parseInt(clean.slice(5, 7), 16)
    ];
  }

  function toHex(r, g, b) {
    const clamp = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
    return `#${clamp(r)}${clamp(g)}${clamp(b)}`;
  }

  function mixHex(baseHex, accentHex, ratio) {
    const [r1, g1, b1] = parseHex(baseHex);
    const [r2, g2, b2] = parseHex(accentHex);
    return toHex(
      r1 + (r2 - r1) * ratio,
      g1 + (g2 - g1) * ratio,
      b1 + (b2 - b1) * ratio
    );
  }

  function hexToRgba(hex, alpha) {
    const [r, g, b] = parseHex(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function rgbToHsl(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const l = (max + min) / 2;

    if (max === min) {
      return [0, 0, l];
    }

    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h;
    if (max === rn) {
      h = (gn - bn) / d + (gn < bn ? 6 : 0);
    } else if (max === gn) {
      h = (bn - rn) / d + 2;
    } else {
      h = (rn - gn) / d + 4;
    }
    return [h * 60, s, l];
  }

  function hslToHex(h, s, l) {
    const hue = ((h % 360) + 360) % 360;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = l - c / 2;

    let rn = 0;
    let gn = 0;
    let bn = 0;
    if (hue < 60) {
      [rn, gn, bn] = [c, x, 0];
    } else if (hue < 120) {
      [rn, gn, bn] = [x, c, 0];
    } else if (hue < 180) {
      [rn, gn, bn] = [0, c, x];
    } else if (hue < 240) {
      [rn, gn, bn] = [0, x, c];
    } else if (hue < 300) {
      [rn, gn, bn] = [x, 0, c];
    } else {
      [rn, gn, bn] = [c, 0, x];
    }

    return toHex((rn + m) * 255, (gn + m) * 255, (bn + m) * 255);
  }

  function shiftHueHex(hex, deltaDeg) {
    const [r, g, b] = parseHex(hex);
    const [h, s, l] = rgbToHsl(r, g, b);
    return hslToHex(h + deltaDeg, s, l);
  }

  function isDarkScheme() {
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return true;
  }

  function resolveTintIntensity(softThemeSetting) {
    if (softThemeSetting === "none" || softThemeSetting === false) return 0;
    if (softThemeSetting === "subtle") return 0.45;
    return 1;
  }

  function buildPalette(spaceColor, intensity = 1) {
    const accent = /^#[0-9a-fA-F]{6}$/.test(spaceColor) ? spaceColor : "#38bdf8";
    const warmNeighbor = shiftHueHex(accent, 28);
    const coolNeighbor = shiftHueHex(accent, -26);
    const dark = isDarkScheme();

    if (dark) {
      const stop1 = mixHex("#16161f", warmNeighbor, 0.22 * intensity);
      const stop2 = mixHex("#15161e", accent, 0.14 * intensity);
      const stop3 = mixHex("#111218", coolNeighbor, 0.10 * intensity);

      return {
        accent,
        warmNeighbor,
        stop1,
        stop2,
        stop3,
        colors: {
          frame: stop2,
          frame_inactive: mixHex("#15161d", accent, 0.08 * intensity),
          toolbar: "rgba(20, 20, 28, 0.42)",
          toolbar_text: "#f4f4f8",
          tab_background_text: "#d4d4df",
          tab_selected: "rgba(255, 255, 255, 0.11)",
          tab_text: "#ffffff",
          tab_line: accent,
          toolbar_field: "rgba(12, 12, 18, 0.46)",
          toolbar_field_text: "#f4f4f8",
          toolbar_field_border: "rgba(255, 255, 255, 0.09)",
          toolbar_field_focus: "#181822",
          toolbar_field_border_focus: accent,
          sidebar: "rgba(18, 18, 26, 0.34)",
          sidebar_text: "#ececf3",
          sidebar_border: "rgba(255, 255, 255, 0.08)",
          sidebar_highlight: "rgba(255, 255, 255, 0.12)",
          sidebar_highlight_text: "#ffffff"
        },
        glowRgba1: hexToRgba(accent, 0.24 * intensity),
        glowRgba2: hexToRgba(warmNeighbor, 0.10 * intensity),
        glowFade: "rgba(0, 0, 0, 0)"
      };
    }

    const stop1 = mixHex("#f2f1f7", warmNeighbor, 0.19 * intensity);
    const stop2 = mixHex("#eeeef4", accent, 0.13 * intensity);
    const stop3 = mixHex("#e9eaf1", coolNeighbor, 0.09 * intensity);

    return {
      accent,
      warmNeighbor,
      stop1,
      stop2,
      stop3,
      colors: {
        frame: stop2,
        frame_inactive: mixHex("#eeeef4", accent, 0.07 * intensity),
        toolbar: "rgba(255, 255, 255, 0.48)",
        toolbar_text: "#18181b",
        tab_background_text: "#3f3f46",
        tab_selected: "rgba(255, 255, 255, 0.72)",
        tab_text: "#09090b",
        tab_line: accent,
        toolbar_field: "rgba(255, 255, 255, 0.65)",
        toolbar_field_text: "#18181b",
        toolbar_field_border: "rgba(0, 0, 0, 0.08)",
        toolbar_field_focus: "#ffffff",
        toolbar_field_border_focus: accent,
        sidebar: "rgba(255, 255, 255, 0.38)",
        sidebar_text: "#18181b",
        sidebar_border: "rgba(0, 0, 0, 0.08)",
        sidebar_highlight: "rgba(0, 0, 0, 0.08)",
        sidebar_highlight_text: "#09090b"
      },
      glowRgba1: hexToRgba(accent, 0.22 * intensity),
      glowRgba2: hexToRgba(warmNeighbor, 0.09 * intensity),
      glowFade: "rgba(255, 255, 255, 0)"
    };
  }

  function buildModernGradientTheme(spaceColor, includeWindowArea, intensity) {
    const p = buildPalette(spaceColor, intensity);
    const properties = {
      additional_backgrounds_alignment: ["left top", "left top"],
      additional_backgrounds_tiling: ["no-repeat", "no-repeat"]
    };
    if (includeWindowArea) {
      properties.backgrounds_area = "window";
    }

    return {
      colors: p.colors,
      images: {
        additional_backgrounds: [
          {
            "radial-gradient": `circle at 10% 14%, ${p.glowRgba1} 0%, ${p.glowRgba2} 38%, ${p.glowFade} 72%`
          },
          {
            "linear-gradient": `145deg, ${p.stop1} 0%, ${p.stop2} 48%, ${p.stop3} 100%`
          }
        ]
      },
      properties
    };
  }

  function buildFallbackSvgTheme(spaceColor, intensity) {
    const p = buildPalette(spaceColor, intensity);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 240" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${p.stop1}"/><stop offset="50%" stop-color="${p.stop2}"/><stop offset="100%" stop-color="${p.stop3}"/></linearGradient></defs><rect width="1200" height="240" fill="url(#g)"/></svg>`;
    return {
      colors: p.colors,
      images: {
        theme_frame: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
      }
    };
  }

  async function applyWindowTheme(windowId, spaceColor, softThemeSetting) {
    if (!browser.theme) return;
    const intensity = resolveTintIntensity(softThemeSetting);
    if (intensity <= 0) {
      try {
        await browser.theme.reset(windowId);
      } catch (_) {
        // Ignore if window closed.
      }
      return;
    }

    try {
      await browser.theme.update(windowId, buildModernGradientTheme(spaceColor, true, intensity));
    } catch (_) {
      try {
        await browser.theme.update(windowId, buildModernGradientTheme(spaceColor, false, intensity));
      } catch (_) {
        try {
          await browser.theme.update(windowId, buildFallbackSvgTheme(spaceColor, intensity));
        } catch (__) {
          // Ignore if window closed.
        }
      }
    }
  }

  function getSidebarGradientStyle(spaceColor, softThemeSetting = "strong") {
    const intensity = resolveTintIntensity(softThemeSetting);
    if (intensity <= 0) return "";
    const p = buildPalette(spaceColor, intensity);
    const radial = `radial-gradient(circle at 30% 10%, ${p.glowRgba1} 0%, ${p.glowRgba2} 42%, ${p.glowFade} 78%)`;
    const linear = `linear-gradient(175deg, ${p.stop1} 0%, ${p.stop2} 50%, ${p.stop3} 100%)`;
    return `${radial}, ${linear}`;
  }

  /**
   * Darkens bright space accents slightly on light themes so vertical labels
   * and small icons retain strong contrast while keeping the chosen hue.
   */
  function getContrastAccent(spaceColor) {
    const clean = /^#[0-9a-fA-F]{6}$/.test(spaceColor) ? spaceColor : "#38bdf8";
    if (isDarkScheme()) {
      return clean;
    }
    const [r, g, b] = parseHex(clean);
    const [h, s, l] = rgbToHsl(r, g, b);
    const relLuminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    if (relLuminance <= 0.42) {
      return clean;
    }
    const targetL = Math.max(0.28, Math.min(l, 0.40));
    return hslToHex(h, Math.min(1, s * 1.05), targetL);
  }

  return {
    applyWindowTheme,
    getSidebarGradientStyle,
    getContrastAccent
  };
})();
