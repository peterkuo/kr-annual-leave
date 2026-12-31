'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "kr-annual-leave",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "KR",
    "jurisdiction": "KR-National",
    "taxYear": "2026",
    "effectiveFrom": "2018-05-29",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Ministry of Government Legislation (국가법령정보센터) / Ministry of Employment and Labor (고용노동부)",
    "officialUrl": "https://www.law.go.kr/법령/근로기준법/제60조",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Seoul",
    "sources": [
      "Labor Standards Act (근로기준법) Article 60 — statutory annual paid leave (1 day/month up to 11d under 1 yr, 15d at 1 yr, +1d every 2 yrs from yr 3, capped at 25d)",
      "Ministry of Employment and Labor (고용노동부) — fiscal-year pro-rata grant administrative interpretation & unused-leave allowance"
    ],
    "exclusions": [
      "Workplaces with fewer than 5 regular employees, leave promotion notice (Art. 61), parental/unpaid leave special proration, and tax withholdings"
    ],
    "assumptions": [
      "Continuous employment at a 5+ employee workplace; >=80% prior-year attendance by default (configurable via attendanceRatePct)"
    ]
  },
  "ruleSets": [
    {
      "id": "kr-lsa-art60-2018-2026",
      "from": "2018-05-29",
      "toExclusive": "2027-01-01",
      "paramsRef": "kr2026"
    }
  ],
  "format": {
    "currency": "KRW",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "joinDate",
      "type": "date",
      "default": "2024-07-01",
      "privacy": "public",
      "required": true
    },
    {
      "id": "refDate",
      "type": "date",
      "default": "2026-12-26",
      "privacy": "public",
      "required": true
    },
    {
      "id": "basis",
      "type": "enum",
      "options": [
        "join",
        "fiscal"
      ],
      "default": "join",
      "privacy": "public",
      "required": true
    },
    {
      "id": "fiscalStartMonth",
      "type": "enum",
      "options": [
        "1",
        "3",
        "4"
      ],
      "default": "1",
      "privacy": "public",
      "required": true
    },
    {
      "id": "usedDays",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "3650",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "dailyWage",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0",
      "emptyValue": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": false
    },
    {
      "id": "attendanceRatePct",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "1000",
      "default": "100",
      "emptyValue": "100",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "lowAttendanceFullMonths",
      "type": "integer",
      "min": "0",
      "max": "11",
      "default": "11",
      "emptyValue": "11",
      "allowGrouping": false,
      "privacy": "private",
      "required": false
    },
    {
      "id": "fiscalAligned",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": false
    },
    {
      "id": "daysInF0",
      "type": "integer",
      "min": "1",
      "max": "366",
      "default": "366",
      "emptyValue": "366",
      "allowGrouping": false,
      "privacy": "public",
      "required": false
    },
    {
      "id": "workedDaysInF0",
      "type": "integer",
      "min": "0",
      "max": "366",
      "default": "184",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "public",
      "required": false
    },
    {
      "id": "monthlyBeforeF1",
      "type": "integer",
      "min": "0",
      "max": "11",
      "default": "5",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "public",
      "required": false
    },
    {
      "id": "monthlyFromF1",
      "type": "integer",
      "min": "0",
      "max": "11",
      "default": "6",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "public",
      "required": false
    },
    {
      "id": "fiscalCyclesCompleted",
      "type": "integer",
      "min": "0",
      "max": "100",
      "default": "2",
      "emptyValue": "0",
      "allowGrouping": false,
      "privacy": "public",
      "required": false
    }
  ],
  "params": {
    "kr2026": {
      "maxFirstYearMonthlyDays": "11",
      "baseAnnualLeaveDays": "15",
      "maxAnnualLeaveDays": "25",
      "longevityStartYears": "3",
      "longevityStepYears": "2",
      "longevityCapYearIndex": "20",
      "attendanceThresholdTenths": "800",
      "maxUsedDaysTenths": "3650",
      "maxDailyWageKrw": "1000000000",
      "maxFiscalYearDays": "366"
    }
  },
  "nodes": [
    {
      "id": "tenure",
      "op": "date.tenure",
      "args": [
        "$in.joinDate",
        "$in.refDate"
      ],
      "feb29Policy": "feb28",
      "errorField": "refDate"
    },
    {
      "id": "completedYears",
      "op": "math.add",
      "args": [
        "$n.tenure.fullYears",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "fullMonths",
      "op": "math.add",
      "args": [
        "$n.tenure.fullMonths",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "remMonths",
      "op": "math.add",
      "args": [
        "$n.tenure.remMonths",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "remDays",
      "op": "math.add",
      "args": [
        "$n.tenure.remDays",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "checkedUsedTenths",
      "op": "round.clamp",
      "args": [
        "$in.usedDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxUsedDaysTenths",
      "errorField": "usedDays"
    },
    {
      "id": "checkedDailyWage",
      "op": "round.clamp",
      "args": [
        "$in.dailyWage"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxDailyWageKrw",
      "errorField": "dailyWage"
    },
    {
      "id": "checkedAttendanceTenths",
      "op": "round.clamp",
      "args": [
        "$in.attendanceRatePct"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "1000"
      },
      "errorField": "attendanceRatePct"
    },
    {
      "id": "checkedLowAttMonths",
      "op": "round.clamp",
      "args": [
        "$in.lowAttendanceFullMonths"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxFirstYearMonthlyDays",
      "errorField": "lowAttendanceFullMonths"
    },
    {
      "id": "checkedDaysInF0",
      "op": "round.clamp",
      "args": [
        "$in.daysInF0"
      ],
      "hardMin": {
        "int": "1"
      },
      "hardMax": "$p.maxFiscalYearDays",
      "errorField": "daysInF0"
    },
    {
      "id": "checkedWorkedDaysInF0",
      "op": "round.clamp",
      "args": [
        "$in.workedDaysInF0"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$n.checkedDaysInF0",
      "errorField": "workedDaysInF0"
    },
    {
      "id": "joinMonthlyEarned",
      "op": "math.min",
      "args": [
        "$n.fullMonths",
        "$p.maxFirstYearMonthlyDays"
      ]
    },
    {
      "id": "hasFullYear",
      "op": "logic.gte",
      "args": [
        "$n.completedYears",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "attendanceMet",
      "op": "logic.gte",
      "args": [
        "$n.checkedAttendanceTenths",
        "$p.attendanceThresholdTenths"
      ]
    },
    {
      "id": "joinYearsMinus1",
      "op": "math.sub",
      "args": [
        "$n.completedYears",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "joinLongevityRaw",
      "op": "math.divRound",
      "args": [
        "$n.joinYearsMinus1",
        "$p.longevityStepYears"
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "isJoinYr3Plus",
      "op": "logic.gte",
      "args": [
        "$n.completedYears",
        "$p.longevityStartYears"
      ]
    },
    {
      "id": "joinLongevityAddon",
      "op": "logic.if",
      "args": [
        "$n.isJoinYr3Plus",
        "$n.joinLongevityRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "joinAnnualUncapped",
      "op": "math.add",
      "args": [
        "$p.baseAnnualLeaveDays",
        "$n.joinLongevityAddon"
      ]
    },
    {
      "id": "joinAnnualStatutory",
      "op": "math.min",
      "args": [
        "$n.joinAnnualUncapped",
        "$p.maxAnnualLeaveDays"
      ]
    },
    {
      "id": "joinFullAttendanceDays",
      "op": "logic.if",
      "args": [
        "$n.hasFullYear",
        "$n.joinAnnualStatutory",
        "$n.joinMonthlyEarned"
      ]
    },
    {
      "id": "joinCycleDays",
      "op": "logic.if",
      "args": [
        "$n.hasFullYear",
        {
          "int": "0"
        },
        "$n.joinMonthlyEarned"
      ]
    },
    {
      "id": "joinYear1PlusDays",
      "op": "logic.if",
      "args": [
        "$n.attendanceMet",
        "$n.joinAnnualStatutory",
        "$n.checkedLowAttMonths"
      ]
    },
    {
      "id": "effectiveJoinCycleDays",
      "op": "logic.if",
      "args": [
        "$n.hasFullYear",
        "$n.joinYear1PlusDays",
        "$n.joinCycleDays"
      ]
    },
    {
      "id": "effectiveJoinCycleTenths",
      "op": "math.mul",
      "args": [
        "$n.effectiveJoinCycleDays",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "jk",
      "op": "math.min",
      "args": [
        "$n.completedYears",
        "$p.longevityCapYearIndex"
      ]
    },
    {
      "id": "jm",
      "op": "math.divRound",
      "args": [
        "$n.jk",
        {
          "int": "2"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "jTwoM",
      "op": "math.mul",
      "args": [
        "$n.jm",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "jRem",
      "op": "math.sub",
      "args": [
        "$n.jk",
        "$n.jTwoM"
      ]
    },
    {
      "id": "jmMinus1",
      "op": "math.sub",
      "args": [
        "$n.jm",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "jEvenAddon",
      "op": "math.mul",
      "args": [
        "$n.jm",
        "$n.jmMinus1"
      ]
    },
    {
      "id": "jOddAddon",
      "op": "math.mul",
      "args": [
        "$n.jRem",
        "$n.jm"
      ]
    },
    {
      "id": "jAddonSum",
      "op": "math.add",
      "args": [
        "$n.jEvenAddon",
        "$n.jOddAddon"
      ]
    },
    {
      "id": "jBaseSum",
      "op": "math.mul",
      "args": [
        "$n.jk",
        "$p.baseAnnualLeaveDays"
      ]
    },
    {
      "id": "jExtraYearsRaw",
      "op": "math.sub",
      "args": [
        "$n.completedYears",
        "$p.longevityCapYearIndex"
      ]
    },
    {
      "id": "jExtraYears",
      "op": "math.max",
      "args": [
        "$n.jExtraYearsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "jExtraSum",
      "op": "math.mul",
      "args": [
        "$n.jExtraYears",
        "$p.maxAnnualLeaveDays"
      ]
    },
    {
      "id": "jBasePlusAddon",
      "op": "math.add",
      "args": [
        "$n.jBaseSum",
        "$n.jAddonSum"
      ]
    },
    {
      "id": "joinAnnualSum",
      "op": "math.add",
      "args": [
        "$n.jBasePlusAddon",
        "$n.jExtraSum"
      ]
    },
    {
      "id": "joinCumulativeDaysInt",
      "op": "math.add",
      "args": [
        "$n.joinMonthlyEarned",
        "$n.joinAnnualSum"
      ]
    },
    {
      "id": "joinCumulativeTenths",
      "op": "math.mul",
      "args": [
        "$n.joinCumulativeDaysInt",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "proRataTenths",
      "op": "math.mulDivRound",
      "args": [
        {
          "int": "150"
        },
        "$n.checkedWorkedDaysInF0",
        "$n.checkedDaysInF0"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyBeforeF1Tenths",
      "op": "math.mul",
      "args": [
        "$in.monthlyBeforeF1",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "monthlyFromF1Tenths",
      "op": "math.mul",
      "args": [
        "$in.monthlyFromF1",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "firstFiscalCycleTenths",
      "op": "math.add",
      "args": [
        "$n.proRataTenths",
        "$n.monthlyFromF1Tenths"
      ]
    },
    {
      "id": "fCyclesZero",
      "op": "logic.eq",
      "args": [
        "$in.fiscalCyclesCompleted",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "fCyclesOne",
      "op": "logic.eq",
      "args": [
        "$in.fiscalCyclesCompleted",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "fAnnualIdxRaw",
      "op": "math.sub",
      "args": [
        "$in.fiscalCyclesCompleted",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "fAnnualIdx",
      "op": "math.max",
      "args": [
        "$n.fAnnualIdxRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "fIdxMinus1",
      "op": "math.sub",
      "args": [
        "$n.fAnnualIdx",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "fLongevityRaw",
      "op": "math.divRound",
      "args": [
        "$n.fIdxMinus1",
        "$p.longevityStepYears"
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "isFiscalYr3Plus",
      "op": "logic.gte",
      "args": [
        "$n.fAnnualIdx",
        "$p.longevityStartYears"
      ]
    },
    {
      "id": "fLongevityAddon",
      "op": "logic.if",
      "args": [
        "$n.isFiscalYr3Plus",
        "$n.fLongevityRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "fAnnualUncapped",
      "op": "math.add",
      "args": [
        "$p.baseAnnualLeaveDays",
        "$n.fLongevityAddon"
      ]
    },
    {
      "id": "fAnnualCurrentDays",
      "op": "math.min",
      "args": [
        "$n.fAnnualUncapped",
        "$p.maxAnnualLeaveDays"
      ]
    },
    {
      "id": "fAnnualCurrentTenths",
      "op": "math.mul",
      "args": [
        "$n.fAnnualCurrentDays",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "fk",
      "op": "math.min",
      "args": [
        "$n.fAnnualIdx",
        "$p.longevityCapYearIndex"
      ]
    },
    {
      "id": "fm",
      "op": "math.divRound",
      "args": [
        "$n.fk",
        {
          "int": "2"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "fTwoM",
      "op": "math.mul",
      "args": [
        "$n.fm",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "fRem",
      "op": "math.sub",
      "args": [
        "$n.fk",
        "$n.fTwoM"
      ]
    },
    {
      "id": "fmMinus1",
      "op": "math.sub",
      "args": [
        "$n.fm",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "fEvenAddon",
      "op": "math.mul",
      "args": [
        "$n.fm",
        "$n.fmMinus1"
      ]
    },
    {
      "id": "fOddAddon",
      "op": "math.mul",
      "args": [
        "$n.fRem",
        "$n.fm"
      ]
    },
    {
      "id": "fAddonSum",
      "op": "math.add",
      "args": [
        "$n.fEvenAddon",
        "$n.fOddAddon"
      ]
    },
    {
      "id": "fBaseSum",
      "op": "math.mul",
      "args": [
        "$n.fk",
        "$p.baseAnnualLeaveDays"
      ]
    },
    {
      "id": "fExtraYearsRaw",
      "op": "math.sub",
      "args": [
        "$n.fAnnualIdx",
        "$p.longevityCapYearIndex"
      ]
    },
    {
      "id": "fExtraYears",
      "op": "math.max",
      "args": [
        "$n.fExtraYearsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "fExtraSum",
      "op": "math.mul",
      "args": [
        "$n.fExtraYears",
        "$p.maxAnnualLeaveDays"
      ]
    },
    {
      "id": "fBasePlusAddon",
      "op": "math.add",
      "args": [
        "$n.fBaseSum",
        "$n.fAddonSum"
      ]
    },
    {
      "id": "fAnnualSumDays",
      "op": "math.add",
      "args": [
        "$n.fBasePlusAddon",
        "$n.fExtraSum"
      ]
    },
    {
      "id": "fAnnualSumTenths",
      "op": "math.mul",
      "args": [
        "$n.fAnnualSumDays",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "fUnalignedCycleAfter0",
      "op": "logic.if",
      "args": [
        "$n.fCyclesOne",
        "$n.firstFiscalCycleTenths",
        "$n.fAnnualCurrentTenths"
      ]
    },
    {
      "id": "fUnalignedCycleTenths",
      "op": "logic.if",
      "args": [
        "$n.fCyclesZero",
        "$n.monthlyBeforeF1Tenths",
        "$n.fUnalignedCycleAfter0"
      ]
    },
    {
      "id": "fUnalignedCum1",
      "op": "math.add",
      "args": [
        "$n.monthlyBeforeF1Tenths",
        "$n.firstFiscalCycleTenths"
      ]
    },
    {
      "id": "fUnalignedCum2Plus",
      "op": "math.add",
      "args": [
        "$n.fUnalignedCum1",
        "$n.fAnnualSumTenths"
      ]
    },
    {
      "id": "fUnalignedCumAfter0",
      "op": "logic.if",
      "args": [
        "$n.fCyclesOne",
        "$n.fUnalignedCum1",
        "$n.fUnalignedCum2Plus"
      ]
    },
    {
      "id": "fUnalignedCumulativeTenths",
      "op": "logic.if",
      "args": [
        "$n.fCyclesZero",
        "$n.monthlyBeforeF1Tenths",
        "$n.fUnalignedCumAfter0"
      ]
    },
    {
      "id": "fiscalCycleTenths",
      "op": "logic.if",
      "args": [
        "$in.fiscalAligned",
        "$n.effectiveJoinCycleTenths",
        "$n.fUnalignedCycleTenths"
      ]
    },
    {
      "id": "fiscalCumulativeTenths",
      "op": "logic.if",
      "args": [
        "$in.fiscalAligned",
        "$n.joinCumulativeTenths",
        "$n.fUnalignedCumulativeTenths"
      ]
    },
    {
      "id": "isFiscalBasis",
      "op": "logic.eq",
      "args": [
        "$in.basis",
        {
          "literal": "fiscal"
        }
      ]
    },
    {
      "id": "activeCycleTenths",
      "op": "logic.if",
      "args": [
        "$n.isFiscalBasis",
        "$n.fiscalCycleTenths",
        "$n.effectiveJoinCycleTenths"
      ]
    },
    {
      "id": "rawRemainingTenths",
      "op": "math.sub",
      "args": [
        "$n.activeCycleTenths",
        "$n.checkedUsedTenths"
      ]
    },
    {
      "id": "remainingTenths",
      "op": "math.max",
      "args": [
        "$n.rawRemainingTenths",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawOverUsedTenths",
      "op": "math.sub",
      "args": [
        "$n.checkedUsedTenths",
        "$n.activeCycleTenths"
      ]
    },
    {
      "id": "overUsedTenths",
      "op": "math.max",
      "args": [
        "$n.rawOverUsedTenths",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "cashOutKRW",
      "op": "math.mulDivRound",
      "args": [
        "$n.remainingTenths",
        "$n.checkedDailyWage",
        {
          "int": "10"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "cumulativeDiffTenths",
      "op": "math.sub",
      "args": [
        "$n.joinCumulativeTenths",
        "$n.fiscalCumulativeTenths"
      ]
    },
    {
      "id": "joinIsHigher",
      "op": "logic.gt",
      "args": [
        "$n.cumulativeDiffTenths",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "fiscalIsHigher",
      "op": "logic.lt",
      "args": [
        "$n.cumulativeDiffTenths",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "favoredBasisAfterJoin",
      "op": "logic.if",
      "args": [
        "$n.fiscalIsHigher",
        {
          "literal": "fiscal"
        },
        {
          "literal": "tie"
        }
      ]
    },
    {
      "id": "favoredBasis",
      "op": "logic.if",
      "args": [
        "$n.joinIsHigher",
        {
          "literal": "join"
        },
        "$n.favoredBasisAfterJoin"
      ]
    }
  ],
  "outputs": [
    {
      "id": "completedYears",
      "ref": "$n.completedYears",
      "type": "integer",
      "unit": "years"
    },
    {
      "id": "fullMonths",
      "ref": "$n.fullMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "remMonths",
      "ref": "$n.remMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "remDays",
      "ref": "$n.remDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "attendanceMet",
      "ref": "$n.attendanceMet",
      "type": "boolean"
    },
    {
      "id": "joinMonthlyEarned",
      "ref": "$n.joinMonthlyEarned",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "joinCycleDays",
      "ref": "$n.effectiveJoinCycleDays",
      "type": "integer",
      "unit": "days"
    },
    {
      "id": "joinCycleTenths",
      "ref": "$n.effectiveJoinCycleTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "days"
    },
    {
      "id": "joinCumulativeTenths",
      "ref": "$n.joinCumulativeTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "days"
    },
    {
      "id": "proRataTenths",
      "ref": "$n.proRataTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "days"
    },
    {
      "id": "fiscalCycleTenths",
      "ref": "$n.fiscalCycleTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "days"
    },
    {
      "id": "fiscalCumulativeTenths",
      "ref": "$n.fiscalCumulativeTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "days"
    },
    {
      "id": "activeCycleTenths",
      "ref": "$n.activeCycleTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "days"
    },
    {
      "id": "remainingTenths",
      "ref": "$n.remainingTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "days"
    },
    {
      "id": "overUsedTenths",
      "ref": "$n.overUsedTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "days"
    },
    {
      "id": "cashOutKRW",
      "ref": "$n.cashOutKRW",
      "type": "money"
    },
    {
      "id": "cumulativeDiffTenths",
      "ref": "$n.cumulativeDiffTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "days"
    },
    {
      "id": "favoredBasis",
      "ref": "$n.favoredBasis",
      "type": "text"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "remainingTenths",
          "cashOutKRW",
          "joinCumulativeTenths",
          "fiscalCumulativeTenths"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "allowlist",
    "shareFields": [
      "joinDate",
      "refDate",
      "basis",
      "fiscalStartMonth"
    ],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "KR-LSA-ART60-UNDER1Y-11M",
      "KR-LSA-ART60-1Y-15D-POST2018",
      "KR-LSA-ART60-3Y-16D",
      "KR-LSA-ART60-5Y-17D",
      "KR-LSA-ART60-25Y-CAP25D",
      "KR-LSA-ART60-LOW-ATTENDANCE-UNDER80",
      "KR-MOEL-MIDYEAR-LEAP2024-PRORATA",
      "KR-LSA-ART60-FEB29-CLAMPED",
      "KR-LSA-ART60-SAME-DAY-ZERO",
      "KR-LSA-ART60-OVERUSED-CLAMP-ZERO"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "effectiveDenominator",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
