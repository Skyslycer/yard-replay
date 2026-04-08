(function () {
  const BOARD_IMAGE_SRC = "./map.webp";
  const LANGUAGE_STORAGE_KEY = "scotland-yard-language";
  const I18N_CONFIG = window.SCOTLAND_YARD_I18N || {};
  const DEFAULT_LANGUAGE = I18N_CONFIG.defaultLanguage || "en";
  const AVAILABLE_LANGUAGES = new Set(I18N_CONFIG.languages || [DEFAULT_LANGUAGE]);
  const TRANSLATIONS = I18N_CONFIG.translations || {};

  const state = {
    capturedNodes: {},
    nextCaptureNode: 1,
    language: loadSavedLanguage()
  };

  const elements = {
    pageTitle: document.getElementById("capture-page-title"),
    pageManual: document.getElementById("capture-page-manual"),
    backLink: document.getElementById("capture-back-link"),
    captureBoardImage: document.getElementById("capture-board-image"),
    captureOverlay: document.getElementById("node-capture-overlay"),
    captureUndoBtn: document.getElementById("capture-undo-btn"),
    captureClearBtn: document.getElementById("capture-clear-btn"),
    captureExportBtn: document.getElementById("capture-export-btn"),
    captureNextNode: document.getElementById("capture-next-node")
  };

  init();

  function init() {
    applyTranslations();
    elements.captureBoardImage.src = BOARD_IMAGE_SRC;
    elements.captureUndoBtn.addEventListener("click", undoCapture);
    elements.captureClearBtn.addEventListener("click", clearCapturedNodes);
    elements.captureExportBtn.addEventListener("click", exportCapturedNodes);
    elements.captureOverlay.addEventListener("click", handleCaptureClick);
    elements.captureBoardImage.addEventListener("load", renderCaptureState);
    window.addEventListener("resize", renderCaptureState);
    renderCaptureState();
  }

  function loadSavedLanguage() {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return AVAILABLE_LANGUAGES.has(saved) ? saved : DEFAULT_LANGUAGE;
  }

  function applyTranslations() {
    document.documentElement.lang = state.language;
    document.title = t("meta.capturePageTitle");
    elements.pageTitle.textContent = t("capture.title");
    elements.pageManual.textContent = t("capture.manual");
    elements.backLink.textContent = t("capture.buttons.back");
    elements.captureUndoBtn.textContent = t("capture.buttons.undo");
    elements.captureClearBtn.textContent = t("capture.buttons.clear");
    elements.captureExportBtn.textContent = t("capture.buttons.exportJson");
    elements.captureBoardImage.alt = t("capture.boardAlt");
  }

  function handleCaptureClick(event) {
    const { x, y } = getNormalizedClickPosition(event, elements.captureBoardImage);
    state.capturedNodes[state.nextCaptureNode] = { x, y };
    state.nextCaptureNode += 1;
    renderCaptureState();
  }

  function undoCapture() {
    if (state.nextCaptureNode === 1) return;
    const lastNode = state.nextCaptureNode - 1;
    delete state.capturedNodes[lastNode];
    state.nextCaptureNode = lastNode;
    renderCaptureState();
  }

  function clearCapturedNodes() {
    state.capturedNodes = {};
    state.nextCaptureNode = 1;
    renderCaptureState();
  }

  function exportCapturedNodes() {
    if (state.nextCaptureNode === 1) return;
    downloadJson(`scotland-yard-nodes-${makeTimestamp()}.json`, state.capturedNodes);
  }

  function getNormalizedClickPosition(event, imageElement) {
    const rect = imageElement.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    return {
      x: Number(x.toFixed(6)),
      y: Number(y.toFixed(6))
    };
  }

  function renderCaptureState() {
    const rect = elements.captureBoardImage.getBoundingClientRect();
    elements.captureOverlay.innerHTML = "";
    elements.captureOverlay.setAttribute("viewBox", `0 0 ${rect.width || 1} ${rect.height || 1}`);
    elements.captureNextNode.textContent = t("capture.nextNode", { node: state.nextCaptureNode });

    Object.entries(state.capturedNodes).forEach(([nodeKey, coords]) => {
      const x = coords.x * (rect.width || 1);
      const y = coords.y * (rect.height || 1);
      elements.captureOverlay.appendChild(createCaptureMarker(x, y, nodeKey));
    });
  }

  function createCaptureMarker(x, y, label) {
    const namespace = "http://www.w3.org/2000/svg";
    const group = document.createElementNS(namespace, "g");
    const circle = document.createElementNS(namespace, "circle");
    const text = document.createElementNS(namespace, "text");

    group.setAttribute("class", "capture-marker");
    group.setAttribute("transform", `translate(${x} ${y})`);

    circle.setAttribute("r", "10");
    circle.setAttribute("fill", "#121212");
    circle.setAttribute("stroke", "#f3f3f3");

    text.setAttribute("fill", "#f3f3f3");
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("dominant-baseline", "central");
    text.textContent = String(label);

    group.append(circle, text);
    return group;
  }

  function downloadJson(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  function makeTimestamp() {
    const date = new Date();
    const pad = (value) => String(value).padStart(2, "0");

    return [
      date.getFullYear(),
      pad(date.getMonth() + 1),
      pad(date.getDate())
    ].join("-") + "-" + [
      pad(date.getHours()),
      pad(date.getMinutes()),
      pad(date.getSeconds())
    ].join("");
  }

  function t(path, variables = {}) {
    const languageTable = TRANSLATIONS[state.language] || TRANSLATIONS[DEFAULT_LANGUAGE] || {};
    const fallbackTable = TRANSLATIONS[DEFAULT_LANGUAGE] || {};
    const template = getNestedValue(languageTable, path) ?? getNestedValue(fallbackTable, path) ?? path;

    if (typeof template !== "string") return String(template);
    return template.replace(/\{(\w+)\}/g, (_, key) => String(variables[key] ?? `{${key}}`));
  }

  function getNestedValue(source, path) {
    return path.split(".").reduce((value, segment) => {
      if (value == null || typeof value !== "object") return undefined;
      return value[segment];
    }, source);
  }
}());
