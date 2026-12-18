// マトリクス中心UI: 見出し（拡張・ジョブ）複数選択でハイライト＋詳細カード表示

const cardsData = JSON.parse(document.getElementById("cards-data").textContent);
const detailsEl = document.getElementById("details");
const hlSeries = new Set();
const hlJobs = new Set();

function statusOf(card) {
  return card.stage === card.stageCount
    ? "complete"
    : card.stage > 0
      ? "started"
      : "none";
}

function addSparkles(cell) {
  for (let i = 0; i < 4; i++) {
    const s = document.createElement("span");
    s.className = "sparkle";
    s.textContent = "✦";
    s.style.left = `${4 + Math.random() * 78}%`;
    s.style.top = `${2 + Math.random() * 78}%`;
    s.style.fontSize = `${8 + Math.random() * 9}px`;
    s.style.animationDelay = `${Math.random() * 1.6}s`;
    s.style.animationDuration = `${1.1 + Math.random() * 1.2}s`;
    cell.appendChild(s);
  }
}

function renderMatrixCell(card) {
  const cell = document.querySelector(
    `.matrix-cell[data-series="${card.series}"][data-job="${card.job}"]`
  );
  if (!cell) return;
  const status = statusOf(card);
  const wasSelected = cell.classList.contains("selected");
  cell.className = `matrix-cell status-${status}` + (wasSelected ? " selected" : "");
  cell.innerHTML =
    status === "complete"
      ? `<img class="complete-stamp-img" src="static/complete-stamp.png" alt="COMPLETED">`
      : status === "started"
        ? `<span class="matrix-stage">${card.stage}/${card.stageCount}</span>`
        : `<span class="matrix-dot">・</span>`;
  if (status === "complete") addSparkles(cell);
}

const JOB_ORDER = ["PLD","WAR","DRK","GNB","WHM","SCH","AST","SGE","MNK","DRG","NIN","SAM","RPR","VPR","BRD","MCH","DNC","BLM","SMN","RDM","PCT"];
const SERIES_ORDER = ["zodiac","anima","eureka","resistance","manderville","phantom"];

function selectedCards() {
  return Object.values(cardsData)
    .sort(
      (a, b) =>
        JOB_ORDER.indexOf(a.job) - JOB_ORDER.indexOf(b.job) ||
        SERIES_ORDER.indexOf(b.series) - SERIES_ORDER.indexOf(a.series)
    )
    .filter(
    (card) =>
      (hlSeries.size === 0 || hlSeries.has(card.series)) &&
      (hlJobs.size === 0 || hlJobs.has(card.job)) &&
      (hlSeries.size > 0 || hlJobs.size > 0)
  );
}

function isFirstNote(info) {
  return info.note && (info.note.startsWith("初回") || info.note.startsWith("1本目"));
}
function hasFirstNotes(card) {
  return card.stageInfo.some(isFirstNote);
}

function totalsHtml(card) {
  const currencies = new Map();
  const items = [];
  card.stageInfo.forEach((info, i) => {
    const done = i < card.stage;
    const freeFirst = !card.second && info.note === "1本目は無料";
    if (info.cost && !freeFirst) {
      for (const part of info.cost.split(" / ")) {
        const m = part.match(/^(.+?)\s*(約)?([\d,]+)$/);
        if (m) {
          const key = m[1].trim();
          const prev = currencies.get(key) || { total: 0, approx: false, remaining: 0 };
          prev.total += Number(m[3].replace(/,/g, ""));
          if (m[2]) prev.approx = true;
          if (!done) prev.remaining += Number(m[3].replace(/,/g, ""));
          currencies.set(key, prev);
        }
      }
    }
    if (info.item && !freeFirst) {
      for (const part of info.item.split(" / ")) {
        items.push({ text: part.trim(), done, stage: i + 1 });
      }
    }
    if (!card.second && isFirstNote(info) && info.note !== "1本目は無料") {
      items.push({ text: info.note, done, stage: i + 1 });
    }
  });
  const currencyChips = [...currencies.entries()]
    .map(
      ([name, v]) =>
        `<span class="total-chip">${name} ${v.approx ? "約" : ""}${v.total.toLocaleString()}${
          v.remaining !== v.total ? `（残り ${v.remaining.toLocaleString()}）` : ""
        }</span>`
    )
    .join("");
  const itemRows = items
    .map(
      (it) =>
        `<li class="${it.done ? "done" : ""}"><span class="total-stage">${it.stage}</span>${it.text}</li>`
    )
    .join("");
  return `<div class="totals">
    <p class="totals-title">全工程の必要素材（${hasFirstNotes(card) ? (card.second ? "2本目以降" : "1本目・初回素材込み") : "1本分"}）</p>
    ${currencyChips ? `<p class="total-chips">${currencyChips}</p>` : ""}
    <ul class="total-items">${itemRows}</ul>
  </div>`;
}

function detailPanel(card) {
  const shown =
    card.stage > 0
      ? card.stageWeapons[card.stage - 1]
      : card.stageWeapons[card.stageCount - 1];
  const section = document.createElement("section");
  section.className = "detail";
  section.dataset.role = card.role;
  section.dataset.expansion = card.expansion;
  section.innerHTML = `
    <div class="detail-media"><img src="${window.PUBLIC_SAFE ? `static/job-icons/${card.job}.png` : shown.icon || ""}" alt=""></div>
    <div class="detail-body${card.stage >= card.stageInfo.length ? " is-complete" : ""}">
      <h2>${card.jobName} ${card.job}</h2>
      <p class="badges">
        <span class="badge badge-expansion">${card.expansion}</span>
        <span class="badge">${card.seriesName}</span>
      </p>
      <p class="weapon-name">${
        card.stage > 0
          ? shown.name + (shown.shield_name ? ` ＋ ${shown.shield_name}` : "")
          : `最終：${shown.name}`
      }</p>
      <p class="stage-label">${
        card.stage === 0
          ? "未着手"
          : card.stage === card.stageCount
            ? `完成（${card.stageInfo[card.stageCount - 1].label}）`
            : `${card.stageInfo[card.stage - 1].label}（${card.stage}/${card.stageCount}）`
      }</p>
      <button class="replica-toggle${card.replica ? " on" : ""}">${
        card.replica ? "✓ レプリカ所持" : "レプリカ未所持"
      }</button>${
        hasFirstNotes(card)
          ? `<button class="second-toggle${card.second ? " on" : ""}">${card.second ? "⇄ 2本目以降（初回素材なし）" : "⇄ 1本目（初回素材あり）"}</button>`
          : ""
      }
      <div class="evolution">${card.stageWeapons
        .map(
          (w, i) =>
            `<figure class="evo-item${i < card.stage ? " reached" : ""}${i === card.stage - 1 ? " current" : ""}" title="${w.name}"><img src="${window.PUBLIC_SAFE ? `static/job-icons/${card.job}.png` : w.icon || ""}" alt=""><figcaption>${i + 1}</figcaption></figure>`
        )
        .join('<span class="evo-arrow">›</span>')}</div>
      ${
        card.stage < card.stageCount
          ? `<p class="next-step">次：${card.stageInfo[card.stage].label}（IL${card.stageInfo[card.stage].ilvl || "-"}）${
              card.stageInfo[card.stage].cost || card.stageInfo[card.stage].item
                ? ` ― ${!card.second && card.stageInfo[card.stage].note === "1本目は無料" ? "無料（1本目）" : [card.stageInfo[card.stage].cost, card.stageInfo[card.stage].item].filter(Boolean).join(" → ")}${!card.second && isFirstNote(card.stageInfo[card.stage]) && card.stageInfo[card.stage].note !== "1本目は無料" ? `／${card.stageInfo[card.stage].note}` : ""}`
                : ""
            }</p>`
          : `<div class="next-step-spacer"></div><div class="complete-stamp-wrap"><img class="complete-red-stamp" src="static/complete-red-stamp.png" alt="COMPLETED"></div>`
      }
      ${totalsHtml(card)}
    </div>
    <div class="stage-rail"></div>`;

  section
    .querySelector(".replica-toggle")
    .addEventListener("click", () =>
      saveProgress(card, { replica: !card.replica })
    );
  const secondBtn = section.querySelector(".second-toggle");
  if (secondBtn) {
    secondBtn.addEventListener("click", () =>
      saveProgress(card, { second: !card.second })
    );
  }

  const rail = section.querySelector(".stage-rail");
  card.stageInfo.forEach((info, i) => {
    const n = i + 1;
    const btn = document.createElement("button");
    btn.className =
      "stage-btn" +
      (n <= card.stage ? " filled" : "") +
      (n === card.stage ? " current" : "");
    const freeFirst = !card.second && info.note === "1本目は無料";
    const req = freeFirst
      ? "無料（1本目）"
      : (info.cost || info.item
          ? `${info.cost || ""}${info.cost && info.item ? " → " : ""}${info.item || ""}`
          : info.note || "") +
        (!card.second && isFirstNote(info) && info.note !== "1本目は無料"
          ? `／${info.note}`
          : "");
    const weapon = card.stageWeapons[i];
    btn.innerHTML =
      `<span class="stage-btn-label">${n}. ${info.label}${info.ilvl ? `（IL${info.ilvl}）` : ""}</span>` +
      `<span class="stage-btn-weapon">${weapon.name}${weapon.shield_name ? `<br>${weapon.shield_name}` : ""}</span>` +
      (req ? `<span class="stage-btn-req">${req}</span>` : "");
    btn.addEventListener("click", () =>
      saveProgress(card, { stage: n === card.stage ? n - 1 : n })
    );
    rail.appendChild(btn);
  });
  return section;
}

function renderDetails() {
  detailsEl.innerHTML = "";
  for (const card of selectedCards()) {
    detailsEl.appendChild(detailPanel(card));
  }
}

const STORAGE_KEY = "ffxiv-relic-progress-v1";

function loadStoredProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function storeProgress() {
  const out = {};
  for (const card of Object.values(cardsData)) {
    if (card.stage > 0 || card.replica || card.second) {
      out[`${card.series}:${card.job}`] = { stage: card.stage, replica: card.replica, second: Boolean(card.second) };
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(out));
}

function refreshSummary() {
  const cards = Object.values(cardsData);
  const done = cards.filter((c) => c.stage === c.stageCount).length;
  const percent = Math.round((done / cards.length) * 1000) / 10;
  document.getElementById("progress-text").textContent =
    `完成 ${done} / ${cards.length}（${percent}%）`;
  document.getElementById("progress-fill").style.width = `${percent}%`;
  for (const seriesId of SERIES_ORDER) {
    const inSeries = cards.filter((c) => c.series === seriesId);
    const count = document.querySelector(`.matrix-count[data-series="${seriesId}"]`);
    if (count) {
      count.textContent = `${inSeries.filter((c) => c.stage === c.stageCount).length}/${inSeries.length}`;
    }
  }
}

async function saveProgress(card, changes) {
  if (changes.stage !== undefined) {
    card.stage = Math.max(0, Math.min(card.stageCount, changes.stage));
  }
  if (changes.replica !== undefined) card.replica = changes.replica;
  if (changes.second !== undefined) card.second = changes.second;
  storeProgress();
  renderDetails();
  renderMatrixCell(card);
  applyHighlight();
  refreshSummary();
}

function applyHighlight() {
  const allBtn = document.getElementById("all-btn");
  if (allBtn) {
    allBtn.classList.toggle(
      "active",
      hlSeries.size === SERIES_ORDER.length && hlJobs.size === JOB_ORDER.length
    );
  }
document.querySelectorAll(".series-head").forEach((b) => {
    b.classList.toggle("active", hlSeries.has(b.dataset.series));
  });
  document.querySelectorAll(".job-head").forEach((b) => {
    b.classList.toggle("active", hlJobs.has(b.dataset.job));
  });
  document.querySelectorAll(".matrix-cell[data-job]").forEach((cell) => {
    const inRow = hlSeries.size === 0 || hlSeries.has(cell.dataset.series);
    const inCol = hlJobs.size === 0 || hlJobs.has(cell.dataset.job);
    cell.classList.toggle("dim", !(inRow && inCol));
    cell.classList.toggle(
      "hl",
      Boolean(hlSeries.size || hlJobs.size) && inRow && inCol
    );
  });
  renderDetails();
}

document.getElementById("all-btn").addEventListener("click", () => {
  const allSelected =
    hlSeries.size === SERIES_ORDER.length && hlJobs.size === JOB_ORDER.length;
  hlSeries.clear();
  hlJobs.clear();
  if (!allSelected) {
    SERIES_ORDER.forEach((s) => hlSeries.add(s));
    JOB_ORDER.forEach((j) => hlJobs.add(j));
  }
  applyHighlight();
});

document.querySelectorAll(".series-head").forEach((b) => {
  b.addEventListener("click", () => {
    hlSeries.has(b.dataset.series)
      ? hlSeries.delete(b.dataset.series)
      : hlSeries.add(b.dataset.series);
    applyHighlight();
  });
});
document.querySelectorAll(".job-head").forEach((b) => {
  b.addEventListener("click", () => {
    hlJobs.has(b.dataset.job)
      ? hlJobs.delete(b.dataset.job)
      : hlJobs.add(b.dataset.job);
    applyHighlight();
  });
});

for (const cell of document.querySelectorAll(".matrix-cell[data-job]")) {
  cell.addEventListener("click", () => {
    hlSeries.clear();
    hlJobs.clear();
    hlSeries.add(cell.dataset.series);
    hlJobs.add(cell.dataset.job);
    document
      .querySelectorAll(".matrix-cell.selected")
      .forEach((c) => c.classList.remove("selected"));
    cell.classList.add("selected");
    applyHighlight();
    detailsEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

document
  .querySelectorAll(".matrix-cell.status-complete")
  .forEach(addSparkles);

// 起動時: ブラウザ保存の進捗を反映
(function initFromStorage() {
  const stored = loadStoredProgress();
  for (const [key, value] of Object.entries(stored)) {
    const card = cardsData[key];
    if (!card) continue;
    card.stage = Math.max(0, Math.min(card.stageCount, value.stage || 0));
    card.replica = Boolean(value.replica);
    card.second = Boolean(value.second);
    renderMatrixCell(card);
  }
  refreshSummary();
})();

document.getElementById("export-btn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(loadStoredProgress(), null, 2)], {
    type: "application/json",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "progress.json";
  a.click();
  URL.revokeObjectURL(a.href);
});

document.getElementById("import-input").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    location.reload();
  } catch {
    alert("読み込めへんかった… progress.json 形式のファイルか確認してな");
  }
});
