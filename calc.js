'use strict';

(function (root) {
  function parseISODate(str) {
    if (typeof str !== 'string') return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
    if (!m) return null;
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    const dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
      return null;
    }
    return { y, m: mo, d };
  }

  function formatISO(date) {
    return (
      String(date.y).padStart(4, '0') + '-' +
      String(date.m).padStart(2, '0') + '-' +
      String(date.d).padStart(2, '0')
    );
  }

  function toUTC(date) {
    return Date.UTC(date.y, date.m - 1, date.d);
  }

  function daysBetween(a, b) {
    return Math.round((toUTC(b) - toUTC(a)) / 86400000);
  }

  function daysInMonth(y, m) {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  function compareDate(a, b) {
    if (a.y !== b.y) return a.y < b.y ? -1 : 1;
    if (a.m !== b.m) return a.m < b.m ? -1 : 1;
    if (a.d !== b.d) return a.d < b.d ? -1 : 1;
    return 0;
  }

  function addMonthsClamped(date, months) {
    const totalMonths = (date.y * 12 + (date.m - 1)) + months;
    const y = Math.floor(totalMonths / 12);
    const m = (totalMonths % 12) + 1;
    const d = Math.min(date.d, daysInMonth(y, m));
    return { y, m, d };
  }

  function addYearsClamped(date, years) {
    const y = date.y + years;
    const d = Math.min(date.d, daysInMonth(y, date.m));
    return { y, m: date.m, d };
  }

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  // Korean Labor Standards Act Art. 60(1) & 60(4):
  // 15 days after 1 year, +1 day every 2 years exceeding 1 year, capped at 25 days.
  function statutoryAnnualDays(completedYears) {
    if (completedYears < 1) return 0;
    return Math.min(25, 15 + Math.floor((completedYears - 1) / 2));
  }

  function computeTenure(join, ref) {
    let years = 0;
    while (compareDate(addYearsClamped(join, years + 1), ref) <= 0) {
      years++;
    }
    const afterYears = addYearsClamped(join, years);
    let months = 0;
    while (compareDate(addMonthsClamped(afterYears, months + 1), ref) <= 0) {
      months++;
    }
    const afterMonths = addMonthsClamped(afterYears, months);
    const days = daysBetween(afterMonths, ref);
    const totalDays = daysBetween(join, ref);
    return { years, months, days, totalDays };
  }

  function calculateJoinDate(join, ref) {
    let completedYears = 0;
    while (compareDate(addYearsClamped(join, completedYears + 1), ref) <= 0) {
      completedYears++;
    }

    let monthlyEarned = 0;
    for (let m = 1; m <= 11; m++) {
      if (compareDate(addMonthsClamped(join, m), ref) <= 0) {
        monthlyEarned++;
      } else {
        break;
      }
    }

    const schedule = [];
    schedule.push({
      step: 0,
      type: 'monthly',
      grantDate: formatISO(join),
      endDate: formatISO(addYearsClamped(join, 1)),
      annualDays: 0,
      monthlyDays: monthlyEarned,
      days: monthlyEarned
    });

    let annualSum = 0;
    for (let yr = 1; yr <= completedYears; yr++) {
      const days = statutoryAnnualDays(yr);
      annualSum += days;
      schedule.push({
        step: yr,
        type: 'annual',
        grantDate: formatISO(addYearsClamped(join, yr)),
        endDate: formatISO(addYearsClamped(join, yr + 1)),
        annualDays: days,
        monthlyDays: 0,
        days
      });
    }

    const currentCycleDays = completedYears === 0 ? monthlyEarned : statutoryAnnualDays(completedYears);
    const cumulativeDays = monthlyEarned + annualSum;

    return {
      completedYears,
      monthlyEarned,
      currentCycleDays,
      cumulativeDays,
      schedule
    };
  }

  function calculateFiscalYear(join, ref, fiscalStartMonth = 1) {
    const fm = Number(fiscalStartMonth);
    const startMonth = Number.isInteger(fm) && fm >= 1 && fm <= 12 ? fm : 1;
    const f0Year = join.m >= startMonth ? join.y : join.y - 1;
    const f0 = { y: f0Year, m: startMonth, d: 1 };
    const aligned = compareDate(join, f0) === 0;

    if (aligned) {
      const jd = calculateJoinDate(join, ref);
      return {
        aligned: true,
        fiscalStartMonth: startMonth,
        proRataDays: 0,
        currentCycleDays: jd.currentCycleDays,
        cumulativeDays: jd.cumulativeDays,
        schedule: jd.schedule.map(row => ({ ...row }))
      };
    }

    const f1 = addYearsClamped(f0, 1);
    const schedule = [];

    let monthlyBeforeF1 = 0;
    let monthlyFromF1 = 0;
    for (let m = 1; m <= 11; m++) {
      const md = addMonthsClamped(join, m);
      if (compareDate(md, ref) > 0) break;
      if (compareDate(md, f1) < 0) monthlyBeforeF1++;
      else monthlyFromF1++;
    }

    schedule.push({
      step: 0,
      type: 'fiscal-init',
      grantDate: formatISO(join),
      endDate: formatISO(f1),
      annualDays: 0,
      monthlyDays: monthlyBeforeF1,
      days: monthlyBeforeF1
    });

    const daysInF0 = daysBetween(f0, f1);
    const workedDaysInF0 = daysBetween(join, f1);
    const proRataDays = round1(15 * (workedDaysInF0 / daysInF0));

    let currentCycleDays = monthlyBeforeF1;
    let cumulativeDays = monthlyBeforeF1;

    if (compareDate(f1, ref) <= 0) {
      const f2 = addYearsClamped(f1, 1);
      const firstFiscalDays = round1(proRataDays + monthlyFromF1);
      schedule.push({
        step: 1,
        type: 'fiscal-prorata',
        grantDate: formatISO(f1),
        endDate: formatISO(f2),
        annualDays: proRataDays,
        monthlyDays: monthlyFromF1,
        days: firstFiscalDays
      });
      currentCycleDays = firstFiscalDays;
      cumulativeDays = round1(cumulativeDays + firstFiscalDays);

      let k = 2;
      while (true) {
        const fk = addYearsClamped(f0, k);
        if (compareDate(fk, ref) > 0) break;
        const fkNext = addYearsClamped(f0, k + 1);
        const days = statutoryAnnualDays(k - 1);
        schedule.push({
          step: k,
          type: 'fiscal-annual',
          grantDate: formatISO(fk),
          endDate: formatISO(fkNext),
          annualDays: days,
          monthlyDays: 0,
          days
        });
        currentCycleDays = days;
        cumulativeDays = round1(cumulativeDays + days);
        k++;
      }
    }

    return {
      aligned: false,
      fiscalStartMonth: startMonth,
      proRataDays,
      workedDaysInF0,
      daysInF0,
      currentCycleDays,
      cumulativeDays,
      schedule
    };
  }

  function calculateLeave(input) {
    const join = parseISODate(input?.joinDate);
    const ref = parseISODate(input?.refDate);
    if (!join || !ref) {
      return { valid: false, error: 'invalidDate' };
    }
    if (compareDate(ref, join) < 0) {
      return { valid: false, error: 'refBeforeJoin' };
    }

    const fiscalMonth = Number(input?.fiscalStartMonth || 1);
    const basis = input?.basis === 'fiscal' ? 'fiscal' : 'join';
    const usedRaw = Number(input?.usedDays ?? 0);
    const usedDays = Number.isFinite(usedRaw) && usedRaw >= 0 ? round1(usedRaw) : 0;
    const wageRaw = Number(input?.dailyWage ?? 0);
    const dailyWage = Number.isFinite(wageRaw) && wageRaw > 0 ? Math.round(wageRaw) : 0;

    const tenure = computeTenure(join, ref);
    const joinResult = calculateJoinDate(join, ref);
    const fiscalResult = calculateFiscalYear(join, ref, fiscalMonth);

    const active = basis === 'fiscal' ? fiscalResult : joinResult;
    const remainingDays = Math.max(0, round1(active.currentCycleDays - usedDays));
    const overUsedDays = usedDays > active.currentCycleDays ? round1(usedDays - active.currentCycleDays) : 0;
    const cashOutKRW = dailyWage > 0 ? Math.round(remainingDays * dailyWage) : 0;
    const cumulativeDiff = round1(joinResult.cumulativeDays - fiscalResult.cumulativeDays);

    return {
      valid: true,
      joinDate: formatISO(join),
      refDate: formatISO(ref),
      basis,
      fiscalStartMonth: fiscalResult.fiscalStartMonth,
      usedDays,
      dailyWage,
      tenure,
      join: joinResult,
      fiscal: fiscalResult,
      activeCycleDays: active.currentCycleDays,
      remainingDays,
      overUsedDays,
      cashOutKRW,
      cumulativeDiff
    };
  }

  const api = {
    parseISODate,
    formatISO,
    daysBetween,
    addMonthsClamped,
    addYearsClamped,
    statutoryAnnualDays,
    computeTenure,
    calculateJoinDate,
    calculateFiscalYear,
    calculateLeave
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.KRAnnualLeaveCalc = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
