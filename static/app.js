// マトリクス中心UI: 見出し（拡張・ジョブ）複数選択でハイライト＋詳細カード表示


// ---- i18n (JP / EN) ----
let LANG = new URLSearchParams(location.search).get("lang") || localStorage.getItem("ffxiv-relic-lang") || "ja";
if (LANG !== "en") LANG = "ja";
const EXPANSION_EN = {"新生":"ARR","蒼天":"HW","紅蓮":"SB","漆黒":"ShB","暁月":"EW","黄金":"DT"};
const SERIES_EN = {zodiac:"Zodiac Weapons",anima:"Anima Weapons",eureka:"Eureka Weapons",resistance:"Resistance Weapons",manderville:"Manderville Weapons",phantom:"Phantom Weapons"};
const JOB_EN = {PLD:"Paladin",WAR:"Warrior",DRK:"Dark Knight",GNB:"Gunbreaker",WHM:"White Mage",SCH:"Scholar",AST:"Astrologian",SGE:"Sage",MNK:"Monk",DRG:"Dragoon",NIN:"Ninja",SAM:"Samurai",RPR:"Reaper",VPR:"Viper",BRD:"Bard",MCH:"Machinist",DNC:"Dancer",BLM:"Black Mage",SMN:"Summoner",RDM:"Red Mage",PCT:"Pictomancer"};
const STAGE_EN = {
  zodiac:["Relic","Zenith","Atma","Animus","Novus","Nexus","Zodiac","Zeta"],
  anima:["Animated","Awoken","Anima","Hyperconductive","Reconditioned","Sharpened","Complete","Lux"],
  eureka:["Antiquated","Anemos","Pagos","Elemental","Pyros","Hydatos","Eureka","Physeos"],
  resistance:["Resistance","Augmented","Recollection","Law's Order","Augmented Law's Order","Blades"],
  manderville:["Manderville","Amazing","Majestic","Mandervillous"],
  phantom:["Penumbrae","Umbrae","Obscurum","Eclipticum","Occultum"],
};
const UI = {
  ja:{title:"⚔️ FF14 レリックウェポン進捗トラッカー",tab:"FF14 レリックウェポン進捗トラッカー",
    hint:"拡張・ジョブ見出しを押すと、その行・列のカードが全部出るで（複数選択可）。セル単体クリックでもOK",
    complete:"完成",replicaOn:"✓ レプリカ所持",replicaOff:"レプリカ未所持",
    secondOn:"⇄ 2本目以降（初回素材なし）",secondOff:"⇄ 1本目（初回素材あり）",
    notStarted:"未着手",done:"完成",final:"最終：",next:"次：",freeFirst:"無料（1本目）",
    totals:"全工程の必要素材",totalsSecond:"2本目以降",totalsFirst:"1本目・初回素材込み",totalsOne:"1本分",remaining:"残り"},
  en:{title:"⚔️ FF14 Relic Weapon Progress Tracker",tab:"FF14 Relic Weapon Progress Tracker",
    hint:"Click an expansion or job heading to show all its cards (multi-select). Single cells work too.",
    complete:"Complete",replicaOn:"✓ Replica owned",replicaOff:"Replica not owned",
    secondOn:"⇄ 2nd+ weapon (no first-time materials)",secondOff:"⇄ 1st weapon (first-time materials)",
    notStarted:"Not started",done:"Complete",final:"Final: ",next:"Next: ",freeFirst:"Free (first weapon)",
    totals:"Materials for all stages",totalsSecond:"2nd+ weapon",totalsFirst:"1st weapon, incl. first-time materials",totalsOne:"per weapon",remaining:"remaining"},
};
const t = () => UI[LANG];
const stageLabel = (card,i) => LANG==="en" ? (STAGE_EN[card.series]?.[i] || card.stageInfo[i].label) : card.stageInfo[i].label;
const weaponName = (w) => LANG==="en" ? (w.name_en || w.name) : w.name;
const shieldName = (w) => LANG==="en" ? (w.shield_name_en || w.shield_name) : w.shield_name;
const reqField = (info,k) => LANG==="en" ? (info[k+"_en"] || info[k]) : info[k];

function applyLang() {
  document.documentElement.lang = LANG;
  document.title = t().tab;
  document.getElementById("page-title").textContent = t().title;
  document.getElementById("matrix-hint").textContent = t().hint;
  document.getElementById("lang-ja").classList.toggle("on", LANG==="ja");
  document.getElementById("lang-en").classList.toggle("on", LANG==="en");
  const pt = document.getElementById("progress-text");
  pt.textContent = pt.textContent.replace(/^(完成|Complete)/, t().complete);
  document.querySelectorAll(".series-head").forEach((b) => {
    const count = b.querySelector(".matrix-count");
    const exp = b.closest("th").dataset.expansion;
    b.firstChild.textContent = (LANG==="en" ? EXPANSION_EN[exp] : exp) + "\n";
    b.title = LANG==="en" ? SERIES_EN[b.dataset.series] : b.title;
  });
  document.querySelectorAll(".job-head").forEach((b) => {
    b.querySelector("span").textContent = LANG==="en" ? b.dataset.job : b.querySelector("span").dataset.kanji || b.querySelector("span").textContent;
    if (LANG==="en") b.title = JOB_EN[b.dataset.job];
  });
  const expBtn = document.getElementById("export-btn");
  if (expBtn) expBtn.textContent = LANG==="en" ? "Export progress" : "進捗をエクスポート";
  const impLabel = document.querySelector(".import-label");
  if (impLabel) impLabel.firstChild.textContent = LANG==="en" ? "Import progress" : "進捗をインポート";
  const note = document.querySelector(".data-tools-note");
  if (note) note.textContent = LANG==="en" ? "Compatible with the local version's data/progress.json" : "ローカル版の data/progress.json と互換です";
  const footer = document.getElementById("page-footer");
  if (footer) {
    const ps = footer.querySelectorAll("p");
    if (ps[0]) ps[0].textContent = LANG==="en"
      ? "Weapon names/icons: XIVAPI / FFXIV Community Wiki, job icons: official Fan Kit (non-commercial) / Progress is saved in this browser (no login required)"
      : "武器名・アイコン: XIVAPI / FFXIV Community Wiki、ジョブアイコン: 公式ファンキット（非商用）／ 進捗はこのブラウザに保存（ログイン不要）";
    if (ps[2]) ps[2].textContent = LANG==="en"
      ? "This is an unofficial fan-made site and is not affiliated with Square Enix."
      : "本サイトは非公式のファンメイドであり、Square Enix とは関係ありません。";
  }
  renderDetails();
}
document.querySelectorAll(".job-head span").forEach((sp) => { sp.dataset.kanji = sp.textContent; });
document.getElementById("lang-ja").addEventListener("click", () => { LANG="ja"; localStorage.setItem("ffxiv-relic-lang","ja"); applyLang(); });
document.getElementById("lang-en").addEventListener("click", () => { LANG="en"; localStorage.setItem("ffxiv-relic-lang","en"); applyLang(); });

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
    const costText = reqField(info,"cost");
    if (costText && !freeFirst) {
      for (const part of costText.split(" / ")) {
        const m = part.match(/^(.+?)\s*(約|~)?([\d,]+)$/);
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
    const itemText = reqField(info,"item");
    if (itemText && !freeFirst) {
      for (const part of itemText.split(" / ")) {
        items.push({ text: part.trim(), done, stage: i + 1 });
      }
    }
    if (!card.second && isFirstNote(info) && info.note !== "1本目は無料") {
      items.push({ text: reqField(info,"note"), done, stage: i + 1 });
    }
  });
  const currencyChips = [...currencies.entries()]
    .map(
      ([name, v]) =>
        `<span class="total-chip">${name} ${v.approx ? (LANG==="en" ? "~" : "約") : ""}${v.total.toLocaleString()}${
          v.remaining !== v.total ? LANG==="en" ? ` (${t().remaining} ${v.remaining.toLocaleString()})` : `（残り ${v.remaining.toLocaleString()}）` : ""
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
    <p class="totals-title">${t().totals} (${hasFirstNotes(card) ? (card.second ? t().totalsSecond : t().totalsFirst) : t().totalsOne})</p>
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
      <h2>${LANG==="en" ? JOB_EN[card.job] : card.jobName} ${card.job}</h2>
      <p class="badges">
        <span class="badge badge-expansion">${LANG==="en" ? EXPANSION_EN[card.expansion] : card.expansion}</span>
        <span class="badge">${LANG==="en" ? SERIES_EN[card.series] : card.seriesName}</span>
      </p>
      <p class="weapon-name">${
        card.stage > 0
          ? weaponName(shown) + (shown.shield_name ? ` + ${shieldName(shown)}` : "")
          : `${t().final}${weaponName(shown)}`
      }</p>
      <p class="stage-label">${
        card.stage === 0
          ? t().notStarted
          : card.stage === card.stageCount
            ? `${t().done} (${stageLabel(card, card.stageCount - 1)})`
            : `${stageLabel(card, card.stage - 1)} (${card.stage}/${card.stageCount})`
      }</p>
      <button class="replica-toggle${card.replica ? " on" : ""}">${
        card.replica ? t().replicaOn : t().replicaOff
      }</button>${
        hasFirstNotes(card)
          ? `<button class="second-toggle${card.second ? " on" : ""}">${card.second ? t().secondOn : t().secondOff}</button>`
          : ""
      }
      <div class="evolution">${card.stageWeapons
        .map(
          (w, i) =>
            `<figure class="evo-item${i < card.stage ? " reached" : ""}${i === card.stage - 1 ? " current" : ""}" title="${weaponName(w)}"><img src="${window.PUBLIC_SAFE ? `static/job-icons/${card.job}.png` : w.icon || ""}" alt=""><figcaption>${i + 1}</figcaption></figure>`
        )
        .join('<span class="evo-arrow">›</span>')}</div>
      ${
        card.stage < card.stageCount
          ? `<p class="next-step">${t().next}${stageLabel(card, card.stage)} (IL${card.stageInfo[card.stage].ilvl || "-"})${
              card.stageInfo[card.stage].cost || card.stageInfo[card.stage].item
                ? ` - ${!card.second && card.stageInfo[card.stage].note === "1本目は無料" ? t().freeFirst : [reqField(card.stageInfo[card.stage],"cost"), reqField(card.stageInfo[card.stage],"item")].filter(Boolean).join(" → ")}${!card.second && isFirstNote(card.stageInfo[card.stage]) && card.stageInfo[card.stage].note !== "1本目は無料" ? ` / ${reqField(card.stageInfo[card.stage],"note")}` : ""}`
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
    const costT = reqField(info,"cost"), itemT = reqField(info,"item"), noteT = reqField(info,"note");
    const req = freeFirst
      ? t().freeFirst
      : (costT || itemT
          ? `${costT || ""}${costT && itemT ? " → " : ""}${itemT || ""}`
          : noteT || "") +
        (!card.second && isFirstNote(info) && info.note !== "1本目は無料"
          ? ` / ${noteT}`
          : "");
    const weapon = card.stageWeapons[i];
    btn.innerHTML =
      `<span class="stage-btn-label">${n}. ${stageLabel(card,i)}${info.ilvl ? ` (IL${info.ilvl})` : ""}</span>` +
      `<span class="stage-btn-weapon">${weaponName(weapon)}${weapon.shield_name ? `<br>${shieldName(weapon)}` : ""}</span>` +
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
    `${t().complete} ${done} / ${cards.length} (${percent}%)`;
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


applyLang();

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
