const SVG_NS = "http://www.w3.org/2000/svg";
const SPACE_DRAG_MIME = "application/x-simple-spaces-id";
const MENU_SPACE_NEW_TAB = "vss-space-new-tab";
const MENU_SPACE_CLOSE_TABS = "vss-space-close-tabs";
const MENU_SPACE_SEP = "vss-space-sep";
const MENU_SPACE_CUSTOMIZE = "vss-space-customize";

let currentWindowId = null;
let latestState = null;
let contextMenuSpaceId = null;
let draggedSpaceId = null;
let refreshSeq = 0;

function extractDroppedUrl(dataTransfer) {
  if (!dataTransfer) return null;

  const mozUrl = dataTransfer.getData("text/x-moz-url");
  if (mozUrl) {
    const firstLine = mozUrl.split(/\r?\n/)[0]?.trim();
    if (firstLine) return firstLine;
  }

  const uriList = dataTransfer.getData("text/uri-list");
  if (uriList) {
    const firstUri = uriList
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => line && !line.startsWith("#"));
    if (firstUri) return firstUri;
  }

  const plain = dataTransfer.getData("text/plain")?.trim();
  if (plain && /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(plain)) {
    return plain;
  }
  return null;
}

function createLucideSvg(size, strokeColor, strokeWidth, builder) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", strokeColor);
  svg.setAttribute("stroke-width", String(strokeWidth));
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  builder(svg);
  return svg;
}

function createGearIcon() {
  return createLucideSvg(15, "currentColor", 2, (svg) => {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute(
      "d",
      "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
    );
    const circle = document.createElementNS(SVG_NS, "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "3");
    svg.appendChild(path);
    svg.appendChild(circle);
  });
}

function createSpeakerIcon(isMuted, color) {
  return createLucideSvg(14, color, 2, (svg) => {
    const speaker = document.createElementNS(SVG_NS, "polygon");
    speaker.setAttribute("points", "11 5 6 9 2 9 2 15 6 15 11 19 11 5");
    svg.appendChild(speaker);

    if (isMuted) {
      const l1 = document.createElementNS(SVG_NS, "line");
      l1.setAttribute("x1", "22");
      l1.setAttribute("y1", "9");
      l1.setAttribute("x2", "16");
      l1.setAttribute("y2", "15");
      const l2 = document.createElementNS(SVG_NS, "line");
      l2.setAttribute("x1", "16");
      l2.setAttribute("y1", "9");
      l2.setAttribute("x2", "22");
      l2.setAttribute("y2", "15");
      svg.appendChild(l1);
      svg.appendChild(l2);
    } else {
      const wave1 = document.createElementNS(SVG_NS, "path");
      wave1.setAttribute("d", "M15.54 8.46a5 5 0 0 1 0 7.07");
      const wave2 = document.createElementNS(SVG_NS, "path");
      wave2.setAttribute("d", "M19.07 4.93a10 10 0 0 1 0 14.14");
      svg.appendChild(wave1);
      svg.appendChild(wave2);
    }
  });
}

function resolveSoftThemeMode(settings) {
  if (settings && settings.softThemeMode) return settings.softThemeMode;
  if (settings && typeof settings.softTheme === "boolean") {
    return settings.softTheme ? "strong" : "none";
  }
  return "strong";
}

function resolveBadgeMode(settings) {
  if (settings && settings.badgeMode) return settings.badgeMode;
  if (settings && typeof settings.showBadge === "boolean") {
    return settings.showBadge ? "all" : "none";
  }
  return "all";
}

function applyBackground(state) {
  const activeSpace = state.spaces.find((s) => s.id === state.activeSpaceId) || state.spaces[0];
  const tintMode = resolveSoftThemeMode(state.settings);
  if (tintMode !== "none" && activeSpace) {
    document.body.style.background = VSSTheme.getSidebarGradientStyle(activeSpace.color, tintMode);
  } else {
    document.body.style.background = "";
  }
}

function renderRail(state) {
  latestState = state;
  applyBackground(state);

  const mode = (state.settings && state.settings.sidebarMode) || "labels";
  const badgeMode = resolveBadgeMode(state.settings);
  document.body.dataset.mode = mode;
  document.body.dataset.badgeMode = badgeMode;

  const container = document.getElementById("railSpaces");
  container.replaceChildren();

  const canMoveActive = Boolean(state.activeTab && !state.activeTab.pinned);

  for (const space of state.spaces) {
    const isActive = space.id === state.activeSpaceId;
    const count = state.counts[space.id] ?? 0;
    const audioState = state.audio ? state.audio[space.id] : null;
    const accentFg = VSSTheme.getContrastAccent(space.color);

    const item = document.createElement("div");
    item.className = "rail-space-item" + (isActive ? " is-active" : "");
    item.draggable = state.spaces.length > 1;
    item.dataset.spaceId = space.id;
    item.style.setProperty("--space-color", space.color);

    const tooltipBase = `${space.name} (${count})`;
    item.title = canMoveActive && !isActive
      ? `${tooltipBase} — ${VSSI18n.t("sidebarSpaceSwitchTitle", [space.name])}`
      : tooltipBase;

    if (isActive) {
      item.style.background = VSSIcons.hexToRgba(space.color, 0.16);
    }

    const trigger = document.createElement("span");
    trigger.setAttribute("role", "button");
    trigger.tabIndex = 0;
    trigger.className = "rail-space-trigger";
    trigger.setAttribute("aria-label", space.name);
    trigger.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        item.click();
      }
    });

    const left = document.createElement("div");
    left.className = "rail-space-left";
    left.appendChild(VSSIcons.createSvgElement(space.icon, 18, accentFg, isActive ? 2.3 : 2));

    const label = document.createElement("span");
    label.className = "rail-label";
    label.textContent = space.name;
    left.appendChild(label);
    trigger.appendChild(left);
    item.appendChild(trigger);

    if (audioState === "playing" || audioState === "muted") {
      const isMuted = audioState === "muted";
      const muteBtn = document.createElement("button");
      muteBtn.type = "button";
      muteBtn.className = "rail-mute-btn" + (isMuted ? " is-muted" : "");
      muteBtn.title = VSSI18n.t(isMuted ? "sidebarUnmuteSpaceTitle" : "sidebarMuteSpaceTitle", [space.name]);
      muteBtn.setAttribute("aria-label", muteBtn.title);
      muteBtn.appendChild(createSpeakerIcon(isMuted, accentFg));
      muteBtn.addEventListener("click", async (event) => {
        event.stopPropagation();
        await browser.runtime.sendMessage({
          type: "toggleSpaceMute",
          windowId: state.windowId,
          spaceId: space.id
        });
      });
      item.appendChild(muteBtn);
    }

    const showUnderBadge = badgeMode === "all" || (badgeMode === "active" && isActive);
    if (showUnderBadge) {
      const underBadge = document.createElement("span");
      underBadge.className = "rail-under-badge";
      underBadge.textContent = String(count);
      underBadge.style.background = VSSIcons.hexToRgba(space.color, isActive ? 0.28 : 0.16);
      underBadge.style.color = accentFg;
      item.appendChild(underBadge);
    }

    const verticalLabel = document.createElement("span");
    verticalLabel.className = "rail-vertical-label";
    verticalLabel.textContent = space.name;
    verticalLabel.style.color = accentFg;
    item.appendChild(verticalLabel);

    const wideCount = document.createElement("span");
    wideCount.className = "rail-count";
    wideCount.textContent = String(count);
    wideCount.style.background = space.color;
    wideCount.style.color = VSSStore.getContrastTextColor(space.color);
    item.appendChild(wideCount);

    item.addEventListener("click", async (event) => {
      if (event.target && event.target.closest && event.target.closest(".rail-mute-btn")) {
        return;
      }
      if (event.shiftKey && canMoveActive && !isActive) {
        await browser.runtime.sendMessage({
          type: "moveTabToSpace",
          tabId: state.activeTab.id,
          spaceId: space.id,
          followIfActive: false
        });
        return;
      }

      await browser.runtime.sendMessage({
        type: "switchSpace",
        windowId: state.windowId,
        spaceId: space.id
      });
    });

    item.addEventListener("auxclick", async (event) => {
      if (event.button !== 1) return;
      if (event.target && event.target.closest && event.target.closest(".rail-mute-btn")) {
        return;
      }
      await browser.runtime.sendMessage({
        type: "createTabInSpace",
        windowId: state.windowId,
        spaceId: space.id
      });
    });

    const isSpaceDrag = (dataTransfer) =>
      Boolean(draggedSpaceId || (dataTransfer && Array.from(dataTransfer.types || []).includes(SPACE_DRAG_MIME)));

    const clearDropIndicators = () => {
      item.classList.remove("is-drop-target", "is-drop-before", "is-drop-after");
    };

    item.addEventListener("dragstart", (event) => {
      if (event.target && event.target.closest && event.target.closest(".rail-mute-btn")) {
        event.preventDefault();
        return;
      }
      draggedSpaceId = space.id;
      item.classList.add("is-dragging");
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData(SPACE_DRAG_MIME, space.id);
      }
    });

    item.addEventListener("dragenter", (event) => {
      event.preventDefault();
      if (!isSpaceDrag(event.dataTransfer)) {
        item.classList.add("is-drop-target");
      }
    });

    item.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "move";
      }
      if (isSpaceDrag(event.dataTransfer)) {
        item.classList.remove("is-drop-target");
        if (draggedSpaceId === space.id) {
          item.classList.remove("is-drop-before", "is-drop-after");
          return;
        }
        const rect = item.getBoundingClientRect();
        const dropBefore = event.clientY < rect.top + rect.height / 2;
        item.classList.toggle("is-drop-before", dropBefore);
        item.classList.toggle("is-drop-after", !dropBefore);
        return;
      }
      item.classList.add("is-drop-target");
    });

    item.addEventListener("dragleave", (event) => {
      if (!item.contains(event.relatedTarget)) {
        clearDropIndicators();
      }
    });

    item.addEventListener("drop", async (event) => {
      event.preventDefault();
      const dropBefore = item.classList.contains("is-drop-before");
      clearDropIndicators();

      if (isSpaceDrag(event.dataTransfer)) {
        const sourceId = draggedSpaceId || (event.dataTransfer && event.dataTransfer.getData(SPACE_DRAG_MIME));
        draggedSpaceId = null;
        if (!sourceId || sourceId === space.id) return;

        const orderedIds = state.spaces.map((s) => s.id);
        const fromIndex = orderedIds.indexOf(sourceId);
        const toIndex = orderedIds.indexOf(space.id);
        if (fromIndex < 0 || toIndex < 0) return;

        let insertIndex = dropBefore ? toIndex : toIndex + 1;
        if (fromIndex < insertIndex) insertIndex -= 1;
        if (fromIndex === insertIndex) return;

        orderedIds.splice(fromIndex, 1);
        orderedIds.splice(insertIndex, 0, sourceId);
        await browser.runtime.sendMessage({
          type: "reorderSpaces",
          orderedIds
        });
        return;
      }

      const url = extractDroppedUrl(event.dataTransfer);
      if (!url) return;
      await browser.runtime.sendMessage({
        type: "dropUrlOnSpace",
        windowId: state.windowId,
        spaceId: space.id,
        url
      });
    });

    item.addEventListener("dragend", () => {
      draggedSpaceId = null;
      for (const node of container.querySelectorAll(".rail-space-item")) {
        node.classList.remove("is-dragging", "is-drop-target", "is-drop-before", "is-drop-after");
      }
    });

    container.appendChild(item);
  }
}

async function refreshSidebar() {
  const seq = ++refreshSeq;
  if (!currentWindowId) {
    const win = await browser.windows.getCurrent();
    currentWindowId = win.id;
  }
  const state = await browser.runtime.sendMessage({
    type: "getSidebarState",
    windowId: currentWindowId
  });
  if (seq !== refreshSeq) return;
  if (state) {
    renderRail(state);
  }
}

function setupSidebarContextMenu() {
  if (!browser.menus || !browser.menus.onShown) return;
  const sidebarBaseUrl = browser.runtime.getURL("sidebar.html");

  browser.menus.onShown.addListener(async (info) => {
    if (!info.pageUrl || !info.pageUrl.startsWith(sidebarBaseUrl)) return;

    let spaceItem = null;
    if (typeof browser.menus.getTargetElement === "function" && info.targetElementId !== undefined) {
      const targetEl = browser.menus.getTargetElement(info.targetElementId);
      if (targetEl && typeof targetEl.closest === "function") {
        spaceItem = targetEl.closest("[data-space-id]");
      }
    }

    contextMenuSpaceId = spaceItem ? spaceItem.dataset.spaceId : null;
    const space = contextMenuSpaceId && latestState
      ? latestState.spaces.find((s) => s.id === contextMenuSpaceId)
      : null;

    try {
      if (space) {
        const count = (latestState.counts && latestState.counts[space.id]) || 0;
        await browser.menus.update(MENU_SPACE_NEW_TAB, {
          visible: true,
          title: VSSI18n.t("menuSpaceNewTab", [space.name])
        });
        await browser.menus.update(MENU_SPACE_CLOSE_TABS, {
          visible: count > 0,
          title: VSSI18n.t("menuSpaceCloseTabs", [String(count), space.name])
        });
        await browser.menus.update(MENU_SPACE_SEP, { visible: true });
        await browser.menus.update(MENU_SPACE_CUSTOMIZE, { visible: true });
      } else {
        await browser.menus.update(MENU_SPACE_NEW_TAB, { visible: false });
        await browser.menus.update(MENU_SPACE_CLOSE_TABS, { visible: false });
        await browser.menus.update(MENU_SPACE_SEP, { visible: false });
        await browser.menus.update(MENU_SPACE_CUSTOMIZE, { visible: true });
      }
      await browser.menus.refresh();
    } catch (_) {
      // Ignore if menu closed before refresh completes.
    }
  });

  browser.menus.onClicked.addListener(async (info) => {
    const id = String(info.menuItemId || "");
    if (id === MENU_SPACE_CUSTOMIZE) {
      browser.runtime.openOptionsPage();
      return;
    }
    if (!contextMenuSpaceId || !currentWindowId) return;

    if (id === MENU_SPACE_NEW_TAB) {
      await browser.runtime.sendMessage({
        type: "createTabInSpace",
        windowId: currentWindowId,
        spaceId: contextMenuSpaceId
      });
    } else if (id === MENU_SPACE_CLOSE_TABS) {
      await browser.runtime.sendMessage({
        type: "closeSpaceTabs",
        windowId: currentWindowId,
        spaceId: contextMenuSpaceId
      });
    }
  });
}

async function initSidebar() {
  VSSI18n.applyDocumentI18n();
  document.getElementById("optionsIconSlot").replaceChildren(createGearIcon());

  document.getElementById("openOptionsBtn").addEventListener("click", () => {
    browser.runtime.openOptionsPage();
  });

  document.getElementById("compactHintBtn").addEventListener("click", () => {
    browser.tabs.create({ url: browser.runtime.getURL("options.html#userchrome") });
  });

  browser.runtime.onMessage.addListener((message) => {
    if (message && message.type === "stateChanged") {
      if (!message.windowId || message.windowId === currentWindowId) {
        refreshSidebar();
      }
    }
  });

  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      refreshSidebar();
    });
  }

  setupSidebarContextMenu();
  await refreshSidebar();
}

initSidebar();
