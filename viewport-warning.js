(function () {
  const LANGUAGE_STORAGE_KEY = "scotland-yard-language";
  const DISMISS_KEY = "scotland-yard-viewport-warning-dismissed";
  const MIN_WIDTH = 980;
  const MIN_HEIGHT = 680;
  const I18N_CONFIG = window.SCOTLAND_YARD_I18N || {};
  const DEFAULT_LANGUAGE = I18N_CONFIG.defaultLanguage || "en";
  const AVAILABLE_LANGUAGES = new Set(I18N_CONFIG.languages || [DEFAULT_LANGUAGE]);
  const TRANSLATIONS = I18N_CONFIG.translations || {};

  let root = null;

  if (sessionStorage.getItem(DISMISS_KEY) !== "1") {
    evaluateViewport();
    window.addEventListener("resize", evaluateViewport);
  }

  function evaluateViewport() {
    if (sessionStorage.getItem(DISMISS_KEY) === "1") {
      removeWarning();
      return;
    }

    if (hasUsableViewport()) {
      removeWarning();
      return;
    }

    showWarning();
  }

  function hasUsableViewport() {
    return window.innerWidth >= MIN_WIDTH && window.innerHeight >= MIN_HEIGHT;
  }

  function showWarning() {
    const language = loadSavedLanguage();
    const title = t(language, "warnings.viewport.title");
    const body = t(language, "warnings.viewport.body");
    const dismissLabel = t(language, "warnings.viewport.dismiss");

    if (!root) {
      root = document.createElement("div");
      root.className = "warning-modal-root";
      root.setAttribute("role", "presentation");
      document.body.appendChild(root);
    }

    root.innerHTML = "";

    const modal = document.createElement("div");
    modal.className = "warning-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "viewport-warning-title");

    const heading = document.createElement("h2");
    heading.id = "viewport-warning-title";
    heading.textContent = title;

    const bodyText = document.createElement("p");
    bodyText.textContent = body;

    const actions = document.createElement("div");
    actions.className = "warning-modal-actions";

    const dismissButton = document.createElement("button");
    dismissButton.type = "button";
    dismissButton.textContent = dismissLabel;
    dismissButton.addEventListener("click", dismissWarning);

    actions.appendChild(dismissButton);
    modal.append(heading, bodyText, actions);
    root.appendChild(modal);
  }

  function dismissWarning() {
    sessionStorage.setItem(DISMISS_KEY, "1");
    removeWarning();
  }

  function removeWarning() {
    if (!root) return;
    root.remove();
    root = null;
  }

  function loadSavedLanguage() {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return AVAILABLE_LANGUAGES.has(saved) ? saved : DEFAULT_LANGUAGE;
  }

  function t(language, path) {
    const languageTable = TRANSLATIONS[language] || TRANSLATIONS[DEFAULT_LANGUAGE] || {};
    const fallbackTable = TRANSLATIONS[DEFAULT_LANGUAGE] || {};
    return getNestedValue(languageTable, path) ?? getNestedValue(fallbackTable, path) ?? path;
  }

  function getNestedValue(source, path) {
    return path.split(".").reduce((value, segment) => {
      if (value == null || typeof value !== "object") return undefined;
      return value[segment];
    }, source);
  }
}());
