(() => {
  "use strict";

  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const centisecondsEl = document.getElementById("centiseconds");
  const currentLapEl = document.getElementById("current-lap-display");
  const statusBadge = document.getElementById("status-badge");

  const startBtn = document.getElementById("start-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const lapBtn = document.getElementById("lap-btn");
  const resetBtn = document.getElementById("reset-btn");

  const lapCountEl = document.getElementById("lap-count");
  const lapsEmptyEl = document.getElementById("laps-empty");
  const lapsTableWrapper = document.getElementById("laps-table-wrapper");
  const lapsBody = document.getElementById("laps-body");

  let isRunning = false;
  let startTime = 0;
  let elapsedMs = 0;
  let lastLapTotalMs = 0;
  let animationFrameId = null;
  let laps = [];

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function splitTime(totalMs) {
    const totalCentiseconds = Math.floor(totalMs / 10);
    const centiseconds = totalCentiseconds % 100;
    const totalSeconds = Math.floor(totalCentiseconds / 100);
    const seconds = totalSeconds % 60;
    const totalMinutes = Math.floor(totalSeconds / 60);
    const minutes = totalMinutes % 60;
    const hours = Math.floor(totalMinutes / 60);

    return {
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds),
      centiseconds: pad(centiseconds),
    };
  }

  function formatTime(totalMs) {
    const t = splitTime(totalMs);
    return `${t.hours}:${t.minutes}:${t.seconds}.${t.centiseconds}`;
  }

  function getCurrentElapsed() {
    if (!isRunning) {
      return elapsedMs;
    }
    return elapsedMs + (performance.now() - startTime);
  }

  function updateDisplay() {
    const currentTotal = getCurrentElapsed();
    const t = splitTime(currentTotal);

    hoursEl.textContent = t.hours;
    minutesEl.textContent = t.minutes;
    secondsEl.textContent = t.seconds;
    centisecondsEl.textContent = t.centiseconds;

    const currentLapElapsed = Math.max(0, currentTotal - lastLapTotalMs);
    currentLapEl.textContent = `Current Lap: ${formatTime(currentLapElapsed)}`;
  }

  function tick() {
    updateDisplay();
    if (isRunning) {
      animationFrameId = requestAnimationFrame(tick);
    }
  }

  function setStatus(state, label) {
    statusBadge.dataset.state = state;
    statusBadge.textContent = label;
  }

  function updateControls() {
    const hasElapsed = elapsedMs > 0 || isRunning;

    startBtn.disabled = isRunning;
    startBtn.textContent = !isRunning && elapsedMs > 0 ? "Resume" : "Start";
    pauseBtn.disabled = !isRunning;
    lapBtn.disabled = !isRunning;
    resetBtn.disabled = !hasElapsed && laps.length === 0;
  }

  function start() {
    if (isRunning) return;

    isRunning = true;
    startTime = performance.now();
    setStatus("running", "Running");
    updateControls();
    tick();
  }

  function pause() {
    if (!isRunning) return;

    elapsedMs += performance.now() - startTime;
    isRunning = false;
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }

    setStatus("paused", "Paused");
    updateDisplay();
    updateControls();
  }

  function reset() {
    isRunning = false;
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }

    startTime = 0;
    elapsedMs = 0;
    lastLapTotalMs = 0;
    laps = [];

    setStatus("idle", "Ready");
    updateDisplay();
    renderLaps();
    updateControls();
  }

  function recordLap() {
    if (!isRunning) return;

    const totalAtLap = getCurrentElapsed();
    const splitDuration = totalAtLap - lastLapTotalMs;
    lastLapTotalMs = totalAtLap;

    laps.push({
      number: laps.length + 1,
      splitMs: splitDuration,
      totalMs: totalAtLap,
    });

    renderLaps();
    updateDisplay();
  }

  function renderLaps() {
    const count = laps.length;
    lapCountEl.textContent = `${count} ${count === 1 ? "lap" : "laps"}`;

    if (count === 0) {
      lapsEmptyEl.hidden = false;
      lapsTableWrapper.hidden = true;
      lapsBody.innerHTML = "";
      return;
    }

    lapsEmptyEl.hidden = true;
    lapsTableWrapper.hidden = false;

    let fastestSplit = Infinity;
    let slowestSplit = -Infinity;

    if (count >= 2) {
      for (const lap of laps) {
        if (lap.splitMs < fastestSplit) fastestSplit = lap.splitMs;
        if (lap.splitMs > slowestSplit) slowestSplit = lap.splitMs;
      }
    }

    const fragment = document.createDocumentFragment();
    for (let i = count - 1; i >= 0; i--) {
      const lap = laps[i];
      const row = document.createElement("tr");

      let rowClass = "";
      let tagText = "";
      if (count >= 2 && fastestSplit !== slowestSplit) {
        if (lap.splitMs === fastestSplit) {
          rowClass = "lap-fastest";
          tagText = "Fastest";
        } else if (lap.splitMs === slowestSplit) {
          rowClass = "lap-slowest";
          tagText = "Slowest";
        }
      }

      if (rowClass) {
        row.className = rowClass;
      }

      const numCell = document.createElement("td");
      numCell.textContent = `#${pad(lap.number)}`;
      if (tagText) {
        const tag = document.createElement("span");
        tag.className = "lap-tag";
        tag.textContent = tagText;
        numCell.appendChild(tag);
      }

      const splitCell = document.createElement("td");
      splitCell.className = "mono";
      splitCell.textContent = formatTime(lap.splitMs);

      const totalCell = document.createElement("td");
      totalCell.className = "mono";
      totalCell.textContent = formatTime(lap.totalMs);

      row.append(numCell, splitCell, totalCell);
      fragment.appendChild(row);
    }

    lapsBody.innerHTML = "";
    lapsBody.appendChild(fragment);
  }

  startBtn.addEventListener("click", start);
  pauseBtn.addEventListener("click", pause);
  lapBtn.addEventListener("click", recordLap);
  resetBtn.addEventListener("click", reset);

  document.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }

    if (event.code === "Space") {
      event.preventDefault();
      if (isRunning) {
        pause();
      } else {
        start();
      }
    } else if (event.key === "l" || event.key === "L") {
      if (isRunning) recordLap();
    } else if (event.key === "r" || event.key === "R") {
      if (!resetBtn.disabled) reset();
    }
  });

  updateDisplay();
  renderLaps();
  updateControls();
})();
