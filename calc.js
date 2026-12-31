'use strict';

(function (root) {
  const isNode = typeof module !== 'undefined' && module.exports;
  const kit = isNode ? require('./calc-kit.js') : root.CalculatorKit;
  const descriptor = isNode ? require('./calc-descriptor.js') : root.CalculatorDescriptor;

  // Canonical statutory metadata (R130/R196), mirrored from docs/LAW-SPEC.md & calc-descriptor.js.
  const LAW_META = Object.freeze({
    region: 'KR',
    jurisdiction: 'KR-National',
    taxYear: '2026',
    effectiveFrom: '2018-05-29',
    effectiveTo: '2026-12-31',
    reviewDue: '2027-01-01',
    authority: 'Ministry of Government Legislation (국가법령정보센터) / Ministry of Employment and Labor (고용노동부)',
    officialUrl: 'https://www.law.go.kr/법령/근로기준법/제60조',
    checkedAt: '2026-12-31',
    timeZone: 'Asia/Seoul'
  });

  if (!kit || !descriptor) {
    throw new Error('kr-annual-leave requires calc-kit.js and calc-descriptor.js before calc.js');
  }

  const engine = kit.createCalculatorEngine(descriptor);
  const DEFAULT_EVAL_DATE = LAW_META.effectiveTo;

  function parseISODate(str) {
    if (typeof str !== 'string') return null;
    const p = kit.parseStrictIsoDate(str);
    if (p.status !== 'ok') return null;
    return { y: p.value.year, m: p.value.month, d: p.value.day };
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

  function tenthsToNumber(val) {
    return Number(val) / 10;
  }

  // Korean Labor Standards Act Art. 60(1) & 60(4) evaluated via calculator-kit engine.
  function statutoryAnnualDays(completedYears) {
    const n = Number(completedYears);
    if (!Number.isFinite(n) || n < 1) return 0;
    const whole = Math.floor(n);
    if (whole > 100) return 25;
    const res = engine.evaluate(
      {
        joinDate: '2000-01-01',
        refDate: String(2000 + whole).padStart(4, '0') + '-01-01',
        basis: 'join',
        fiscalStartMonth: '1',
        usedDays: '0',
        dailyWage: '0',
        attendanceRatePct: '100',
        lowAttendanceFullMonths: '11',
        fiscalAligned: true
      },
      { evaluationDate: DEFAULT_EVAL_DATE }
    );
    return res.actionsAllowed ? Number(res.snapshot.outputs.joinCycleDays) : 0;
  }

  function computeTenure(join, ref) {
    const res = kit.computeCompletedTenure(formatISO(join), formatISO(ref), { feb29Policy: 'feb28' });
    if (res.status !== 'ok') {
      return { years: 0, months: 0, days: 0, totalDays: 0 };
    }
    return {
      years: Number(res.value.fullYears),
      months: Number(res.value.remMonths),
      days: Number(res.value.remDays),
      totalDays: daysBetween(join, ref)
    };
  }

  function computeFiscalCalendarFacts(join, ref, fiscalStartMonth) {
    const fm = Number(fiscalStartMonth);
    const startMonth = [1, 3, 4].includes(fm) ? fm : 1;
    const f0Year = join.m >= startMonth ? join.y : join.y - 1;
    const f0 = { y: f0Year, m: startMonth, d: 1 };
    const aligned = compareDate(join, f0) === 0;

    if (aligned) {
      return {
        startMonth,
        aligned: true,
        f0,
        f1: addYearsClamped(f0, 1),
        daysInF0: 365,
        workedDaysInF0: 0,
        monthlyBeforeF1: 0,
        monthlyFromF1: 0,
        fiscalCyclesCompleted: 0
      };
    }

    const f1 = addYearsClamped(f0, 1);
    let monthlyBeforeF1 = 0;
    let monthlyFromF1 = 0;
    for (let m = 1; m <= 11; m++) {
      const md = addMonthsClamped(join, m);
      if (compareDate(md, ref) > 0) break;
      if (compareDate(md, f1) < 0) monthlyBeforeF1++;
      else monthlyFromF1++;
    }

    const daysInF0 = daysBetween(f0, f1);
    const workedDaysInF0 = daysBetween(join, f1);

    let fiscalCyclesCompleted = 0;
    if (compareDate(f1, ref) <= 0) {
      fiscalCyclesCompleted = 1;
      let k = 2;
      while (k <= 100 && compareDate(addYearsClamped(f0, k), ref) <= 0) {
        fiscalCyclesCompleted = k;
        k++;
      }
    }

    return {
      startMonth,
      aligned: false,
      f0,
      f1,
      daysInF0,
      workedDaysInF0,
      monthlyBeforeF1,
      monthlyFromF1,
      fiscalCyclesCompleted
    };
  }

  function buildJoinSchedule(join, completedYears, monthlyEarned, attendanceMet, effectiveJoinCycleDays) {
    const schedule = [{
      step: 0,
      type: 'monthly',
      grantDate: formatISO(join),
      endDate: formatISO(addYearsClamped(join, 1)),
      annualDays: 0,
      monthlyDays: monthlyEarned,
      days: monthlyEarned
    }];

    for (let yr = 1; yr <= completedYears; yr++) {
      const days = (!attendanceMet && yr === completedYears)
        ? effectiveJoinCycleDays
        : statutoryAnnualDays(yr);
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
    return schedule;
  }

  function buildFiscalSchedule(join, facts, proRataDays, joinSchedule) {
    if (facts.aligned) {
      return joinSchedule.map(row => ({ ...row }));
    }

    const schedule = [{
      step: 0,
      type: 'fiscal-init',
      grantDate: formatISO(join),
      endDate: formatISO(facts.f1),
      annualDays: 0,
      monthlyDays: facts.monthlyBeforeF1,
      days: facts.monthlyBeforeF1
    }];

    if (facts.fiscalCyclesCompleted >= 1) {
      const firstFiscalDays = Math.round((proRataDays + facts.monthlyFromF1) * 10) / 10;
      schedule.push({
        step: 1,
        type: 'fiscal-prorata',
        grantDate: formatISO(facts.f1),
        endDate: formatISO(addYearsClamped(facts.f1, 1)),
        annualDays: proRataDays,
        monthlyDays: facts.monthlyFromF1,
        days: firstFiscalDays
      });

      for (let k = 2; k <= facts.fiscalCyclesCompleted; k++) {
        const fk = addYearsClamped(facts.f0, k);
        const fkNext = addYearsClamped(facts.f0, k + 1);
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
      }
    }

    return schedule;
  }

  function mapErrorCode(res) {
    if (res.reason === 'end-before-start') return 'refBeforeJoin';
    if (res.errorField === 'usedDays') return 'invalidUsedDays';
    if (res.errorField === 'dailyWage') return 'invalidDailyWage';
    if (res.errorField === 'attendanceRatePct') return 'invalidAttendance';
    if (res.errorField === 'lowAttendanceFullMonths') return 'invalidLowMonths';
    return 'invalidDate';
  }

  function calculateJoinDate(join, ref) {
    const res = calculateLeave({
      joinDate: formatISO(join),
      refDate: formatISO(ref),
      basis: 'join',
      fiscalStartMonth: '1',
      usedDays: '0',
      dailyWage: '0',
      attendanceRatePct: '100',
      lowAttendanceFullMonths: '11'
    });
    return res.valid ? res.join : null;
  }

  function calculateFiscalYear(join, ref, fiscalStartMonth = 1) {
    const res = calculateLeave({
      joinDate: formatISO(join),
      refDate: formatISO(ref),
      basis: 'fiscal',
      fiscalStartMonth: String(fiscalStartMonth),
      usedDays: '0',
      dailyWage: '0',
      attendanceRatePct: '100',
      lowAttendanceFullMonths: '11'
    });
    return res.valid ? res.fiscal : null;
  }

  function normalizeOptionalInput(val, fallback) {
    if (val === undefined || val === null) return fallback;
    if (typeof val === 'number') return Number.isFinite(val) ? String(val) : NaN;
    const s = String(val).trim();
    return s === '' ? fallback : s;
  }

  function calculateLeave(input, options = {}) {
    const now = options.now instanceof Date ? options.now : new Date();
    const joinRaw = typeof input?.joinDate === 'string' ? input.joinDate.trim() : input?.joinDate;
    const refRaw = typeof input?.refDate === 'string' ? input.refDate.trim() : input?.refDate;
    const join = parseISODate(joinRaw);
    const ref = parseISODate(refRaw);

    if (!join || !ref) {
      return {
        valid: false,
        error: 'invalidDate',
        errorField: !join ? 'joinDate' : 'refDate',
        reason: 'invalid-date',
        actionsAllowed: false,
        reviewNotice: kit.checkLawReviewDue(LAW_META, now)
      };
    }

    if (compareDate(ref, join) < 0) {
      return {
        valid: false,
        error: 'refBeforeJoin',
        errorField: 'refDate',
        reason: 'end-before-start',
        actionsAllowed: false,
        reviewNotice: kit.checkLawReviewDue(LAW_META, now)
      };
    }

    const fiscalMonthRaw = Number(input?.fiscalStartMonth || 1);
    const fiscalStartMonth = [1, 3, 4].includes(fiscalMonthRaw) ? fiscalMonthRaw : 1;
    const basis = input?.basis === 'fiscal' ? 'fiscal' : 'join';

    const usedDaysRaw = normalizeOptionalInput(input?.usedDays, '0');
    const dailyWageRaw = normalizeOptionalInput(input?.dailyWage, '0');
    const attendanceRaw = normalizeOptionalInput(input?.attendanceRatePct, '100');
    const lowMonthsRaw = normalizeOptionalInput(input?.lowAttendanceFullMonths, '11');

    const facts = computeFiscalCalendarFacts(join, ref, fiscalStartMonth);

    const engineRes = engine.evaluate(
      {
        joinDate: formatISO(join),
        refDate: formatISO(ref),
        basis,
        fiscalStartMonth: String(fiscalStartMonth),
        usedDays: usedDaysRaw,
        dailyWage: dailyWageRaw,
        attendanceRatePct: attendanceRaw,
        lowAttendanceFullMonths: lowMonthsRaw,
        fiscalAligned: facts.aligned,
        daysInF0: String(facts.daysInF0),
        workedDaysInF0: String(facts.workedDaysInF0),
        monthlyBeforeF1: String(facts.monthlyBeforeF1),
        monthlyFromF1: String(facts.monthlyFromF1),
        fiscalCyclesCompleted: String(facts.fiscalCyclesCompleted)
      },
      { evaluationDate: DEFAULT_EVAL_DATE, now }
    );

    if (!engineRes.actionsAllowed) {
      return {
        valid: false,
        error: mapErrorCode(engineRes),
        errorField: engineRes.errorField,
        reason: engineRes.reason,
        actionsAllowed: false,
        reviewNotice: engineRes.reviewNotice
      };
    }

    const out = engineRes.snapshot.outputs;
    const completedYears = Number(out.completedYears);
    const remMonths = Number(out.remMonths);
    const remDays = Number(out.remDays);
    const monthlyEarned = Number(out.joinMonthlyEarned);
    const attendanceMet = Boolean(out.attendanceMet);
    const joinCycleDays = Number(out.joinCycleDays);
    const joinCumulativeDays = tenthsToNumber(out.joinCumulativeTenths);
    const proRataDays = facts.aligned ? 0 : tenthsToNumber(out.proRataTenths);
    const fiscalCycleDays = tenthsToNumber(out.fiscalCycleTenths);
    const fiscalCumulativeDays = tenthsToNumber(out.fiscalCumulativeTenths);
    const activeCycleDays = tenthsToNumber(out.activeCycleTenths);
    const remainingDays = tenthsToNumber(out.remainingTenths);
    const overUsedDays = tenthsToNumber(out.overUsedTenths);
    const cashOutKRW = Number(out.cashOutKRW);
    const cumulativeDiff = tenthsToNumber(out.cumulativeDiffTenths);
    const favoredBasis = String(out.favoredBasis);

    const parsedUsed = kit.parseStrictInputNumber(String(usedDaysRaw), { digits: 1, decimal: '.', allowGrouping: false, signed: false });
    const usedDays = parsedUsed.status === 'ok' ? tenthsToNumber(parsedUsed.value) : 0;
    const parsedWage = kit.parseStrictInputNumber(String(dailyWageRaw), { digits: 0, decimal: '.', group: ',', allowGrouping: true, signed: false });
    const dailyWage = parsedWage.status === 'ok' ? Number(parsedWage.value) : 0;
    const parsedAtt = kit.parseStrictInputNumber(String(attendanceRaw), { digits: 1, decimal: '.', allowGrouping: false, signed: false });
    const attendanceRatePct = parsedAtt.status === 'ok' ? tenthsToNumber(parsedAtt.value) : 100;
    const lowAttendanceFullMonths = Number(lowMonthsRaw);

    const tenure = {
      years: completedYears,
      months: remMonths,
      days: remDays,
      totalDays: daysBetween(join, ref)
    };

    const joinSchedule = buildJoinSchedule(join, completedYears, monthlyEarned, attendanceMet, joinCycleDays);
    const fiscalSchedule = buildFiscalSchedule(join, facts, proRataDays, joinSchedule);

    const joinResult = {
      completedYears,
      monthlyEarned,
      currentCycleDays: joinCycleDays,
      cumulativeDays: joinCumulativeDays,
      attendanceMet,
      schedule: joinSchedule
    };

    const fiscalResult = facts.aligned
      ? {
          aligned: true,
          fiscalStartMonth,
          proRataDays: 0,
          currentCycleDays: fiscalCycleDays,
          cumulativeDays: fiscalCumulativeDays,
          schedule: fiscalSchedule
        }
      : {
          aligned: false,
          fiscalStartMonth,
          proRataDays,
          workedDaysInF0: facts.workedDaysInF0,
          daysInF0: facts.daysInF0,
          currentCycleDays: fiscalCycleDays,
          cumulativeDays: fiscalCumulativeDays,
          schedule: fiscalSchedule
        };

    return {
      valid: true,
      actionsAllowed: true,
      joinDate: formatISO(join),
      refDate: formatISO(ref),
      basis,
      fiscalStartMonth,
      usedDays,
      dailyWage,
      attendanceRatePct,
      lowAttendanceFullMonths,
      tenure,
      join: joinResult,
      fiscal: fiscalResult,
      activeCycleDays,
      remainingDays,
      overUsedDays,
      cashOutKRW,
      cumulativeDiff,
      favoredBasis,
      ruleSetId: engineRes.ruleSetId,
      reviewNotice: engineRes.reviewNotice,
      snapshot: engineRes.snapshot
    };
  }

  function checkReviewDue(now = new Date()) {
    return kit.checkLawReviewDue(LAW_META, now);
  }

  const api = {
    LAW_META,
    ENGINE_VERSION: kit.ENGINE_VERSION,
    descriptor,
    engine,
    parseISODate,
    formatISO,
    daysBetween,
    addMonthsClamped,
    addYearsClamped,
    statutoryAnnualDays,
    computeTenure,
    calculateJoinDate,
    calculateFiscalYear,
    calculateLeave,
    checkReviewDue
  };

  if (isNode) {
    module.exports = api;
  } else {
    root.KRAnnualLeaveCalc = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
