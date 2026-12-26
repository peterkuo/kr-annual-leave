# Korea Annual Leave Calc (`kr-annual-leave`)

> **Region scope: South Korea (`KR`)** — Statutory annual paid leave & unused leave cash-out calculator based on the Korean Labor Standards Act Article 60 (근로기준법 제60조).
> [Live App](https://peterkuo.github.io/kr-annual-leave/) · [Public Directory](https://peterkuo.github.io/webApps/)

A 100% client-side, zero-upload offline Web App for iPhone, iPad, Android, and desktop browsers. Compare the statutory **Join-Date method (입사일 기준)** against the **Fiscal-Year method (회계연도 기준)** side by side, inspect year-by-year accruals, convert hourly or monthly ordinary wages into a daily ordinary wage, and estimate unused annual leave cash-out in KRW.

## Features

- **Statutory rules (Art. 60)**: 1 day per full month under 1 year (up to 11 days, not deducted from Year 1's 15 days), 15 days upon completing 1 year, and +1 day every 2 years from Year 3 onward up to 25 days.
- **Join-Date vs Fiscal-Year comparison**: Calculates first-year pro-rata grant (`15 × days worked / year days`) plus remaining Year-1 monthly days, and highlights any cumulative shortfall owed on exit.
- **Cash-out & wage helper**: Enter daily ordinary wage directly or convert from hourly wage (`hourly × daily hours`) or monthly ordinary wage (`monthly ÷ 209 × daily hours`).
- **Offline-first & private**: Zero network requests for calculations, zero external CDN dependencies, and a standalone `offline.html` download (`Ctrl+S` / `⌘S`).
- **Disclaimer**: Calculations are provided locally for reference only and do not constitute formal legal, labor, or tax advice.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/kr-annual-leave/`. The request uses a fixed title and a random cache buster, excluding URL parameters, fragments, and user inputs. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release on open or reload. An installed app keeps a separate copy and updates only via **? → Check for updates and install**.

With the page focused, press `Ctrl+S`, `⌘S`, or tap **? → Download offline HTML** to save a self-contained single-file HTML snapshot.

## Development

Use Node.js 22.15+ or 24+ and Git from the project root.

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/smoke.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
