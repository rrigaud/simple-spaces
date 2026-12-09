let spaces = [];
let settings = { softThemeMode: "strong", sidebarMode: "labels", badgeMode: "all" };
let domainRules = {};
let containers = [];
let selectedSpaceId = null;
let draggedSpaceId = null;
let resetConfirmTimer = null;
let saveTimer = null;
let persistQueue = Promise.resolve();
let persistVersion = 0;
let isSelfPersisting = false;
let selfPersistToken = 0;

function getSelectedSpace() {
  return spaces.find((s) => s.id === selectedSpaceId) || spaces[0];
}

function setStatus(text) {
  document.getElementById("saveStatus").textContent = text;
}

async function refreshContainers() {
  if (!browser.contextualIdentities) {
    containers = [];
    return;
  }
  try {
    containers = await browser.contextualIdentities.query({});
  } catch (_) {
    containers = [];
  }
}

function persistAll() {
  const myVersion = ++persistVersion;
  persistQueue = persistQueue.then(async () => {
    if (myVersion !== persistVersion) {
      return;
    }
    setStatus(VSSI18n.t("statusSaving"));
    const sanitizedSpaces = VSSStore.sanitizeSpaces(spaces);
    const sanitizedSettings = VSSStore.sanitizeSettings(settings);
    const validIds = new Set(sanitizedSpaces.map((s) => s.id));
    const sanitizedRules = VSSStore.sanitizeDomainRules(domainRules, validIds);

    await VSSStore.saveSpaces(sanitizedSpaces);
    await VSSStore.saveSettings(sanitizedSettings);
    await VSSStore.saveDomainRules(sanitizedRules, sanitizedSpaces);

    const token = ++selfPersistToken;
    isSelfPersisting = true;
    try {
      await browser.runtime.sendMessage({
        type: "configUpdated",
        spaces: sanitizedSpaces,
        settings: sanitizedSettings,
        domainRules: sanitizedRules
      });
    } finally {
      setTimeout(() => {
        if (selfPersistToken === token) {
          isSelfPersisting = false;
        }
      }, 250);
    }

    if (myVersion === persistVersion) {
      setStatus(VSSI18n.t("statusSaved"));
    }
  }).catch((err) => {
    console.warn("Simple Spaces persist failed:", err);
  });
  return persistQueue;
}

function schedulePersist() {
  setStatus(VSSI18n.t("statusEditing"));
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    persistAll();
  }, 180);
}

function renderSpacesList() {
  const listEl = document.getElementById("spacesList");
  listEl.replaceChildren();
  const active = getSelectedSpace();

  spaces.forEach((space, index) => {
    const item = document.createElement("div");
    item.className = "space-item";
    item.draggable = spaces.length > 1;
    item.dataset.spaceId = space.id;
    if (space.id === active.id) {
      item.style.borderColor = space.color;
      item.style.background = VSSIcons.hexToRgba(space.color, 0.14);
    }

    item.addEventListener("dragstart", (event) => {
      draggedSpaceId = space.id;
      item.classList.add("is-dragging");
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", space.id);
      }
    });

    item.addEventListener("dragover", (event) => {
      if (!draggedSpaceId || draggedSpaceId === space.id) {
        item.classList.remove("is-drop-before", "is-drop-after");
        return;
      }
      event.preventDefault();
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "move";
      }
      const rect = item.getBoundingClientRect();
      const dropBefore = event.clientY < rect.top + rect.height / 2;
      item.classList.toggle("is-drop-before", dropBefore);
      item.classList.toggle("is-drop-after", !dropBefore);
    });

    item.addEventListener("dragleave", (event) => {
      if (!item.contains(event.relatedTarget)) {
        item.classList.remove("is-drop-before", "is-drop-after");
      }
    });

    item.addEventListener("drop", async (event) => {
      event.preventDefault();
      const dropBefore = item.classList.contains("is-drop-before");
      item.classList.remove("is-drop-before", "is-drop-after");
      if (!draggedSpaceId || draggedSpaceId === space.id) return;

      const fromIndex = spaces.findIndex((s) => s.id === draggedSpaceId);
      const toIndex = spaces.findIndex((s) => s.id === space.id);
      draggedSpaceId = null;
      if (fromIndex < 0 || toIndex < 0) return;

      let insertIndex = dropBefore ? toIndex : toIndex + 1;
      if (fromIndex < insertIndex) insertIndex -= 1;
      if (fromIndex === insertIndex) return;

      const [moved] = spaces.splice(fromIndex, 1);
      spaces.splice(insertIndex, 0, moved);
      render();
      await persistAll();
    });

    item.addEventListener("dragend", () => {
      draggedSpaceId = null;
      for (const node of listEl.querySelectorAll(".space-item")) {
        node.classList.remove("is-dragging", "is-drop-before", "is-drop-after");
      }
    });

    if (spaces.length > 1) {
      const grip = document.createElement("span");
      grip.className = "space-grip";
      grip.textContent = "⋮⋮";
      grip.setAttribute("aria-hidden", "true");
      item.appendChild(grip);
    }

    const selectBtn = document.createElement("div");
    selectBtn.setAttribute("role", "button");
    selectBtn.tabIndex = 0;
    selectBtn.className = "space-select-btn";
    selectBtn.appendChild(VSSIcons.createSvgElement(space.icon, 16, space.color));
    const label = document.createElement("span");
    label.textContent = space.name;
    selectBtn.appendChild(label);
    selectBtn.addEventListener("click", () => {
      selectedSpaceId = space.id;
      render();
    });
    selectBtn.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectedSpaceId = space.id;
        render();
      }
    });

    const reorder = document.createElement("div");
    reorder.className = "reorder-btns";

    const upBtn = document.createElement("button");
    upBtn.type = "button";
    upBtn.className = "mini-btn";
    upBtn.textContent = "↑";
    upBtn.disabled = index === 0;
    upBtn.addEventListener("click", async () => {
      [spaces[index - 1], spaces[index]] = [spaces[index], spaces[index - 1]];
      render();
      await persistAll();
    });

    const downBtn = document.createElement("button");
    downBtn.type = "button";
    downBtn.className = "mini-btn";
    downBtn.textContent = "↓";
    downBtn.disabled = index === spaces.length - 1;
    downBtn.addEventListener("click", async () => {
      [spaces[index], spaces[index + 1]] = [spaces[index + 1], spaces[index]];
      render();
      await persistAll();
    });

    reorder.appendChild(upBtn);
    reorder.appendChild(downBtn);
    item.appendChild(selectBtn);
    item.appendChild(reorder);
    listEl.appendChild(item);
  });
}

function renderColors(space) {
  const row = document.getElementById("colorRow");
  row.replaceChildren();
  const dotElements = [];

  for (const preset of VSSStore.getColorPresets()) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "color-dot";
    dot.title = preset.label;
    dot.style.background = preset.value;
    dot.dataset.color = preset.value;
    if (space.color === preset.value) {
      dot.style.borderColor = "var(--text)";
    }
    dot.addEventListener("click", async () => {
      const current = getSelectedSpace();
      current.color = preset.value;
      render();
      await persistAll();
    });
    dotElements.push(dot);
    row.appendChild(dot);
  }

  const picker = document.createElement("input");
  picker.type = "color";
  picker.className = "color-picker";
  picker.title = VSSI18n.t("optionsCustomColorTitle");
  picker.value = space.color;

  const applyPickerColor = (immediate) => {
    const current = getSelectedSpace();
    current.color = VSSStore.normalizeHexColor(picker.value);
    for (const dot of dotElements) {
      dot.style.borderColor = dot.dataset.color === current.color ? "var(--text)" : "transparent";
    }
    renderSpacesList();
    renderIcons(current);
    if (immediate) {
      clearTimeout(saveTimer);
      persistAll();
    } else {
      schedulePersist();
    }
  };

  picker.addEventListener("input", () => applyPickerColor(false));
  picker.addEventListener("change", () => applyPickerColor(true));
  row.appendChild(picker);
}

function renderIcons(space) {
  const grid = document.getElementById("iconGrid");
  grid.replaceChildren();

  for (const icon of VSSIcons.LUCIDE_ICONS) {
    const selected = space.icon === icon.id;
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "icon-tile";
    tile.title = icon.id;
    if (selected) {
      tile.style.borderColor = space.color;
      tile.style.background = VSSIcons.hexToRgba(space.color, 0.16);
    }

    tile.appendChild(VSSIcons.createSvgElement(icon.id, 18, selected ? space.color : "currentColor"));
    const caption = document.createElement("span");
    caption.textContent = VSSIcons.getIconLabel(icon);
    tile.appendChild(caption);

    tile.addEventListener("click", async () => {
      const current = getSelectedSpace();
      current.icon = icon.id;
      render();
      await persistAll();
    });
    grid.appendChild(tile);
  }
}

function renderContainerSection(space) {
  const select = document.getElementById("containerSelect");
  const createBtn = document.getElementById("createContainerBtn");
  const hint = document.getElementById("containerHint");

  select.replaceChildren();

  const noneOpt = document.createElement("option");
  noneOpt.value = "";
  noneOpt.textContent = VSSI18n.t("optionsContainerNone");
  select.appendChild(noneOpt);

  for (const c of containers) {
    const opt = document.createElement("option");
    opt.value = c.cookieStoreId;
    opt.textContent = VSSI18n.t("optionsContainerOption", [c.name]);
    select.appendChild(opt);
  }

  const stillExists = space.containerId && containers.some((c) => c.cookieStoreId === space.containerId);
  if (space.containerId && !stillExists) {
    space.containerId = null;
  }
  select.value = space.containerId || "";

  select.onchange = async () => {
    const current = getSelectedSpace();
    current.containerId = select.value || null;
    renderContainerSection(current);
    await persistAll();
  };

  if (!browser.contextualIdentities) {
    createBtn.classList.add("hidden");
    hint.classList.remove("hidden");
    hint.textContent = VSSI18n.t("optionsContainerUnavailable");
    return;
  }

  createBtn.classList.remove("hidden");
  createBtn.textContent = VSSI18n.t("optionsCreateContainerBtn", [space.name]);
  createBtn.onclick = async () => {
    const current = getSelectedSpace();
    const created = await browser.contextualIdentities.create({
      name: current.name,
      color: VSSStore.mapHexToContainerColor(current.color),
      icon: "circle"
    });
    await refreshContainers();
    current.containerId = created.cookieStoreId;
    renderContainerSection(current);
    await persistAll();
  };

  if (space.containerId) {
    hint.classList.remove("hidden");
    hint.textContent = VSSI18n.t("optionsContainerActiveNote");
  } else {
    hint.classList.add("hidden");
  }
}

function renderDomainsSection(space) {
  const listEl = document.getElementById("spaceDomainsList");
  listEl.replaceChildren();

  const domains = VSSDomains.getDomainsForSpace(domainRules, space.id);
  if (domains.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-domains";
    empty.textContent = VSSI18n.t("optionsEmptyDomains");
    listEl.appendChild(empty);
    return;
  }

  for (const domain of domains) {
    const row = document.createElement("div");
    row.className = "domain-item";

    const name = document.createElement("span");
    name.className = "domain-name";
    name.textContent = domain;

    const actions = document.createElement("div");
    actions.className = "domain-actions";

    if (spaces.length > 1) {
      const moveSelect = document.createElement("select");
      moveSelect.className = "domain-reassign";
      moveSelect.title = VSSI18n.t("optionsReassignDomainTitle");
      for (const s of spaces) {
        const opt = document.createElement("option");
        opt.value = s.id;
        opt.textContent = s.name;
        opt.selected = s.id === space.id;
        moveSelect.appendChild(opt);
      }
      moveSelect.addEventListener("change", async () => {
        domainRules[domain] = moveSelect.value;
        renderDomainsSection(getSelectedSpace());
        await persistAll();
      });
      actions.appendChild(moveSelect);
    }

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "mini-btn";
    removeBtn.title = VSSI18n.t("optionsRemoveDomainTitle", [domain]);
    removeBtn.textContent = "✕";
    removeBtn.addEventListener("click", async () => {
      delete domainRules[domain];
      renderDomainsSection(getSelectedSpace());
      await persistAll();
    });
    actions.appendChild(removeBtn);

    row.appendChild(name);
    row.appendChild(actions);
    listEl.appendChild(row);
  }
}

function render() {
  const space = getSelectedSpace();
  selectedSpaceId = space.id;

  renderSpacesList();
  renderColors(space);
  renderIcons(space);
  renderContainerSection(space);
  renderDomainsSection(space);

  const nameInput = document.getElementById("spaceNameInput");
  if (document.activeElement !== nameInput) {
    nameInput.value = space.name;
  }

  document.getElementById("deleteSpaceBtn").disabled = spaces.length <= 1;
}

function buildUserChromeSnippet() {
  const rawId = (browser.runtime && browser.runtime.id) ? browser.runtime.id : "simple-spaces@rrigaud.github.io";
  const sidebarCmd = `${rawId.replace(/[^a-zA-Z0-9_-]/g, "_")}-sidebar-action`;
  return [
    "/* Simple Spaces — 44px thin left sidebar */",
    `#sidebar-box[sidebarcommand="${sidebarCmd}"] {`,
    "  order: -2 !important;",
    "  min-width: 44px !important;",
    "  max-width: 44px !important;",
    "  width: 44px !important;",
    "  margin: 0 !important;",
    "  padding: 0 !important;",
    "  border-radius: 0 !important;",
    "  background: transparent !important;",
    "  border: none !important;",
    "  border-inline-end: 1px solid rgba(128, 128, 128, 0.16) !important;",
    "  box-shadow: none !important;",
    "}",
    "",
    `#sidebar-box[sidebarcommand="${sidebarCmd}"] #sidebar-header,`,
    `#sidebar-box[sidebarcommand="${sidebarCmd}"] #sidebar-panel-header,`,
    `#sidebar-box[sidebarcommand="${sidebarCmd}"] sidebar-panel-header,`,
    `#sidebar-box[sidebarcommand="${sidebarCmd}"] .sidebar-panel-header {`,
    "  display: none !important;",
    "}",
    "",
    `#sidebar-box[sidebarcommand="${sidebarCmd}"] #sidebar {`,
    "  border-radius: 0 !important;",
    "  box-shadow: none !important;",
    "  border: none !important;",
    "  margin: 0 !important;",
    "}",
    "",
    `#sidebar-box[sidebarcommand="${sidebarCmd}"]:not([hidden]) + #sidebar-splitter {`,
    "  display: none !important;",
    "}"
  ].join("\n");
}

function initUserChromeCard() {
  const snippet = buildUserChromeSnippet();
  document.getElementById("userChromeCode").textContent = snippet;

  const copyBtn = document.getElementById("copyCssBtn");
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      copyBtn.textContent = VSSI18n.t("optionsCopiedCssBtn");
      setTimeout(() => {
        copyBtn.textContent = VSSI18n.t("optionsCopyCssBtn");
      }, 1800);
    } catch (_) {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById("userChromeCode"));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
  });
}

async function initOptions() {
  VSSI18n.applyDocumentI18n();
  initUserChromeCard();
  const loaded = await VSSStore.loadState();
  spaces = loaded.spaces;
  settings = loaded.settings;
  domainRules = loaded.domainRules;
  selectedSpaceId = spaces[0].id;

  await refreshContainers();

  if (browser.contextualIdentities) {
    const syncContainers = async () => {
      await refreshContainers();
      renderContainerSection(getSelectedSpace());
    };
    browser.contextualIdentities.onCreated.addListener(syncContainers);
    browser.contextualIdentities.onRemoved.addListener(syncContainers);
    browser.contextualIdentities.onUpdated.addListener(syncContainers);
  }

  const segmentedGroups = [
    { id: "softThemeModeGroup", key: "softThemeMode" },
    { id: "sidebarModeGroup", key: "sidebarMode" },
    { id: "badgeModeGroup", key: "badgeMode" }
  ];

  const syncAllSegmentedGroups = () => {
    for (const group of segmentedGroups) {
      const currentVal = settings[group.key];
      const buttons = document.querySelectorAll(`#${group.id} .segmented-btn`);
      for (const btn of buttons) {
        const isSelected = btn.dataset.value === currentVal;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-checked", String(isSelected));
      }
    }
  };

  for (const group of segmentedGroups) {
    const buttons = document.querySelectorAll(`#${group.id} .segmented-btn`);
    for (const btn of buttons) {
      btn.setAttribute("role", "radio");
      btn.addEventListener("click", async () => {
        settings[group.key] = btn.dataset.value;
        syncAllSegmentedGroups();
        await persistAll();
      });
    }
  }
  syncAllSegmentedGroups();

  document.getElementById("spaceNameInput").addEventListener("input", (event) => {
    const space = getSelectedSpace();
    space.name = VSSStore.normalizeSpaceName(event.target.value);
    renderSpacesList();
    renderContainerSection(space);
    schedulePersist();
  });

  document.getElementById("domainForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = document.getElementById("domainInput");
    const errorEl = document.getElementById("domainError");
    const domain = VSSDomains.extractDomain(input.value);

    if (!domain) {
      errorEl.textContent = VSSI18n.t("optionsDomainInvalid");
      errorEl.classList.remove("hidden");
      return;
    }

    errorEl.classList.add("hidden");
    const space = getSelectedSpace();
    domainRules[domain] = space.id;
    input.value = "";
    renderDomainsSection(space);
    await persistAll();
  });

  document.getElementById("addSpaceBtn").addEventListener("click", async () => {
    const newId = `space-${Date.now()}`;
    const icon = VSSIcons.LUCIDE_ICONS[spaces.length % VSSIcons.LUCIDE_ICONS.length].id;
    const presets = VSSStore.getColorPresets();
    const color = presets[spaces.length % presets.length].value;
    spaces.push({
      id: newId,
      name: VSSI18n.t("newSpaceDefaultName"),
      icon,
      color,
      containerId: null
    });
    selectedSpaceId = newId;
    render();
    await persistAll();
  });

  document.getElementById("deleteSpaceBtn").addEventListener("click", async () => {
    if (spaces.length <= 1) return;
    spaces = spaces.filter((s) => s.id !== selectedSpaceId);
    selectedSpaceId = spaces[0].id;
    render();
    await persistAll();
  });

  const exportBtn = document.getElementById("exportBtn");
  exportBtn.addEventListener("click", () => {
    const payload = {
      app: "Simple Spaces",
      version: 1,
      exportedAt: new Date().toISOString(),
      spaces: VSSStore.sanitizeSpaces(spaces),
      settings: VSSStore.sanitizeSettings(settings),
      domainRules: VSSStore.sanitizeDomainRules(domainRules, new Set(spaces.map((s) => s.id)))
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "simple-spaces-backup.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus(VSSI18n.t("statusExported"));
  });

  const importBtn = document.getElementById("importBtn");
  const importFileInput = document.getElementById("importFileInput");
  importBtn.addEventListener("click", () => {
    importFileInput.value = "";
    importFileInput.click();
  });
  importFileInput.addEventListener("change", async () => {
    const file = importFileInput.files && importFileInput.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || !Array.isArray(parsed.spaces) || parsed.spaces.length === 0) {
        setStatus(VSSI18n.t("statusImportError"));
        return;
      }
      spaces = VSSStore.sanitizeSpaces(parsed.spaces);
      settings = parsed.settings ? VSSStore.sanitizeSettings(parsed.settings) : settings;
      const validIds = new Set(spaces.map((s) => s.id));
      domainRules = parsed.domainRules ? VSSStore.sanitizeDomainRules(parsed.domainRules, validIds) : {};
      selectedSpaceId = spaces[0].id;
      syncAllSegmentedGroups();
      render();
      await persistAll();
      setStatus(VSSI18n.t("statusImported"));
    } catch (_) {
      setStatus(VSSI18n.t("statusImportError"));
    }
  });

  const resetBtn = document.getElementById("resetBtn");
  const clearResetConfirm = () => {
    clearTimeout(resetConfirmTimer);
    resetConfirmTimer = null;
    resetBtn.classList.remove("is-confirming");
    resetBtn.textContent = VSSI18n.t("optionsResetBtn");
  };

  resetBtn.addEventListener("click", async () => {
    if (!resetBtn.classList.contains("is-confirming")) {
      resetBtn.classList.add("is-confirming");
      resetBtn.textContent = VSSI18n.t("optionsResetConfirmBtn");
      clearTimeout(resetConfirmTimer);
      resetConfirmTimer = setTimeout(clearResetConfirm, 3500);
      return;
    }

    clearResetConfirm();
    spaces = VSSStore.getDefaultSpaces();
    domainRules = {};
    selectedSpaceId = spaces[0].id;
    render();
    await persistAll();
  });

  browser.runtime.onMessage.addListener(async (message) => {
    if (!message || message.type !== "stateChanged" || isSelfPersisting || saveTimer) return;
    if (document.activeElement && (document.activeElement.id === "spaceNameInput" || document.activeElement.id === "domainInput")) {
      return;
    }
    const loaded = await VSSStore.loadState();
    spaces = loaded.spaces;
    settings = loaded.settings;
    domainRules = loaded.domainRules;
    if (!spaces.some((s) => s.id === selectedSpaceId)) {
      selectedSpaceId = spaces[0].id;
    }
    syncAllSegmentedGroups();
    render();
  });

  render();
}

initOptions();
