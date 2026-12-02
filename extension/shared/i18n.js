/**
 * Localization helper wrapping browser.i18n for JS and declarative HTML attributes.
 */
window.VSSI18n = (() => {
  function t(key, substitutions) {
    if (typeof browser !== "undefined" && browser.i18n && browser.i18n.getMessage) {
      const text = browser.i18n.getMessage(key, substitutions);
      if (text) return text;
    }
    return key;
  }

  function applyDocumentI18n(root = document) {
    if (typeof browser !== "undefined" && browser.i18n && browser.i18n.getUILanguage) {
      document.documentElement.lang = browser.i18n.getUILanguage();
    }

    for (const el of root.querySelectorAll("[data-i18n]")) {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    }

    for (const el of root.querySelectorAll("[data-i18n-placeholder]")) {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) el.placeholder = t(key);
    }

    for (const el of root.querySelectorAll("[data-i18n-title]")) {
      const key = el.getAttribute("data-i18n-title");
      if (key) el.title = t(key);
    }

    for (const el of root.querySelectorAll("[data-i18n-aria-label]")) {
      const key = el.getAttribute("data-i18n-aria-label");
      if (key) el.setAttribute("aria-label", t(key));
    }
  }

  return {
    t,
    applyDocumentI18n
  };
})();
