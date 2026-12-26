'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'kr-annual-leave.language';
const stateStorageKey = 'kr-annual-leave.state.v1';

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');

let toastTimer = 0;
let undoHandler = null;

function hideToast() {
  clearTimeout(toastTimer);
  toast.classList.remove('show');
  if (toastUndo) toastUndo.hidden = true;
  undoHandler = null;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showToast(message, durationMs = 1800, onUndo = null) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  undoHandler = typeof onUndo === 'function' ? onUndo : null;
  if (toastUndo) {
    const code = currentLang();
    toastUndo.textContent = messages[code].undoBtn;
    toastUndo.hidden = !undoHandler;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

if (toastUndo) {
  toastUndo.onclick = () => {
    const fn = undoHandler;
    hideToast();
    if (fn) fn();
  };
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}

el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) {
  language.add(new Option(text.name, code));
}

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

function oneYearAgoISO() {
  const now = new Date();
  now.setFullYear(now.getFullYear() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

function defaultState() {
  return {
    schemaVersion: 1,
    joinDate: oneYearAgoISO(),
    refDate: todayISO(),
    usedDays: '0',
    dailyWage: '',
    hourlyWage: '',
    monthlyWage: '',
    dailyHours: '8',
    basis: 'join',
    fiscalStartMonth: '1'
  };
}

let state = defaultState();

function loadSavedState() {
  try {
    const raw = localStorage.getItem(stateStorageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
    const base = defaultState();
    for (const key of Object.keys(base)) {
      if (typeof parsed[key] === 'string') base[key] = parsed[key];
    }
    if (base.basis !== 'fiscal') base.basis = 'join';
    if (!['1', '3', '4'].includes(base.fiscalStartMonth)) base.fiscalStartMonth = '1';
    state = base;
  } catch {}
}

function saveState() {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify(state));
  } catch {}
}

function syncInputsFromState() {
  el('joinDate').value = state.joinDate;
  el('refDate').value = state.refDate;
  el('usedDays').value = state.usedDays;
  el('dailyWage').value = state.dailyWage;
  el('hourlyWage').value = state.hourlyWage;
  el('monthlyWage').value = state.monthlyWage;
  el('dailyHours').value = state.dailyHours;
  el('fiscalStart').value = state.fiscalStartMonth;
  el('basisJoin').setAttribute('aria-pressed', state.basis === 'join' ? 'true' : 'false');
  el('basisFiscal').setAttribute('aria-pressed', state.basis === 'fiscal' ? 'true' : 'false');
  el('joinCompareBox').classList.toggle('is-active', state.basis === 'join');
  el('fiscalCompareBox').classList.toggle('is-active', state.basis === 'fiscal');
}

function fmtDays(n, unit) {
  const num = Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
  return num + unit;
}

function fmtKRW(n) {
  return '₩' + Math.round(n).toLocaleString('en-US');
}

function formatTpl(tpl, vars) {
  return String(tpl).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

let lastResult = null;

function renderCalculation() {
  const lang = currentLang();
  const t = messages[lang] || messages.en;
  const res = KRAnnualLeaveCalc.calculateLeave({
    joinDate: state.joinDate,
    refDate: state.refDate,
    usedDays: state.usedDays,
    dailyWage: state.dailyWage,
    basis: state.basis,
    fiscalStartMonth: state.fiscalStartMonth
  });
  lastResult = res;

  el('fiscalCardTitle').textContent = formatTpl(t.fiscalCardTitle, { month: state.fiscalStartMonth });

  const errEl = el('dateError');
  if (!res.valid) {
    errEl.textContent = res.error === 'refBeforeJoin' ? t.errRefBeforeJoin : t.errInvalidDate;
    errEl.hidden = false;
    el('tenureBadge').textContent = '';
    el('remainingDays').textContent = '—';
    el('remainingSub').textContent = '';
    el('cashOutAmount').textContent = '—';
    el('cashOutSub').textContent = '';
    el('joinCycleDays').textContent = '—';
    el('joinTotalDays').textContent = '—';
    el('fiscalCycleDays').textContent = '—';
    el('fiscalTotalDays').textContent = '—';
    el('compareCallout').textContent = '';
    el('compareCallout').classList.remove('is-diff');
    el('scheduleBody').replaceChildren();
    return;
  }

  errEl.hidden = true;
  const { tenure, join, fiscal } = res;
  el('tenureBadge').textContent = tenure.years < 1
    ? formatTpl(t.tenureUnder1, { m: tenure.months, d: tenure.days })
    : formatTpl(t.tenureOver1, { y: tenure.years, m: tenure.months, d: tenure.days });

  el('remainingDays').textContent = fmtDays(res.remainingDays, t.daysUnit);
  el('remainingSub').textContent = res.overUsedDays > 0
    ? formatTpl(t.overUsedNote, { over: res.overUsedDays })
    : formatTpl(t.formulaSummary, { earned: res.activeCycleDays, used: res.usedDays });

  if (res.dailyWage > 0) {
    el('cashOutAmount').textContent = fmtKRW(res.cashOutKRW);
    el('cashOutSub').textContent = formatTpl(t.cashOutSummary, {
      rem: res.remainingDays,
      wage: res.dailyWage.toLocaleString('en-US')
    });
  } else {
    el('cashOutAmount').textContent = '—';
    el('cashOutSub').textContent = t.noWageHint;
  }

  el('joinCycleDays').textContent = fmtDays(join.currentCycleDays, t.daysUnit);
  el('joinTotalDays').textContent = fmtDays(join.cumulativeDays, t.daysUnit);
  el('fiscalCycleDays').textContent = fmtDays(fiscal.currentCycleDays, t.daysUnit);
  el('fiscalTotalDays').textContent = fmtDays(fiscal.cumulativeDays, t.daysUnit);

  const callout = el('compareCallout');
  if (res.cumulativeDiff > 0) {
    callout.textContent = formatTpl(t.diffJoinHigher, { diff: res.cumulativeDiff });
    callout.classList.add('is-diff');
  } else if (res.cumulativeDiff < 0) {
    callout.textContent = formatTpl(t.diffFiscalHigher, { diff: Math.abs(res.cumulativeDiff) });
    callout.classList.add('is-diff');
  } else {
    callout.textContent = t.diffEqual;
    callout.classList.remove('is-diff');
  }

  renderSchedule(res, t);
}

function renderSchedule(res, t) {
  const tbody = el('scheduleBody');
  tbody.replaceChildren();
  const maxRows = Math.max(res.join.schedule.length, res.fiscal.schedule.length);
  for (let i = 0; i < maxRows; i++) {
    const jRow = res.join.schedule[i];
    const fRow = res.fiscal.schedule[i];
    const tr = document.createElement('tr');

    const tdStage = document.createElement('td');
    let label = '';
    if (i === 0) label = t.stepMonthly;
    else label = formatTpl(t.stepYearN, { n: i });
    tdStage.textContent = label;
    if (jRow || fRow) {
      const sub = document.createElement('small');
      sub.dir = 'ltr';
      sub.textContent = (jRow?.grantDate || '') + (fRow && fRow.grantDate !== jRow?.grantDate ? ' / ' + fRow.grantDate : '');
      tdStage.append(sub);
    }

    const tdJoin = document.createElement('td');
    tdJoin.dir = 'ltr';
    tdJoin.textContent = jRow ? fmtDays(jRow.days, t.daysUnit) : '—';

    const tdFiscal = document.createElement('td');
    tdFiscal.dir = 'ltr';
    if (fRow) {
      tdFiscal.textContent = fmtDays(fRow.days, t.daysUnit);
      if (fRow.type === 'fiscal-prorata') {
        const note = document.createElement('small');
        note.textContent = t.stepFiscalProRata;
        tdFiscal.append(note);
      }
    } else {
      tdFiscal.textContent = '—';
    }

    tr.append(tdStage, tdJoin, tdFiscal);
    tbody.append(tr);
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code] || messages.en;
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';

  for (const id of ['language', 'help', 'close']) {
    el(id).setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  // Safe static instructional HTML authored in locales.js (no user input)
  el('guideBasisBody').innerHTML = t.guideBasisBody;
  el('guideDisclaimerBody').innerHTML = t.guideDisclaimerBody;

  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'kr-annual-leave', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderCalculation();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });

el('help').onclick = () => dialog.showModal();

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    event.preventDefault();
    if (dialog.open) dialog.close();
    else dialog.showModal();
  }
});

// Input wiring
function onFieldChange(field, value) {
  state[field] = String(value);
  saveState();
  renderCalculation();
}

el('joinDate').addEventListener('input', e => onFieldChange('joinDate', e.target.value));
el('refDate').addEventListener('input', e => onFieldChange('refDate', e.target.value));
el('usedDays').addEventListener('input', e => onFieldChange('usedDays', e.target.value));
el('dailyWage').addEventListener('input', e => onFieldChange('dailyWage', e.target.value));
el('hourlyWage').addEventListener('input', e => { state.hourlyWage = e.target.value; saveState(); });
el('monthlyWage').addEventListener('input', e => { state.monthlyWage = e.target.value; saveState(); });
el('dailyHours').addEventListener('input', e => { state.dailyHours = e.target.value; saveState(); });
el('fiscalStart').addEventListener('change', e => onFieldChange('fiscalStartMonth', e.target.value));

el('usedMinus').onclick = () => {
  const cur = Math.max(0, Number(state.usedDays || 0));
  const next = Math.max(0, Math.round((cur - 0.5) * 10) / 10);
  state.usedDays = String(next);
  el('usedDays').value = state.usedDays;
  saveState();
  renderCalculation();
};

el('usedPlus').onclick = () => {
  const cur = Math.max(0, Number(state.usedDays || 0));
  const next = Math.min(365, Math.round((cur + 0.5) * 10) / 10);
  state.usedDays = String(next);
  el('usedDays').value = state.usedDays;
  saveState();
  renderCalculation();
};

el('basisJoin').onclick = () => {
  state.basis = 'join';
  syncInputsFromState();
  saveState();
  renderCalculation();
};

el('basisFiscal').onclick = () => {
  state.basis = 'fiscal';
  syncInputsFromState();
  saveState();
  renderCalculation();
};

el('applyHourlyBtn').onclick = () => {
  const hourly = Number(el('hourlyWage').value);
  const hours = Number(el('dailyHours').value || 8);
  if (!Number.isFinite(hourly) || hourly <= 0 || !Number.isFinite(hours) || hours <= 0) return;
  const daily = Math.round(hourly * hours);
  state.dailyWage = String(daily);
  el('dailyWage').value = state.dailyWage;
  saveState();
  renderCalculation();
  const t = messages[currentLang()] || messages.en;
  showToast(formatTpl(t.wageAppliedToast, { wage: daily.toLocaleString('en-US') }));
};

el('applyMonthlyBtn').onclick = () => {
  const monthly = Number(el('monthlyWage').value);
  const hours = Number(el('dailyHours').value || 8);
  if (!Number.isFinite(monthly) || monthly <= 0 || !Number.isFinite(hours) || hours <= 0) return;
  const daily = Math.round((monthly / 209) * hours);
  state.dailyWage = String(daily);
  el('dailyWage').value = state.dailyWage;
  saveState();
  renderCalculation();
  const t = messages[currentLang()] || messages.en;
  showToast(formatTpl(t.wageAppliedToast, { wage: daily.toLocaleString('en-US') }));
};

el('sampleBtn').onclick = () => {
  state = {
    schemaVersion: 1,
    joinDate: '2024-07-01',
    refDate: '2026-12-26',
    usedDays: '5',
    dailyWage: '120000',
    hourlyWage: '15000',
    monthlyWage: '3135000',
    dailyHours: '8',
    basis: 'join',
    fiscalStartMonth: '1'
  };
  syncInputsFromState();
  saveState();
  renderCalculation();
  const t = messages[currentLang()] || messages.en;
  showToast(t.sampleToast);
};

el('resetBtn').onclick = () => {
  const previous = { ...state };
  state = defaultState();
  syncInputsFromState();
  saveState();
  renderCalculation();
  const t = messages[currentLang()] || messages.en;
  showToast(t.resetToast, 4000, () => {
    state = previous;
    syncInputsFromState();
    saveState();
    renderCalculation();
    showToast(t.restoredToast);
  });
};

el('shareBtn').onclick = async () => {
  const lang = currentLang();
  const t = messages[lang] || messages.en;
  if (!lastResult || !lastResult.valid) {
    showToast(t.errInvalidDate);
    return;
  }
  const r = lastResult;
  const lines = [
    t.appTitle + ' (' + r.joinDate + ' ~ ' + r.refDate + ')',
    t.heroRemainingLabel + ': ' + fmtDays(r.remainingDays, t.daysUnit) +
      ' (' + formatTpl(t.formulaSummary, { earned: r.activeCycleDays, used: r.usedDays }) + ')',
    r.dailyWage > 0
      ? t.heroCashOutLabel + ': ' + fmtKRW(r.cashOutKRW) + ' (' + fmtKRW(r.dailyWage) + '/d)'
      : '',
    t.joinCardTitle + ': ' + fmtDays(r.join.currentCycleDays, t.daysUnit) +
      ' / ' + t.cumulativeLabel + ' ' + fmtDays(r.join.cumulativeDays, t.daysUnit),
    formatTpl(t.fiscalCardTitle, { month: r.fiscalStartMonth }) + ': ' + fmtDays(r.fiscal.currentCycleDays, t.daysUnit) +
      ' / ' + t.cumulativeLabel + ' ' + fmtDays(r.fiscal.cumulativeDays, t.daysUnit)
  ].filter(Boolean).join('\n');

  if (navigator.share) {
    try {
      await navigator.share({ title: t.appTitle, text: lines });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(lines);
    showToast(t.copiedToast);
  } catch {
    showToast(t.copyFailToast);
  }
};

// Apply URL hash parameters cleanly (non-PII calculation presets)
function applyHashParams() {
  if (!location.hash || location.hash.length < 2) return;
  const params = new URLSearchParams(location.hash.slice(1));
  const j = KRAnnualLeaveCalc.parseISODate(params.get('join'));
  const r = KRAnnualLeaveCalc.parseISODate(params.get('ref'));
  if (j) state.joinDate = KRAnnualLeaveCalc.formatISO(j);
  if (r) state.refDate = KRAnnualLeaveCalc.formatISO(r);
  if (params.get('basis') === 'fiscal') state.basis = 'fiscal';
  if (['1', '3', '4'].includes(params.get('fy'))) state.fiscalStartMonth = params.get('fy');
}

// Global escape hatch for unexpected runtime errors
window.addEventListener('error', () => {
  const errEl = el('dateError');
  if (errEl) {
    errEl.textContent = (messages[currentLang()] || messages.en).errInvalidDate;
    errEl.hidden = false;
  }
});

loadSavedState();
applyHashParams();
syncInputsFromState();
translate();
