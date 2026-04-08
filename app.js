(function () {
  const BOARD_IMAGE_SRC = "./map.webp";
  const NODES_JSON_SRC = "./nodes.json";
  const STORAGE_KEY = "scotland-yard-current-game";
  const ROW_LABELS = ["Start", ...Array.from({ length: 24 }, (_, index) => String(index + 1))];
  const PLAYER_FIELDS = ["red", "green", "blue", "yellow", "mrx"];
  const DETECTIVE_FIELDS = ["red", "green", "blue", "yellow"];
  const REPLAY_INTERVAL_MS = 4000;
  const TOKEN_STYLES = {
    mrx: { label: "X", fill: "#111111", text: "#ffffff", stroke: "#ffffff" },
    red: { label: "R", fill: "#b94141", text: "#ffffff", stroke: "#ffffff" },
    green: { label: "G", fill: "#4d9a58", text: "#ffffff", stroke: "#ffffff" },
    blue: { label: "B", fill: "#3f6fd1", text: "#ffffff", stroke: "#ffffff" },
    yellow: { label: "Y", fill: "#d8bc3d", text: "#111111", stroke: "#ffffff" }
  };
  const OVERLAP_OFFSETS = {
    1: [[0, 0]],
    2: [[-18, 0], [18, 0]],
    3: [[0, -18], [-16, 14], [16, 14]],
    4: [[-16, -16], [16, -16], [-16, 16], [16, 16]],
    5: [[0, 0], [-22, -16], [22, -16], [-22, 16], [22, 16]]
  };
  const state = {
    rawGameRows: [],
    usedRawRows: [],
    normalizedRows: [],
    nodes: {},
    currentReplayIndex: 0,
    playbackTimer: null,
    countdownTimer: null,
    nextAdvanceAt: null,
    mode: "input",
    replayStatus: "READY"
  };

  const elements = {
    inputScreen: document.getElementById("input-screen"),
    replayScreen: document.getElementById("replay-screen"),
    tableBody: document.getElementById("game-table-body"),
    uploadGameInput: document.getElementById("upload-game-input"),
    saveReplayBtn: document.getElementById("save-replay-btn"),
    exportGameBtn: document.getElementById("export-game-btn"),
    clearTableBtn: document.getElementById("clear-table-btn"),
    replayStatus: document.getElementById("replay-status"),
    boardImage: document.getElementById("board-image"),
    boardOverlay: document.getElementById("board-overlay"),
    boardWrap: document.getElementById("board-wrap"),
    playBtn: document.getElementById("play-btn"),
    prevBtn: document.getElementById("prev-btn"),
    nextBtn: document.getElementById("next-btn"),
    fullscreenBtn: document.getElementById("fullscreen-btn"),
    backBtn: document.getElementById("back-btn"),
    modalRoot: document.getElementById("modal-root")
  };

  init().catch((error) => {
    showMessageModal("ERROR", error.message);
  });

  async function init() {
    elements.boardImage.src = BOARD_IMAGE_SRC;

    buildTableBody();
    bindEvents();
    state.nodes = await loadNodes();
    restoreSavedGame();
    updateReplayAvailability();
    renderReplayStatus();
  }

  function normalizeNodes(inputNodes) {
    const result = {};
    Object.entries(inputNodes).forEach(([key, value]) => {
      if (!value || typeof value !== "object") return;
      const numericKey = Number(key);
      if (!Number.isInteger(numericKey) || numericKey < 1) return;
      const x = Number(value.x);
      const y = Number(value.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      result[String(numericKey)] = {
        x: Number(x.toFixed(6)),
        y: Number(y.toFixed(6))
      };
    });
    return result;
  }

  function buildTableBody() {
    elements.tableBody.innerHTML = "";

    ROW_LABELS.forEach((label, rowIndex) => {
      const tr = document.createElement("tr");
      const labelCell = document.createElement("td");
      labelCell.className = "turn-label";
      labelCell.textContent = label;
      tr.appendChild(labelCell);

      PLAYER_FIELDS.forEach((field) => {
        const td = document.createElement("td");
        const input = document.createElement("input");
        input.type = "number";
        input.min = "1";
        input.step = "1";
        input.inputMode = "numeric";
        input.dataset.rowIndex = String(rowIndex);
        input.dataset.field = field;
        td.appendChild(input);
        tr.appendChild(td);
      });

      elements.tableBody.appendChild(tr);
    });
  }

  function bindEvents() {
    elements.saveReplayBtn.addEventListener("click", handleSaveAndReplay);
    elements.exportGameBtn.addEventListener("click", exportCurrentGame);
    elements.clearTableBtn.addEventListener("click", handleClearTable);
    elements.uploadGameInput.addEventListener("change", handleUploadGame);

    elements.playBtn.addEventListener("click", togglePlayback);
    elements.playBtn.addEventListener("dblclick", resetReplayToStart);
    elements.prevBtn.addEventListener("click", () => stepReplay(-1));
    elements.nextBtn.addEventListener("click", () => stepReplay(1));
    elements.fullscreenBtn.addEventListener("click", toggleFullscreen);
    elements.backBtn.addEventListener("click", goBackToInput);
    elements.boardImage.addEventListener("load", () => {
      if (state.mode === "replay") renderCurrentReplayRow();
    });

    window.addEventListener("resize", () => {
      if (state.mode === "replay") renderCurrentReplayRow();
    });

    document.addEventListener("keydown", handleGlobalKeydown);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
  }

  function restoreSavedGame() {
    const saved = loadSavedRawGame();
    if (!saved) return;

    try {
      const normalizedInput = normalizeImportedRows(saved);
      populateTableFromGameArray(normalizedInput);
    } catch (_error) {
      clearSavedRawGame();
    }
  }

  function updateReplayAvailability() {
    const locked = !hasNodeData();
    elements.saveReplayBtn.disabled = locked;
    elements.saveReplayBtn.title = locked ? "Replay requires populated nodes.json data." : "";
  }

  function hasNodeData() {
    return Object.keys(state.nodes).length > 0;
  }

  function handleSaveAndReplay() {
    if (!hasNodeData()) {
      showMessageModal("ERROR", "REPLAY LOCKED UNTIL NODES.JSON IS DEPLOYED");
      return;
    }

    try {
      state.rawGameRows = readTableData();
      const { usedRows, normalizedRows } = validateAndNormalize(state.rawGameRows, state.nodes);
      state.usedRawRows = usedRows;
      state.normalizedRows = normalizedRows;
      state.currentReplayIndex = 0;
      state.replayStatus = "READY";
      saveRawGame(usedRows);
      stopPlayback(true);
      switchMode("replay");
      renderCurrentReplayRow();
    } catch (error) {
      showMessageModal("ERROR", error.message);
    }
  }

  function handleClearTable() {
    if (!tableHasValues()) {
      clearTable();
      return;
    }

    openModal({
      title: "CONFIRM CLEAR TABLE",
      body: "THIS WILL ERASE ALL CURRENT TABLE INPUT.\n\nPROCEED?",
      confirmLabel: "[ CONFIRM ]",
      onConfirm: () => {
        clearTable();
        stopPlayback(true);
        state.rawGameRows = [];
        state.usedRawRows = [];
        state.normalizedRows = [];
      }
    });
  }

  async function handleUploadGame(event) {
    const [file] = event.target.files || [];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const normalizedInput = normalizeImportedRows(parsed);
      populateTableFromGameArray(normalizedInput);
    } catch (error) {
      showMessageModal("ERROR", error.message);
    } finally {
      event.target.value = "";
    }
  }

  function normalizeImportedRows(parsed) {
    if (!Array.isArray(parsed)) {
      throw new Error("IMPORTED GAME MUST BE AN ARRAY");
    }

    return parsed.slice(0, 25).map((row, index) => {
      if (!row || typeof row !== "object" || Array.isArray(row)) {
        throw new Error(`INVALID ROW OBJECT AT ${rowIndexToLabel(index)}`);
      }

      const normalizedRow = {};
      PLAYER_FIELDS.forEach((field) => {
        normalizedRow[field] = normalizeImportedCell(row[field], index, field);
      });
      return normalizedRow;
    });
  }

  function normalizeImportedCell(value, rowIndex, field) {
    if (value == null || value === "") return null;
    if (!Number.isInteger(value)) {
      throw new Error(`INVALID VALUE AT ROW ${rowIndexToLabel(rowIndex)} COLUMN ${field.toUpperCase()}`);
    }
    if (value < 1) {
      throw new Error(`INVALID NODE ${value} AT ROW ${rowIndexToLabel(rowIndex)} COLUMN ${field.toUpperCase()}`);
    }
    return value;
  }

  function populateTableFromGameArray(gameRows) {
    clearTable();

    for (let rowIndex = 0; rowIndex < Math.min(gameRows.length, ROW_LABELS.length); rowIndex += 1) {
      const row = gameRows[rowIndex] || {};
      PLAYER_FIELDS.forEach((field) => {
        const input = getCellInput(rowIndex, field);
        input.value = row[field] == null ? "" : String(row[field]);
      });
    }
  }

  function readTableData() {
    const rows = [];

    for (let rowIndex = 0; rowIndex < ROW_LABELS.length; rowIndex += 1) {
      const row = {};
      PLAYER_FIELDS.forEach((field) => {
        const input = getCellInput(rowIndex, field);
        const parsed = parseCellValue(input.value);
        if (Number.isNaN(parsed)) {
          throw new Error(`NON-INTEGER VALUE AT ROW ${rowIndexToLabel(rowIndex)} COLUMN ${field.toUpperCase()}`);
        }
        row[field] = parsed;
      });
      rows.push(row);
    }

    return rows;
  }

  function parseCellValue(rawValue) {
    const trimmed = String(rawValue).trim();
    if (trimmed === "") return null;
    const value = Number(trimmed);
    return Number.isInteger(value) ? value : Number.NaN;
  }

  function getCellInput(rowIndex, field) {
    return document.querySelector(`input[data-row-index="${rowIndex}"][data-field="${field}"]`);
  }

  function getUsedRows(rawRows) {
    const used = [];
    for (const row of rawRows) {
      if (row.mrx == null) {
        if (hasDetectiveValue(row)) {
          used.push({ ...row });
        }
        break;
      }
      used.push({ ...row });
    }
    return used;
  }

  function hasDetectiveValue(row) {
    return DETECTIVE_FIELDS.some((field) => row[field] != null);
  }

  function validateAndNormalize(rawRows, nodes) {
    const usedRows = getUsedRows(rawRows);

    if (usedRows.length === 0) {
      throw new Error("NO USED ROWS");
    }

    const normalizedRows = [];
    const active = {
      red: false,
      green: false,
      blue: false,
      yellow: false
    };
    const rowTypes = [];

    let previousResolved = {
      mrx: null,
      red: null,
      green: null,
      blue: null,
      yellow: null
    };

    usedRows.forEach((row, index) => {
      const resolvedMrX = row.mrx == null ? previousResolved.mrx : row.mrx;

      if (resolvedMrX == null || !nodes[String(resolvedMrX)]) {
        throw new Error(`INVALID OR MISSING MR X AT ROW ${rowIndexToLabel(index)}`);
      }

      DETECTIVE_FIELDS.forEach((field) => {
        if (row[field] == null) return;
        if (!nodes[String(row[field])]) {
          throw new Error(`INVALID NODE ${row[field]} AT ROW ${rowIndexToLabel(index)} COLUMN ${field.toUpperCase()}`);
        }
        active[field] = true;
      });

      const resolved = { ...previousResolved, mrx: resolvedMrX };
      const activeDetectives = DETECTIVE_FIELDS.filter((field) => active[field]);
      let explicitCount = 0;

      activeDetectives.forEach((field) => {
        if (row[field] != null) {
          explicitCount += 1;
          resolved[field] = row[field];
        }
      });

      DETECTIVE_FIELDS.forEach((field) => {
        if (!active[field]) {
          resolved[field] = null;
        }
      });

      const rowType = activeDetectives.length > 0 && explicitCount < activeDetectives.length ? "partial" : "full";
      rowTypes.push(rowType);
      normalizedRows.push(resolved);
      previousResolved = resolved;
    });

    for (let index = 1; index < rowTypes.length; index += 1) {
      const previousPartial = rowTypes[index - 1] === "partial";
      const currentPartial = rowTypes[index] === "partial";
      const isFinalUsedRow = index === rowTypes.length - 1;

      if (previousPartial && currentPartial && !isFinalUsedRow) {
        throw new Error(`CONSECUTIVE PARTIAL ROWS AT ${rowIndexToLabel(index - 1)} AND ${rowIndexToLabel(index)}`);
      }
    }

    return { usedRows, normalizedRows };
  }

  function rowIndexToLabel(index) {
    return index === 0 ? "START" : String(index);
  }

  function switchMode(mode) {
    state.mode = mode;
    elements.inputScreen.classList.toggle("hidden", mode !== "input");
    elements.replayScreen.classList.toggle("hidden", mode !== "replay");
  }

  function renderCurrentReplayRow() {
    if (!state.normalizedRows.length) return;
    const currentRow = state.normalizedRows[state.currentReplayIndex];
    renderTokens(currentRow);
    renderReplayStatus();
    renderPlayButton();
    renderFullscreenButton();
  }

  function renderReplayStatus() {
    const totalRows = state.normalizedRows.length || state.usedRawRows.length || 0;
    const currentRow = state.normalizedRows[state.currentReplayIndex] || null;
    const isFinalMove = totalRows > 0 && state.currentReplayIndex === totalRows - 1;
    const countdownText = getCountdownText();

    if (isFinalMove && currentRow) {
      elements.replayStatus.innerHTML = `MOVE: END [${isCaughtState(currentRow) ? "CAUGHT" : "ESCAPED"}]${countdownText}`;
      return;
    }

    const label = totalRows ? rowIndexToLabel(state.currentReplayIndex) : "START";
    elements.replayStatus.innerHTML = `MOVE: ${label}${countdownText}`;
  }

  function isCaughtState(row) {
    if (row.mrx == null) return false;
    return DETECTIVE_FIELDS.some((field) => row[field] != null && row[field] === row.mrx);
  }

  function renderPlayButton() {
    elements.playBtn.textContent = state.playbackTimer || state.replayStatus === "PLAYING" ? "[ PAUSE ]" : "[ PLAY ]";
  }

  function getCountdownText() {
    if (!state.playbackTimer || !state.nextAdvanceAt) return "";
    const remainingMs = Math.max(0, state.nextAdvanceAt - Date.now());
    return ` <span class="timer">[${formatCountdown(remainingMs)}]</span>`;
  }

  function formatCountdown(remainingMs) {
    return `${(remainingMs / 1000).toFixed(1)}s`;
  }

  function startCountdown() {
    clearCountdownTimer();
    state.countdownTimer = window.setInterval(() => {
      renderReplayStatus();
    }, 100);
  }

  function stopCountdown() {
    clearCountdownTimer();
    state.nextAdvanceAt = null;
  }

  function clearCountdownTimer() {
    if (state.countdownTimer) {
      clearInterval(state.countdownTimer);
      state.countdownTimer = null;
    }
  }

  function renderFullscreenButton() {
    elements.fullscreenBtn.textContent = document.fullscreenElement ? "[ MINIMIZE ]" : "[ FULLSCREEN ]";
  }

  function renderTokens(normalizedRow) {
    const rect = elements.boardImage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    elements.boardOverlay.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
    elements.boardOverlay.innerHTML = "";

    const tokens = PLAYER_FIELDS
      .filter((field) => normalizedRow[field] != null)
      .map((field) => ({
        id: field,
        node: normalizedRow[field],
        ...TOKEN_STYLES[field]
      }));

    const grouped = groupTokensByNode(tokens);
    grouped.forEach((groupedTokens, nodeKey) => {
      const node = state.nodes[nodeKey];
      if (!node) return;

      const baseX = node.x * rect.width;
      const baseY = node.y * rect.height;
      const offsets = OVERLAP_OFFSETS[groupedTokens.length] || OVERLAP_OFFSETS[1];

      groupedTokens.forEach((token, index) => {
        const [dx, dy] = offsets[index] || [0, 0];
        elements.boardOverlay.appendChild(createTokenElement(baseX + dx, baseY + dy, token));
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

  function play() {
    if (!state.normalizedRows.length) return;
    if (state.currentReplayIndex >= state.normalizedRows.length - 1) {
      state.replayStatus = "END OF REPLAY";
      renderReplayStatus();
      renderPlayButton();
      return;
    }

    stopPlayback(true);
    state.replayStatus = "PLAYING";
    state.playbackTimer = window.setInterval(() => {
      state.currentReplayIndex += 1;
      if (state.currentReplayIndex >= state.normalizedRows.length - 1) {
        stopPlayback(true);
        state.replayStatus = "END OF REPLAY";
        renderCurrentReplayRow();
        return;
      }

      state.nextAdvanceAt = Date.now() + REPLAY_INTERVAL_MS;
      renderCurrentReplayRow();
    }, REPLAY_INTERVAL_MS);
    state.nextAdvanceAt = Date.now() + REPLAY_INTERVAL_MS;
    startCountdown();
    renderReplayStatus();
    renderPlayButton();
  }

  function stopPlayback(silent = false) {
    if (state.playbackTimer) {
      clearInterval(state.playbackTimer);
      state.playbackTimer = null;
    }
    stopCountdown();

    if (!silent) {
      state.replayStatus = "STOPPED";
      renderReplayStatus();
    }
    renderPlayButton();
  }

  function togglePlayback() {
    if (!state.normalizedRows.length) return;

    if (state.playbackTimer) {
      stopPlayback();
      return;
    }

    if (state.currentReplayIndex >= state.normalizedRows.length - 1) {
      state.currentReplayIndex = 0;
      state.replayStatus = "STOPPED";
      renderCurrentReplayRow();
      return;
    }

    play();
  }

  function resetReplayToStart() {
    if (!state.normalizedRows.length) return;
    stopPlayback(true);
    state.currentReplayIndex = 0;
    state.replayStatus = "STOPPED";
    renderCurrentReplayRow();
  }

  function stepReplay(direction) {
    if (!state.normalizedRows.length) return;
    stopPlayback(true);
    state.currentReplayIndex = Math.max(0, Math.min(state.currentReplayIndex + direction, state.normalizedRows.length - 1));
    state.replayStatus = "STOPPED";
    renderCurrentReplayRow();
  }

  function exportCurrentGame() {
    const rows = state.usedRawRows.length ? state.usedRawRows : getUsedRows(readTableDataSafe());
    if (!rows.length) {
      showMessageModal("ERROR", "NO GAME AVAILABLE TO EXPORT");
      return;
    }
    downloadJson(`scotland-yard-game-${makeTimestamp()}.json`, rows);
  }

  function readTableDataSafe() {
    try {
      return readTableData();
    } catch (_error) {
      return [];
    }
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      return;
    }

    if (elements.replayScreen.requestFullscreen) {
      elements.replayScreen.requestFullscreen();
    }
  }

  function handleFullscreenChange() {
    renderReplayStatus();
    renderFullscreenButton();
    if (state.mode === "replay" && state.normalizedRows.length) {
      renderCurrentReplayRow();
    }
  }

  async function goBackToInput() {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    }
    stopPlayback(true);
    state.currentReplayIndex = 0;
    state.replayStatus = "READY";
    switchMode("input");
    renderPlayButton();
  }

  function showMessageModal(title, body) {
    openModal({
      title,
      body,
      confirmLabel: "[ OK ]",
      onConfirm: () => {}
    });
  }

  function openModal({ title, body, confirmLabel, onConfirm }) {
    elements.modalRoot.innerHTML = "";
    elements.modalRoot.classList.remove("hidden");
    elements.modalRoot.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    const modal = document.createElement("div");
    modal.className = "modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "modal-title");

    const heading = document.createElement("h2");
    heading.id = "modal-title";
    heading.textContent = title;

    const bodyText = document.createElement("p");
    bodyText.textContent = body;

    const actions = document.createElement("div");
    actions.className = "modal-actions";

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.textContent = "[ CANCEL ]";

    const confirmButton = document.createElement("button");
    confirmButton.type = "button";
    confirmButton.textContent = confirmLabel;

    const close = () => closeModal();
    const handleBackdropClose = (event) => {
      if (event.target === elements.modalRoot) {
        close();
      }
    };

    cancelButton.addEventListener("click", close);
    confirmButton.addEventListener("click", () => {
      close();
      onConfirm();
    });

    const onKeydown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
      if (event.key === "Tab") {
        trapFocus(event, [cancelButton, confirmButton]);
      }
    };

    elements.modalRoot.addEventListener("click", handleBackdropClose);
    document.addEventListener("keydown", onKeydown, true);
    elements.modalRoot._onKeydown = onKeydown;
    elements.modalRoot._onBackdropClick = handleBackdropClose;

    actions.append(cancelButton, confirmButton);
    modal.append(heading, bodyText, actions);
    elements.modalRoot.appendChild(modal);
    cancelButton.focus();
  }

  function closeModal() {
    elements.modalRoot.classList.add("hidden");
    elements.modalRoot.setAttribute("aria-hidden", "true");
    elements.modalRoot.innerHTML = "";
    document.body.classList.remove("modal-open");
    if (elements.modalRoot._onKeydown) {
      document.removeEventListener("keydown", elements.modalRoot._onKeydown, true);
      delete elements.modalRoot._onKeydown;
    }
    if (elements.modalRoot._onBackdropClick) {
      elements.modalRoot.removeEventListener("click", elements.modalRoot._onBackdropClick);
      delete elements.modalRoot._onBackdropClick;
    }
  }

  function trapFocus(event, focusable) {
    const activeIndex = focusable.indexOf(document.activeElement);
    if (activeIndex === -1) {
      event.preventDefault();
      focusable[0].focus();
    } else if (event.shiftKey && activeIndex === 0) {
      event.preventDefault();
      focusable[focusable.length - 1].focus();
    } else if (!event.shiftKey && activeIndex === focusable.length - 1) {
      event.preventDefault();
      focusable[0].focus();
    }
  }

  function handleGlobalKeydown(event) {
    if (elements.modalRoot && !elements.modalRoot.classList.contains("hidden")) return;
    if (state.mode !== "replay") return;

    if (event.target instanceof HTMLInputElement) return;

    if (event.code === "Space") {
      event.preventDefault();
      togglePlayback();
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepReplay(-1);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepReplay(1);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      stopPlayback(true);
      state.currentReplayIndex = 0;
      state.replayStatus = "STOPPED";
      renderCurrentReplayRow();
      return;
    }

    if (event.key.toLowerCase() === "f") {
      event.preventDefault();
      toggleFullscreen();
    }
  }

  function clearTable() {
    document.querySelectorAll("#game-table input").forEach((input) => {
      input.value = "";
    });
  }

  async function loadNodes() {
    try {
      const response = await fetch(NODES_JSON_SRC, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`UNABLE TO LOAD NODES.JSON (${response.status})`);
      }

      const parsed = await response.json();
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("NODES.JSON MUST CONTAIN A JSON OBJECT");
      }

      return normalizeNodes(parsed);
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error("NODES.JSON IS NOT VALID JSON");
      }
      throw error;
    }
  }

  function tableHasValues() {
    return Array.from(document.querySelectorAll("#game-table input")).some((input) => input.value.trim() !== "");
  }

  function saveRawGame(rawUsedRows) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rawUsedRows));
  }

  function loadSavedRawGame() {
    const value = localStorage.getItem(STORAGE_KEY);
    if (!value) return null;

    try {
      return JSON.parse(value);
    } catch (_error) {
      return null;
    }
  }

  function clearSavedRawGame() {
    localStorage.removeItem(STORAGE_KEY);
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
}());
