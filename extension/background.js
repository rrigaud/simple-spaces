const SESSION_SPACE_KEY = "spaceId";

const MENU_MOVE_PREFIX = "vss-move-";
const MENU_TAB_SEP = "vss-tab-sep";
const MENU_TAB_ALWAYS_DOMAIN = "vss-tab-always-domain";
const MENU_LINK_PARENT = "vss-link-parent";
const MENU_LINK_PREFIX = "vss-link-";
const MENU_SPACE_NEW_TAB = "vss-space-new-tab";
const MENU_SPACE_CLOSE_TABS = "vss-space-close-tabs";
const MENU_SPACE_SEP = "vss-space-sep";
const MENU_SPACE_CUSTOMIZE = "vss-space-customize";

const runtimeState = {
  initialized: false,
  initPromise: null,
  spaces: [],
  settings: { softThemeMode: "strong", sidebarMode: "labels", badgeMode: "all" },
  domainRules: {},
  activeSpaceByWindow: {},
  lastActiveSpaceId: "perso",
  tabSpaces: {},
  lastActiveTabByWindowSpace: {},
  pendingSpaceForCreatedTab: null,
  replacingTabIds: new Set(),
  manuallyPlacedTabs: new Set(),
  extensionMutedTabs: new Set(),
  tabLastRoutedDomain: new Map(),
  windowLocks: new Map(),
  configLock: Promise.resolve()
};

function withConfigLock(fn) {
  const next = runtimeState.configLock.then(fn, fn);
  runtimeState.configLock = next;
  return next;
}

function withWindowLock(windowId, fn) {
  const prev = runtimeState.windowLocks.get(windowId) || Promise.resolve();
  const next = prev.then(fn, fn);
  runtimeState.windowLocks.set(windowId, next);
  return next;
}

async function ensureInitialized() {
  if (runtimeState.initialized) return;
  if (!runtimeState.initPromise) {
    runtimeState.initPromise = initialize();
  }
  await runtimeState.initPromise;
}

async function initialize() {
  const loaded = await VSSStore.loadState();
  runtimeState.spaces = loaded.spaces;
  runtimeState.settings = loaded.settings;
  runtimeState.domainRules = loaded.domainRules;
  runtimeState.activeSpaceByWindow = loaded.activeSpaceByWindow;
  runtimeState.lastActiveSpaceId = loaded.lastActiveSpaceId;
  runtimeState.tabSpaces = loaded.tabSpaces;
  runtimeState.lastActiveTabByWindowSpace = loaded.lastActiveTabByWindowSpace || {};
  runtimeState.initialized = true;

  await rebuildContextMenus();
  await syncAllWindows();
}

function getValidSpaceId(candidateId) {
  const exists = runtimeState.spaces.some((s) => s.id === candidateId);
  return exists ? candidateId : runtimeState.spaces[0].id;
}

function getSpaceById(spaceId) {
  return runtimeState.spaces.find((s) => s.id === spaceId) || runtimeState.spaces[0];
}

function getWindowSpaceId(windowId) {
  const candidate = runtimeState.activeSpaceByWindow[windowId] || runtimeState.lastActiveSpaceId;
  return getValidSpaceId(candidate);
}

async function persistWindowState() {
  await browser.storage.local.set({
    activeSpaceByWindow: runtimeState.activeSpaceByWindow,
    lastActiveSpaceId: runtimeState.lastActiveSpaceId,
    tabSpaces: runtimeState.tabSpaces,
    lastActiveTabByWindowSpace: runtimeState.lastActiveTabByWindowSpace
  });
}

async function getValidContainerId(spaceId) {
  const space = getSpaceById(spaceId);
  if (!space.containerId || !browser.contextualIdentities) return null;
  try {
    await browser.contextualIdentities.get(space.containerId);
    return space.containerId;
  } catch (_) {
    return null;
  }
}

async function setTabSpace(tabId, spaceId) {
  const validId = getValidSpaceId(spaceId);
  runtimeState.tabSpaces[tabId] = validId;
  try {
    await browser.sessions.setTabValue(tabId, SESSION_SPACE_KEY, validId);
  } catch (_) {
    // Private browsing or closing tab may reject sessions.setTabValue.
  }
  return validId;
}

async function resolveTabSpace(tab, fallbackSpaceId) {
  let spaceId = null;
  try {
    spaceId = await browser.sessions.getTabValue(tab.id, SESSION_SPACE_KEY);
  } catch (_) {
    spaceId = null;
  }
  if (!spaceId) {
    spaceId = runtimeState.tabSpaces[tab.id];
  }
  if (!spaceId || !runtimeState.spaces.some((s) => s.id === spaceId)) {
    spaceId = await setTabSpace(tab.id, fallbackSpaceId);
  } else {
    runtimeState.tabSpaces[tab.id] = spaceId;
  }
  return spaceId;
}

async function hideTabsSafely(tabIds) {
  if (tabIds.length === 0) return;
  try {
    await browser.tabs.hide(tabIds);
  } catch (_) {
    for (const id of tabIds) {
      try {
        await browser.tabs.hide(id);
      } catch (_) {
        // Ignore unhideable tab (e.g., active/mic/camera).
      }
    }
  }
}

async function showTabsSafely(tabIds) {
  if (tabIds.length === 0) return;
  try {
    await browser.tabs.show(tabIds);
  } catch (_) {
    for (const id of tabIds) {
      try {
        await browser.tabs.show(id);
      } catch (_) {
        // Ignore stale tab.
      }
    }
  }
}

function notifySidebarChanged(windowId) {
  browser.runtime.sendMessage({ type: "stateChanged", windowId }).catch(() => {});
}

async function updateWindowAppearance(windowId) {
  const activeSpaceId = getWindowSpaceId(windowId);
  const space = getSpaceById(activeSpaceId);

  await VSSTheme.applyWindowTheme(windowId, space.color, runtimeState.settings.softThemeMode);
  notifySidebarChanged(windowId);
}

async function createTabWithSpace(options, spaceId) {
  const validSpaceId = getValidSpaceId(spaceId);
  const containerId = await getValidContainerId(validSpaceId);
  const createProps = { ...options };

  if (containerId && !createProps.incognito) {
    createProps.cookieStoreId = containerId;
  }

  runtimeState.pendingSpaceForCreatedTab = {
    windowId: createProps.windowId,
    spaceId: validSpaceId
  };
  try {
    const created = await browser.tabs.create(createProps);
    await setTabSpace(created.id, validSpaceId);
    return created;
  } finally {
    runtimeState.pendingSpaceForCreatedTab = null;
  }
}

function isHttpUrl(url) {
  return typeof url === "string" && (url.startsWith("http://") || url.startsWith("https://"));
}

function isBlankOrNewTabUrl(url) {
  return !url || url === "about:newtab" || url === "about:blank";
}

async function reopenTabInContainerIfNeeded(tab, targetSpaceId, keepManualFlag = false, preserveActive = tab.active) {
  if (tab.incognito || tab.pinned) return tab;
  const containerId = await getValidContainerId(targetSpaceId);
  if (!containerId || tab.cookieStoreId === containerId) return tab;

  const canReopen = isBlankOrNewTabUrl(tab.url) || isHttpUrl(tab.url);
  if (!canReopen) return tab;

  runtimeState.replacingTabIds.add(tab.id);
  try {
    const createOpts = {
      windowId: tab.windowId,
      index: tab.index,
      active: Boolean(preserveActive),
      cookieStoreId: containerId
    };
    if (isHttpUrl(tab.url)) {
      createOpts.url = tab.url;
    }

    const replacement = await createTabWithSpace(createOpts, targetSpaceId);
    if (keepManualFlag) {
      runtimeState.manuallyPlacedTabs.add(replacement.id);
    }
    const lastDomain = runtimeState.tabLastRoutedDomain.get(tab.id);
    if (lastDomain) {
      runtimeState.tabLastRoutedDomain.set(replacement.id, lastDomain);
    }
    await browser.tabs.remove(tab.id);
    return replacement;
  } finally {
    runtimeState.replacingTabIds.delete(tab.id);
  }
}

async function syncWindowTabs(windowId) {
  const activeSpaceId = getWindowSpaceId(windowId);
  runtimeState.activeSpaceByWindow[windowId] = activeSpaceId;

  const tabs = await browser.tabs.query({ windowId });
  const toShow = [];
  const toHide = [];

  for (const tab of tabs) {
    if (tab.pinned) {
      if (tab.hidden) toShow.push(tab.id);
      continue;
    }
    const spaceId = await resolveTabSpace(tab, activeSpaceId);
    if (tab.active) {
      runtimeState.lastActiveTabByWindowSpace[`${windowId}:${spaceId}`] = tab.id;
    }
    if (spaceId === activeSpaceId) {
      if (tab.hidden) toShow.push(tab.id);
    } else if (!tab.active && !tab.hidden) {
      toHide.push(tab.id);
    }
  }

  await showTabsSafely(toShow);
  await hideTabsSafely(toHide);
  await persistWindowState();
  await updateWindowAppearance(windowId);
}

async function syncAllWindows() {
  const windows = await browser.windows.getAll({ windowTypes: ["normal"] });
  const validWindowIds = new Set(windows.map((w) => w.id));

  for (const existingWinId of Object.keys(runtimeState.activeSpaceByWindow)) {
    if (!validWindowIds.has(Number(existingWinId))) {
      delete runtimeState.activeSpaceByWindow[existingWinId];
    }
  }

  // Prune stale tab IDs left over from previous Firefox sessions.
  const openTabs = await browser.tabs.query({});
  const openTabIds = new Set(openTabs.map((t) => t.id));
  for (const tabIdStr of Object.keys(runtimeState.tabSpaces)) {
    if (!openTabIds.has(Number(tabIdStr))) {
      delete runtimeState.tabSpaces[tabIdStr];
    }
  }
  for (const [key, tabId] of Object.entries(runtimeState.lastActiveTabByWindowSpace)) {
    if (!openTabIds.has(tabId)) {
      delete runtimeState.lastActiveTabByWindowSpace[key];
    }
  }

  for (const win of windows) {
    await withWindowLock(win.id, () => syncWindowTabs(win.id));
  }
}

async function switchSpaceUnlocked(windowId, validTargetId) {
  const tabs = await browser.tabs.query({ windowId });
  const targetTabs = [];
  const otherTabIds = [];

  for (const tab of tabs) {
    if (tab.pinned) continue;
    const tabSpaceId = await resolveTabSpace(tab, getWindowSpaceId(windowId));
    if (tabSpaceId === validTargetId) {
      targetTabs.push(tab);
    } else {
      otherTabIds.push(tab.id);
    }
  }

  runtimeState.activeSpaceByWindow[windowId] = validTargetId;
  runtimeState.lastActiveSpaceId = validTargetId;

  if (targetTabs.length > 0) {
    await showTabsSafely(targetTabs.map((t) => t.id));
    const rememberedId = runtimeState.lastActiveTabByWindowSpace[`${windowId}:${validTargetId}`];
    let tabToActivate = targetTabs.find((t) => t.id === rememberedId);
    if (!tabToActivate) {
      tabToActivate = targetTabs.reduce((latest, candidate) =>
        (candidate.lastAccessed || 0) >= (latest.lastAccessed || 0) ? candidate : latest
      );
    }
    runtimeState.lastActiveTabByWindowSpace[`${windowId}:${validTargetId}`] = tabToActivate.id;
    await browser.tabs.update(tabToActivate.id, { active: true });
  } else {
    const created = await createTabWithSpace({ windowId, active: true }, validTargetId);
    runtimeState.lastActiveTabByWindowSpace[`${windowId}:${validTargetId}`] = created.id;
  }

  await hideTabsSafely(otherTabIds);
  await persistWindowState();
  await updateWindowAppearance(windowId);
}

async function switchSpace(windowId, targetSpaceId) {
  await ensureInitialized();
  const validTargetId = getValidSpaceId(targetSpaceId);
  return withWindowLock(windowId, () => switchSpaceUnlocked(windowId, validTargetId));
}

async function createTabInSpace(windowId, targetSpaceId) {
  await ensureInitialized();
  const validTargetId = getValidSpaceId(targetSpaceId);

  return withWindowLock(windowId, async () => {
    const existingTabs = await browser.tabs.query({ windowId });
    let hasSpaceTabs = false;
    for (const tab of existingTabs) {
      if (tab.pinned) continue;
      const tabSpaceId = await resolveTabSpace(tab, getWindowSpaceId(windowId));
      if (tabSpaceId === validTargetId) {
        hasSpaceTabs = true;
        break;
      }
    }

    await switchSpaceUnlocked(windowId, validTargetId);
    if (hasSpaceTabs) {
      const created = await createTabWithSpace({ windowId, active: true }, validTargetId);
      runtimeState.lastActiveTabByWindowSpace[`${windowId}:${validTargetId}`] = created.id;
      await persistWindowState();
      await updateWindowAppearance(windowId);
    }
  });
}

async function closeSpaceTabs(windowId, targetSpaceId) {
  await ensureInitialized();
  const validTargetId = getValidSpaceId(targetSpaceId);

  return withWindowLock(windowId, async () => {
    const tabs = await browser.tabs.query({ windowId });
    const spaceTabs = [];

    for (const tab of tabs) {
      if (tab.pinned) continue;
      const tabSpaceId = await resolveTabSpace(tab, getWindowSpaceId(windowId));
      if (tabSpaceId === validTargetId) {
        spaceTabs.push(tab);
      }
    }

    if (spaceTabs.length === 0) return;

    const activeSpaceId = getWindowSpaceId(windowId);
    if (validTargetId === activeSpaceId) {
      // Reset the active space to one fresh tab so the window stays open
      // and doesn't unexpectedly jump to another space or a pinned tab.
      const fresh = await createTabWithSpace({ windowId, active: true }, activeSpaceId);
      runtimeState.lastActiveTabByWindowSpace[`${windowId}:${activeSpaceId}`] = fresh.id;
    }

    const idsToRemove = spaceTabs.map((t) => t.id);
    for (const id of idsToRemove) {
      delete runtimeState.tabSpaces[id];
      runtimeState.manuallyPlacedTabs.delete(id);
      runtimeState.extensionMutedTabs.delete(id);
      runtimeState.tabLastRoutedDomain.delete(id);
    }

    await browser.tabs.remove(idsToRemove);
    await persistWindowState();
    await updateWindowAppearance(windowId);
  });
}

async function toggleSpaceMute(windowId, targetSpaceId) {
  await ensureInitialized();
  const validTargetId = getValidSpaceId(targetSpaceId);

  return withWindowLock(windowId, async () => {
    const tabs = await browser.tabs.query({ windowId });
    const unmutedAudible = [];
    const mutedToRestore = [];

    for (const tab of tabs) {
      if (tab.pinned) continue;
      const tabSpaceId = await resolveTabSpace(tab, getWindowSpaceId(windowId));
      if (tabSpaceId !== validTargetId) continue;

      const isMuted = Boolean(tab.mutedInfo && tab.mutedInfo.muted);
      if (tab.audible && !isMuted) {
        unmutedAudible.push(tab);
      } else if (isMuted && (runtimeState.extensionMutedTabs.has(tab.id) || tab.audible)) {
        mutedToRestore.push(tab);
      }
    }

    if (unmutedAudible.length > 0) {
      for (const tab of unmutedAudible) {
        try {
          await browser.tabs.update(tab.id, { muted: true });
          runtimeState.extensionMutedTabs.add(tab.id);
        } catch (_) {
          // Ignore closed tab.
        }
      }
    } else if (mutedToRestore.length > 0) {
      for (const tab of mutedToRestore) {
        try {
          await browser.tabs.update(tab.id, { muted: false });
          runtimeState.extensionMutedTabs.delete(tab.id);
        } catch (_) {
          // Ignore closed tab.
        }
      }
    }

    notifySidebarChanged(windowId);
  });
}

async function placeTabAfterSpaceTabs(tabId, windowId, spaceId) {
  const windowTabs = await browser.tabs.query({ windowId });
  const currentTab = windowTabs.find((t) => t.id === tabId);
  if (!currentTab || currentTab.pinned) return;

  const fallbackSpaceId = getWindowSpaceId(windowId);
  let lastSpaceIndex = -1;
  for (const candidate of windowTabs) {
    if (candidate.id === tabId || candidate.pinned) continue;
    const candidateSpaceId = await resolveTabSpace(candidate, fallbackSpaceId);
    if (candidateSpaceId === spaceId && candidate.index > lastSpaceIndex) {
      lastSpaceIndex = candidate.index;
    }
  }

  if (lastSpaceIndex < 0) return;
  const targetIndex = currentTab.index < lastSpaceIndex ? lastSpaceIndex : lastSpaceIndex + 1;
  if (currentTab.index === targetIndex) return;

  try {
    await browser.tabs.move(tabId, { index: targetIndex });
  } catch (_) {
    // Ignore if tab cannot be moved.
  }
}

async function moveTabToSpace(tabId, targetSpaceId, options = {}) {
  await ensureInitialized();
  const { manual = true, followIfActive = false } = options;

  let tab;
  try {
    tab = await browser.tabs.get(tabId);
  } catch (_) {
    return;
  }
  if (tab.pinned) return;

  const validTargetId = getValidSpaceId(targetSpaceId);
  await withWindowLock(tab.windowId, async () => {
    const activeSpaceId = getWindowSpaceId(tab.windowId);
    const previousSpaceId = await resolveTabSpace(tab, activeSpaceId);
    const stayingInCurrentSpace = validTargetId !== activeSpaceId && !followIfActive;

    if (manual) {
      runtimeState.manuallyPlacedTabs.add(tab.id);
    }

    // Activate a fallback tab in the active space BEFORE container-reopening the moving tab,
    // so the replacement tab won't trigger tabs.onActivated and pull focus to targetSpaceId.
    let switchedFallback = false;
    if (tab.active && stayingInCurrentSpace) {
      const windowTabs = await browser.tabs.query({ windowId: tab.windowId });
      let replacement = null;
      for (const candidate of windowTabs) {
        if (candidate.id === tab.id || candidate.pinned) continue;
        const candidateSpaceId = await resolveTabSpace(candidate, activeSpaceId);
        if (candidateSpaceId === activeSpaceId) {
          replacement = candidate;
          break;
        }
      }
      if (replacement) {
        await showTabsSafely([replacement.id]);
        await browser.tabs.update(replacement.id, { active: true });
      } else {
        await createTabWithSpace({ windowId: tab.windowId, active: true }, activeSpaceId);
      }
      switchedFallback = true;
    }

    const preserveActive = tab.active && (followIfActive || validTargetId === activeSpaceId);
    const updatedTab = await reopenTabInContainerIfNeeded(tab, validTargetId, manual, preserveActive);
    await setTabSpace(updatedTab.id, validTargetId);

    if (previousSpaceId !== validTargetId) {
      await placeTabAfterSpaceTabs(updatedTab.id, updatedTab.windowId, validTargetId);
    }

    if (followIfActive && tab.active && validTargetId !== activeSpaceId) {
      runtimeState.activeSpaceByWindow[updatedTab.windowId] = validTargetId;
      runtimeState.lastActiveSpaceId = validTargetId;
      await syncWindowTabs(updatedTab.windowId);
      return;
    }

    if (validTargetId === activeSpaceId) {
      await showTabsSafely([updatedTab.id]);
    } else {
      if (updatedTab.active && !switchedFallback) {
        const windowTabs = await browser.tabs.query({ windowId: updatedTab.windowId });
        const replacement = windowTabs.find(
          (t) => t.id !== updatedTab.id && !t.pinned && runtimeState.tabSpaces[t.id] === activeSpaceId
        );
        if (replacement) {
          await showTabsSafely([replacement.id]);
          await browser.tabs.update(replacement.id, { active: true });
        } else {
          await createTabWithSpace({ windowId: updatedTab.windowId, active: true }, activeSpaceId);
        }
      }
      await hideTabsSafely([updatedTab.id]);
    }

    await persistWindowState();
    await updateWindowAppearance(updatedTab.windowId);
  });
}

async function openLinkInSpace(linkUrl, windowId, targetSpaceId) {
  await ensureInitialized();
  if (!linkUrl) return;
  const validTargetId = getValidSpaceId(targetSpaceId);

  await withWindowLock(windowId, async () => {
    const activeSpaceId = getWindowSpaceId(windowId);
    const created = await createTabWithSpace(
      { windowId, url: linkUrl, active: false },
      validTargetId
    );
    if (validTargetId !== activeSpaceId) {
      await hideTabsSafely([created.id]);
    }
    await persistWindowState();
    await updateWindowAppearance(windowId);
  });
}

async function handleDropUrlOnSpace(windowId, targetSpaceId, droppedUrl) {
  await ensureInitialized();
  if (!droppedUrl) return;
  const activeSpaceId = getWindowSpaceId(windowId);
  const tabs = await browser.tabs.query({ windowId });

  const candidates = tabs.filter(
    (t) =>
      !t.pinned &&
      (runtimeState.tabSpaces[t.id] || activeSpaceId) === activeSpaceId &&
      t.url === droppedUrl
  );
  const matchingTab = candidates.find((t) => t.active) || candidates[0];

  if (matchingTab) {
    if (targetSpaceId !== activeSpaceId) {
      await moveTabToSpace(matchingTab.id, targetSpaceId, {
        manual: true,
        followIfActive: false
      });
    }
    return;
  }

  if (isHttpUrl(droppedUrl)) {
    await openLinkInSpace(droppedUrl, windowId, targetSpaceId);
  }
}

async function setDomainRule(domain, spaceId) {
  await ensureInitialized();
  const normalized = VSSDomains.extractDomain(domain);
  if (!normalized) return;

  if (spaceId) {
    runtimeState.domainRules[normalized] = getValidSpaceId(spaceId);
  } else {
    delete runtimeState.domainRules[normalized];
  }
  runtimeState.tabLastRoutedDomain.clear();
  runtimeState.domainRules = await VSSStore.saveDomainRules(runtimeState.domainRules, runtimeState.spaces);
}

async function rebuildContextMenus() {
  try {
    await browser.menus.removeAll();

    for (const space of runtimeState.spaces) {
      browser.menus.create({
        id: `${MENU_MOVE_PREFIX}${space.id}`,
        type: "radio",
        title: space.name,
        contexts: ["tab"]
      });
    }

    browser.menus.create({
      id: MENU_TAB_SEP,
      type: "separator",
      contexts: ["tab"]
    });

    browser.menus.create({
      id: MENU_TAB_ALWAYS_DOMAIN,
      type: "checkbox",
      title: VSSI18n.t("menuAlwaysOpenDomainInSpace", ["...", "..."]),
      contexts: ["tab"]
    });

    browser.menus.create({
      id: MENU_LINK_PARENT,
      title: VSSI18n.t("menuOpenLinkInSpace"),
      contexts: ["link"]
    });
    for (const space of runtimeState.spaces) {
      browser.menus.create({
        id: `${MENU_LINK_PREFIX}${space.id}`,
        parentId: MENU_LINK_PARENT,
        title: space.name,
        contexts: ["link"]
      });
    }

    const sidebarPatterns = [browser.runtime.getURL("sidebar.html*")];
    browser.menus.create({
      id: MENU_SPACE_NEW_TAB,
      title: VSSI18n.t("menuSpaceNewTab", ["..."]),
      contexts: ["all"],
      documentUrlPatterns: sidebarPatterns
    });
    browser.menus.create({
      id: MENU_SPACE_CLOSE_TABS,
      title: VSSI18n.t("menuSpaceCloseTabs", ["0", "..."]),
      contexts: ["all"],
      documentUrlPatterns: sidebarPatterns
    });
    browser.menus.create({
      id: MENU_SPACE_SEP,
      type: "separator",
      contexts: ["all"],
      documentUrlPatterns: sidebarPatterns
    });
    browser.menus.create({
      id: MENU_SPACE_CUSTOMIZE,
      title: VSSI18n.t("menuSpaceCustomize"),
      contexts: ["all"],
      documentUrlPatterns: sidebarPatterns
    });
  } catch (err) {
    console.warn("Context menu setup skipped:", err);
  }
}

async function buildSidebarState(windowId) {
  await ensureInitialized();
  const activeSpaceId = getWindowSpaceId(windowId);
  const tabs = await browser.tabs.query({ windowId });

  const counts = Object.fromEntries(runtimeState.spaces.map((s) => [s.id, 0]));
  const hasPlaying = Object.fromEntries(runtimeState.spaces.map((s) => [s.id, false]));
  const hasMuted = Object.fromEntries(runtimeState.spaces.map((s) => [s.id, false]));
  let activeTab = null;

  for (const tab of tabs) {
    if (tab.active) activeTab = tab;
    if (tab.pinned) continue;
    const spaceId = await resolveTabSpace(tab, activeSpaceId);
    if (Object.prototype.hasOwnProperty.call(counts, spaceId)) {
      counts[spaceId] += 1;
      const isMuted = Boolean(tab.mutedInfo && tab.mutedInfo.muted);
      if (tab.audible && !isMuted) {
        hasPlaying[spaceId] = true;
      } else if (isMuted && (runtimeState.extensionMutedTabs.has(tab.id) || tab.audible)) {
        hasMuted[spaceId] = true;
      }
    }
  }

  const audio = Object.fromEntries(
    runtimeState.spaces.map((s) => [
      s.id,
      hasPlaying[s.id] ? "playing" : (hasMuted[s.id] ? "muted" : null)
    ])
  );

  const activeDomain = activeTab ? VSSDomains.extractMainDomain(activeTab.url) : null;
  const activeDomainRule = activeDomain
    ? VSSDomains.findMatchingRule(activeTab.url, runtimeState.domainRules)
    : null;

  return {
    windowId,
    spaces: runtimeState.spaces,
    settings: runtimeState.settings,
    activeSpaceId,
    counts,
    audio,
    activeTab: activeTab
      ? {
          id: activeTab.id,
          pinned: Boolean(activeTab.pinned),
          spaceId: activeTab.pinned ? null : runtimeState.tabSpaces[activeTab.id] || activeSpaceId,
          domain: activeDomain,
          ruleSpaceId: activeDomainRule ? activeDomainRule.spaceId : null,
          ruleDomain: activeDomainRule ? activeDomainRule.domain : null
        }
      : null
  };
}

async function reorderSpaces(orderedIds) {
  await ensureInitialized();
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) return;

  return withConfigLock(async () => {
    const byId = new Map(runtimeState.spaces.map((s) => [s.id, s]));
    const reordered = [];
    const seen = new Set();

    for (const id of orderedIds) {
      if (typeof id === "string" && byId.has(id) && !seen.has(id)) {
        reordered.push(byId.get(id));
        seen.add(id);
      }
    }
    for (const space of runtimeState.spaces) {
      if (!seen.has(space.id)) {
        reordered.push(space);
      }
    }

    runtimeState.spaces = await VSSStore.saveSpaces(reordered);
    await rebuildContextMenus();
    await syncAllWindows();
  });
}

async function handleConfigUpdated(payload) {
  await ensureInitialized();
  return withConfigLock(async () => {
    if (payload.spaces) {
      runtimeState.spaces = VSSStore.sanitizeSpaces(payload.spaces);
    }
    if (payload.settings) {
      runtimeState.settings = VSSStore.sanitizeSettings(payload.settings);
    }
    const validIds = new Set(runtimeState.spaces.map((s) => s.id));
    if (payload.domainRules) {
      runtimeState.domainRules = VSSStore.sanitizeDomainRules(payload.domainRules, validIds);
    } else {
      runtimeState.domainRules = VSSStore.sanitizeDomainRules(runtimeState.domainRules, validIds);
      await VSSStore.saveDomainRules(runtimeState.domainRules, runtimeState.spaces);
    }

    const fallbackId = runtimeState.spaces[0].id;
    for (const [tabIdStr, spaceId] of Object.entries(runtimeState.tabSpaces)) {
      if (!validIds.has(spaceId)) {
        const tabId = Number(tabIdStr);
        runtimeState.tabSpaces[tabId] = fallbackId;
        try {
          await browser.sessions.setTabValue(tabId, SESSION_SPACE_KEY, fallbackId);
        } catch (_) {
          // Ignore closed tabs.
        }
      }
    }

    for (const [winId, spaceId] of Object.entries(runtimeState.activeSpaceByWindow)) {
      if (!validIds.has(spaceId)) {
        runtimeState.activeSpaceByWindow[winId] = fallbackId;
      }
    }
    if (!validIds.has(runtimeState.lastActiveSpaceId)) {
      runtimeState.lastActiveSpaceId = fallbackId;
    }

    await persistWindowState();
    await rebuildContextMenus();
    await syncAllWindows();
  });
}

browser.runtime.onInstalled.addListener(async (details) => {
  await ensureInitialized();
  if (details && details.reason === "install" && !details.temporary) {
    const stored = await browser.storage.local.get("welcomeShown");
    if (!stored.welcomeShown) {
      await browser.storage.local.set({ welcomeShown: true });
      await browser.runtime.openOptionsPage();
    }
  }
});

browser.runtime.onStartup.addListener(() => {
  ensureInitialized();
});

if (typeof window !== "undefined" && window.matchMedia) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", async () => {
    await ensureInitialized();
    await syncAllWindows();
  });
}

browser.windows.onCreated.addListener(async (win) => {
  await ensureInitialized();
  if (win.type === "normal") {
    await withWindowLock(win.id, () => syncWindowTabs(win.id));
  }
});

browser.windows.onRemoved.addListener(async (windowId) => {
  await ensureInitialized();
  delete runtimeState.activeSpaceByWindow[windowId];
  const prefix = `${windowId}:`;
  for (const key of Object.keys(runtimeState.lastActiveTabByWindowSpace)) {
    if (key.startsWith(prefix)) {
      delete runtimeState.lastActiveTabByWindowSpace[key];
    }
  }
  runtimeState.windowLocks.delete(windowId);
  await persistWindowState();
});

browser.tabs.onCreated.addListener(async (tab) => {
  await ensureInitialized();
  if (tab.pinned || runtimeState.replacingTabIds.has(tab.id)) return;

  await withWindowLock(tab.windowId, async () => {
    const pending = runtimeState.pendingSpaceForCreatedTab;
    let targetSpaceId;
    const isFromPending = Boolean(pending && pending.windowId === tab.windowId);

    if (isFromPending) {
      targetSpaceId = pending.spaceId;
    } else {
      const windowSpaceId = getWindowSpaceId(tab.windowId);
      targetSpaceId = await resolveTabSpace(tab, windowSpaceId);
    }

    await setTabSpace(tab.id, targetSpaceId);

    if (!isFromPending && !tab.incognito && tab.cookieStoreId === "firefox-default" && isBlankOrNewTabUrl(tab.url)) {
      await reopenTabInContainerIfNeeded(tab, targetSpaceId, false);
    }

    await persistWindowState();
    await updateWindowAppearance(tab.windowId);
  });
});

browser.tabs.onActivated.addListener(async ({ tabId, windowId }) => {
  await ensureInitialized();
  if (runtimeState.replacingTabIds.has(tabId)) return;

  let tab;
  try {
    tab = await browser.tabs.get(tabId);
  } catch (_) {
    return;
  }
  if (tab.pinned) return;

  const activeSpaceId = getWindowSpaceId(windowId);
  const tabSpaceId = await resolveTabSpace(tab, activeSpaceId);
  runtimeState.lastActiveTabByWindowSpace[`${windowId}:${tabSpaceId}`] = tabId;

  if (tabSpaceId !== activeSpaceId) {
    await switchSpace(windowId, tabSpaceId);
  } else {
    await persistWindowState();
  }
});

browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  await ensureInitialized();
  if (runtimeState.replacingTabIds.has(tabId)) return;

  if (typeof changeInfo.pinned === "boolean") {
    await withWindowLock(tab.windowId, async () => {
      if (changeInfo.pinned) {
        await showTabsSafely([tabId]);
        delete runtimeState.tabSpaces[tabId];
        runtimeState.extensionMutedTabs.delete(tabId);
      } else {
        const activeSpaceId = getWindowSpaceId(tab.windowId);
        await setTabSpace(tabId, activeSpaceId);
        await placeTabAfterSpaceTabs(tabId, tab.windowId, activeSpaceId);
      }
      await persistWindowState();
      await updateWindowAppearance(tab.windowId);
    });
    return;
  }

  if (changeInfo.mutedInfo && !changeInfo.mutedInfo.muted) {
    runtimeState.extensionMutedTabs.delete(tabId);
  }
  if (typeof changeInfo.audible === "boolean" || changeInfo.mutedInfo) {
    notifySidebarChanged(tab.windowId);
  }

  if (changeInfo.url && !tab.pinned && !tab.incognito) {
    const match = VSSDomains.findMatchingRule(changeInfo.url, runtimeState.domainRules);
    if (!match) {
      runtimeState.tabLastRoutedDomain.delete(tabId);
      return;
    }
    if (runtimeState.tabLastRoutedDomain.get(tabId) === match.domain) return;

    runtimeState.tabLastRoutedDomain.set(tabId, match.domain);
    if (runtimeState.manuallyPlacedTabs.has(tabId)) return;

    const activeSpaceId = getWindowSpaceId(tab.windowId);
    const currentSpaceId = await resolveTabSpace(tab, activeSpaceId);
    const targetContainerId = await getValidContainerId(match.spaceId);
    const needsContainerSwap = Boolean(targetContainerId && tab.cookieStoreId !== targetContainerId);

    if (currentSpaceId !== match.spaceId || needsContainerSwap) {
      await moveTabToSpace(tabId, match.spaceId, {
        manual: false,
        followIfActive: true
      });
    }
  }
});

browser.tabs.onRemoved.addListener(async (tabId, removeInfo) => {
  await ensureInitialized();
  delete runtimeState.tabSpaces[tabId];
  runtimeState.manuallyPlacedTabs.delete(tabId);
  runtimeState.extensionMutedTabs.delete(tabId);
  runtimeState.tabLastRoutedDomain.delete(tabId);
  for (const [key, activeId] of Object.entries(runtimeState.lastActiveTabByWindowSpace)) {
    if (activeId === tabId) {
      delete runtimeState.lastActiveTabByWindowSpace[key];
    }
  }
  if (!removeInfo.isWindowClosing) {
    await persistWindowState();
    await updateWindowAppearance(removeInfo.windowId);
  }
});

browser.tabs.onAttached.addListener(async (tabId, attachInfo) => {
  await ensureInitialized();
  await withWindowLock(attachInfo.newWindowId, () => syncWindowTabs(attachInfo.newWindowId));
});

browser.menus.onShown.addListener(async (info, tab) => {
  if (!info.contexts || !info.contexts.includes("tab") || !tab) return;
  await ensureInitialized();

  try {
    if (tab.pinned) {
      for (const space of runtimeState.spaces) {
        await browser.menus.update(`${MENU_MOVE_PREFIX}${space.id}`, { visible: false });
      }
      await browser.menus.update(MENU_TAB_SEP, { visible: false });
      await browser.menus.update(MENU_TAB_ALWAYS_DOMAIN, { visible: false });
      await browser.menus.refresh();
      return;
    }

    const tabSpaceId = await resolveTabSpace(tab, getWindowSpaceId(tab.windowId));
    const tabSpace = getSpaceById(tabSpaceId);

    for (const space of runtimeState.spaces) {
      await browser.menus.update(`${MENU_MOVE_PREFIX}${space.id}`, {
        visible: true,
        checked: space.id === tabSpaceId
      });
    }

    const domain = VSSDomains.extractMainDomain(tab.url);
    if (!domain) {
      await browser.menus.update(MENU_TAB_SEP, { visible: false });
      await browser.menus.update(MENU_TAB_ALWAYS_DOMAIN, { visible: false });
    } else {
      const rule = VSSDomains.findMatchingRule(tab.url, runtimeState.domainRules);
      const isBoundToTabSpace = Boolean(rule && rule.spaceId === tabSpaceId);
      const displayDomain = isBoundToTabSpace ? rule.domain : domain;

      await browser.menus.update(MENU_TAB_SEP, { visible: true });
      await browser.menus.update(MENU_TAB_ALWAYS_DOMAIN, {
        visible: true,
        checked: isBoundToTabSpace,
        title: VSSI18n.t("menuAlwaysOpenDomainInSpace", [displayDomain, tabSpace.name])
      });
    }

    await browser.menus.refresh();
  } catch (_) {
    // Ignore if menu closed before refresh completes.
  }
});

browser.menus.onClicked.addListener(async (info, tab) => {
  await ensureInitialized();
  const id = String(info.menuItemId || "");

  if (id.startsWith(MENU_MOVE_PREFIX) && tab) {
    const targetSpaceId = id.slice(MENU_MOVE_PREFIX.length);
    await moveTabToSpace(tab.id, targetSpaceId, { manual: true, followIfActive: true });
    return;
  }

  if (id === MENU_TAB_ALWAYS_DOMAIN && tab && !tab.pinned) {
    const tabSpaceId = await resolveTabSpace(tab, getWindowSpaceId(tab.windowId));
    const domain = VSSDomains.extractMainDomain(tab.url);
    const rule = VSSDomains.findMatchingRule(tab.url, runtimeState.domainRules);

    if (rule && rule.spaceId === tabSpaceId) {
      await setDomainRule(rule.domain, null);
    } else if (domain) {
      runtimeState.manuallyPlacedTabs.delete(tab.id);
      await setDomainRule(domain, tabSpaceId);
    }
    return;
  }

  if (id.startsWith(MENU_LINK_PREFIX) && info.linkUrl) {
    const targetSpaceId = id.slice(MENU_LINK_PREFIX.length);
    const winId = tab ? tab.windowId : (await browser.windows.getLastFocused({ windowTypes: ["normal"] })).id;
    if (winId) {
      await openLinkInSpace(info.linkUrl, winId, targetSpaceId);
    }
  }
});

browser.commands.onCommand.addListener(async (command) => {
  await ensureInitialized();
  const win = await browser.windows.getLastFocused({ windowTypes: ["normal"] });
  if (!win || !win.id) return;

  if (command.startsWith("switch-space-")) {
    const index = Number(command.replace("switch-space-", "")) - 1;
    const space = runtimeState.spaces[index];
    if (space) {
      await switchSpace(win.id, space.id);
    }
    return;
  }

  if (command === "next-space" || command === "prev-space") {
    const currentId = getWindowSpaceId(win.id);
    const currentIndex = runtimeState.spaces.findIndex((s) => s.id === currentId);
    const delta = command === "next-space" ? 1 : -1;
    const nextIndex = (currentIndex + delta + runtimeState.spaces.length) % runtimeState.spaces.length;
    await switchSpace(win.id, runtimeState.spaces[nextIndex].id);
  }
});

browser.runtime.onMessage.addListener((message) => {
  if (!message || typeof message.type !== "string") return undefined;

  switch (message.type) {
    case "getSidebarState":
      return buildSidebarState(message.windowId);
    case "switchSpace":
      return switchSpace(message.windowId, message.spaceId);
    case "createTabInSpace":
      return createTabInSpace(message.windowId, message.spaceId);
    case "closeSpaceTabs":
      return closeSpaceTabs(message.windowId, message.spaceId);
    case "toggleSpaceMute":
      return toggleSpaceMute(message.windowId, message.spaceId);
    case "moveTabToSpace":
      return moveTabToSpace(message.tabId, message.spaceId, {
        manual: true,
        followIfActive: Boolean(message.followIfActive)
      });
    case "dropUrlOnSpace":
      return handleDropUrlOnSpace(message.windowId, message.spaceId, message.url);
    case "reorderSpaces":
      return reorderSpaces(message.orderedIds);
    case "setDomainRule":
      return (async () => {
        await setDomainRule(message.domain, message.spaceId);
        if (message.tabId && message.spaceId) {
          runtimeState.manuallyPlacedTabs.delete(message.tabId);
          await moveTabToSpace(message.tabId, message.spaceId, {
            manual: false,
            followIfActive: true
          });
        }
      })();
    case "spacesUpdated":
    case "settingsUpdated":
    case "configUpdated":
      return handleConfigUpdated(message);
    default:
      return undefined;
  }
});

ensureInitialized();
