# LAW-SPEC: South Korea Statutory Annual Paid Leave (`kr-annual-leave`)

## 1. Metadata & Effective Window
- **App Slug**: `kr-annual-leave`
- **Jurisdiction**: South Korea (KR)
- **Statute / Scheme**: Labor Standards Act (*근로기준법*) Article 60 — Statutory Annual Paid Leave (1 day/month up to 11 days in year 1; 15 days from year 2; +1 day every 2 years from year 3 up to 25 days cap)
- **Active Law Window**: `2018-05-29` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: Integer days (and KRW for unused-leave allowance where applicable).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministry of Government Legislation (국가법령정보센터) | 근로기준법 제60조 (연차 유급휴가 — 1년 미만 11일, 1년 이상 15일, 3년 이상 매 2년 1일 가산, 최대 25일) | https://www.law.go.kr/법령/근로기준법/제60조 |
| S2 | Ministry of Employment and Labor (고용노동부 / MOEL) | 연차유급휴가 산정 기준 및 미사용 수당 안내 | https://www.moel.go.kr/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `completedYears` | integer | `>= 0` | `3` | Completed full years of continuous service. |
| `completedMonthsInFirstYear` | integer | `0..11` | `11` | Completed full-attendance months when `completedYears == 0` (max `11` days). |
| `attendanceRatePct` | number | `0..100` | `100` | Prior-year attendance rate (`>= 80%` required for full 15+ days; `< 80%` grants 1 day per full-attendance month). |

### 3.2 Core Statutory Constants (Labor Standards Act Art. 60)
1. **Under 1 Year (`completedYears == 0`, Art. 60(2))**: **`1` day per full-attendance month** (up to **`11` days**, S1).
2. **1+ Completed Years with `>= 80%` Attendance (Art. 60(1) & (4))**:
   - Base: **`15` days**.
   - Longevity add-on (starting at `completedYears >= 3`): **`+1` day for every 2 years** beyond year 1 (`floor((completedYears - 1) / 2)`).
   - Statutory maximum cap: **`25` days** (reached at `completedYears >= 21`, S1).

### 3.3 Exact Calculation Algorithm
```text
if completedYears == 0:
  annualLeaveDays = min(11, completedMonthsInFirstYear)
elif attendanceRatePct < 80:
  annualLeaveDays = min(11, completedMonthsInFirstYear)
else:
  addon = (completedYears >= 3) ? floor((completedYears - 1) / 2) : 0
  annualLeaveDays = min(25, 15 + addon)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Under 1 yr, 11 full months -> 11 days)**: `completedYears=0, completedMonthsInFirstYear=11, attendanceRatePct=100, annualLeaveDays=11` (S1).
2. **Case 2 (1 yr completed, >=80% attendance -> 15 days)**: `completedYears=1, completedMonthsInFirstYear=0, attendanceRatePct=100, annualLeaveDays=15` (S1).
3. **Case 3 (3 yrs completed -> 15 + 1 = 16 days)**: `completedYears=3, completedMonthsInFirstYear=0, attendanceRatePct=100, annualLeaveDays=16` (S1).
4. **Case 4 (5 yrs completed -> 15 + 2 = 17 days)**: `completedYears=5, completedMonthsInFirstYear=0, attendanceRatePct=100, annualLeaveDays=17` (S1).
5. **Case 5 (25 yrs completed -> capped at 25 days)**: `completedYears=25, completedMonthsInFirstYear=0, attendanceRatePct=100, annualLeaveDays=25` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Korean Labor Standards Act Art. 60 annual paid leave schedule (11d yr 1, 15d base, +1d/2yr from yr 3, 25d cap) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b5 | `verified-enacted-in-force` | Independent read-only audit vs `calc.js`: Labor Standards Act Art. 60 11d yr-1, 15d yr-1+, +1d/2yr longevity, and 25d cap all match (>=80% attendance assumption documented). | S1, S2 |
