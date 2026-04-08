(function () {
  const BOARD_IMAGE_SRC = "./map.webp";
  const NODES_JSON_SRC = "./nodes.json";
  const LANGUAGE_STORAGE_KEY = "scotland-yard-language";
  const I18N_CONFIG = window.SCOTLAND_YARD_I18N || {};
  const DEFAULT_LANGUAGE = I18N_CONFIG.defaultLanguage || "en";
  const AVAILABLE_LANGUAGES = new Set(I18N_CONFIG.languages || [DEFAULT_LANGUAGE]);
  const TRANSLATIONS = I18N_CONFIG.translations || {};
  const DETECTIVES = ["red", "green", "blue", "yellow"];
  const TOKEN_STYLES = {
    red: { label: "R", fill: "#b94141", text: "#ffffff", stroke: "#ffffff" },
    green: { label: "G", fill: "#4d9a58", text: "#ffffff", stroke: "#ffffff" },
    blue: { label: "B", fill: "#3f6fd1", text: "#ffffff", stroke: "#ffffff" },
    yellow: { label: "Y", fill: "#d8bc3d", text: "#111111", stroke: "#ffffff" }
  };
  const OVERLAP_OFFSETS = {
    1: [[0, 0]],
    2: [[-18, 0], [18, 0]],
    3: [[0, -18], [-16, 14], [16, 14]],
    4: [[-16, -16], [16, -16], [-16, 16], [16, 16]]
  };

  const state = {
    nodes: {},
    language: loadSavedLanguage()
  };

  const elements = {
    pageTitle: document.getElementById("highlight-page-title"),
    backLink: document.getElementById("highlight-back-link"),
    labelRed: document.getElementById("highlight-label-red"),
    labelGreen: document.getElementById("highlight-label-green"),
    labelBlue: document.getElementById("highlight-label-blue"),
    labelYellow: document.getElementById("highlight-label-yellow"),
    boardImage: document.getElementById("highlight-board-image"),
    overlay: document.getElementById("highlight-overlay")
  };

  init().catch(() => {});

  async function init() {
    applyTranslations();
    elements.boardImage.src = BOARD_IMAGE_SRC;
    state.nodes = await loadNodes();

    DETECTIVES.forEach((field) => {
      const input = document.getElementById(`highlight-${field}`);
      input.addEventListener("input", renderHighlights);
    });

    elements.boardImage.addEventListener("load", renderHighlights);
    window.addEventListener("resize", renderHighlights);
    renderHighlights();
  }

  function loadSavedLanguage() {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return AVAILABLE_LANGUAGES.has(saved) ? saved : DEFAULT_LANGUAGE;
  }

  function applyTranslations() {
    document.documentElement.lang = state.language;
    document.title = t("meta.highlightPageTitle");
    elements.pageTitle.textContent = t("highlight.title");
    elements.backLink.textContent = t("highlight.buttons.back");
    elements.labelRed.textContent = t("ui.playerNames.red");
    elements.labelGreen.textContent = t("ui.playerNames.green");
    elements.labelBlue.textContent = t("ui.playerNames.blue");
    elements.labelYellow.textContent = t("ui.playerNames.yellow");
    elements.boardImage.alt = t("highlight.boardAlt");
  }

  async function loadNodes() {
    const response = await fetch(NODES_JSON_SRC, { cache: "no-store" });
    if (!response.ok) return {};

    const parsed = await response.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};

    const result = {};
    Object.entries(parsed).forEach(([key, value]) => {
      if (!value || typeof value !== "object") return;
      const numericKey = Number(key);
      const x = Number(value.x);
      const y = Number(value.y);
      if (!Number.isInteger(numericKey) || !Number.isFinite(x) || !Number.isFinite(y)) return;
      result[String(numericKey)] = { x, y };
    });
    return result;
  }

  function renderHighlights() {
    const rect = elements.boardImage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    elements.overlay.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
    elements.overlay.innerHTML = "";

    const tokens = DETECTIVES
      .map((field) => {
        const rawValue = document.getElementById(`highlight-${field}`).value.trim();
        if (rawValue === "") return null;
        const node = Number(rawValue);
        if (!Number.isInteger(node) || !state.nodes[String(node)]) return null;
        return { id: field, node, ...TOKEN_STYLES[field] };
      })
      .filter(Boolean);

    const grouped = groupTokensByNode(tokens);
    grouped.forEach((groupedTokens, nodeKey) => {
      const node = state.nodes[nodeKey];
      if (!node) return;

      const baseX = node.x * rect.width;
      const baseY = node.y * rect.height;
      const offsets = OVERLAP_OFFSETS[groupedTokens.length] || OVERLAP_OFFSETS[1];

      groupedTokens.forEach((token, index) => {
        const [dx, dy] = offsets[index] || [0, 0];
        elements.overlay.appendChild(createTokenElement(baseX + dx, baseY + dy, token));
      });
    });
  }

  function groupTokensByNode(tokens) {
    const tokenMap = new Map();
    tokens.forEach((token) => {
      const key = String(token.node);
      if (!tokenMap.has(key)) tokenMap.set(key, []);
      tokenMap.get(key).push(token);
    });
    return tokenMap;
  }

  function createTokenElement(x, y, token) {
    const namespace = "http://www.w3.org/2000/svg";
    const group = document.createElementNS(namespace, "g");
    const circle = document.createElementNS(namespace, "circle");
    const text = document.createElementNS(namespace, "text");

    group.setAttribute("class", `token token-${token.id}`);
    group.setAttribute("transform", `translate(${x} ${y})`);

    circle.setAttribute("r", "22");
    circle.setAttribute("fill", token.fill);
    circle.setAttribute("stroke", token.stroke);

    text.setAttribute("fill", token.text);
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("dominant-baseline", "central");
    text.textContent = token.label;

    group.append(circle, text);
    return group;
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
