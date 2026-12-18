# Storyboard: Acme Books Reports (example)

**Audience:** existing Acme Books owners · **Shown in:** in-app announcement and help centre · **Length:** about 40 s
**Viewer outcome:** An owner can open Reports, create one for a period, and export it as a PDF.
**Voice:** Eric `cjVigY5qzO86Huf0OWal` · **Music:** `plans/sample-reports/score.json`
**App:** `examples/sample-app` at `http://localhost:4173` (`npm run sample-app`)

## Chapters

| # | Tracker | Role | Toast |
|---|---|---|---|
| 1 | Open | Owner | Open Reports |
| 2 | Review | Owner | See every report |
| 3 | Create | Owner | Create a report |
| 4 | Share | Owner | Review and export |

## Bookends (animated)

- **Title:** logo, NEW FEATURE pill, "Reports". Three benefit cards pop in on "transactions", "clean" and "share", with a quick icon wiggle.
- **End:** three recap tiles with real-screen thumbnails pop in, then the end card with the logo.

## Beats

| Cue | Screen → breadcrumb | Action on word | Highlight |
|---|---|---|---|
| open | dashboard → Dashboard | click Reports in the menu ("Reports") | nav item, on "open" |
| list | reports → Reports | — | table ("Every"), status column ("status") |
| create | reports → new-report → new-report-filled → report | New report ("New"), type a name ("name"), period ("period"), Create ("Create") | "Name it", "Pick the period" |
| ready | report → Reports › Q4 Summary | — | Ready pill ("ready"), totals ("Totals"), monthly trend ("trends") |
| share | report | click Export PDF ("Export") | Export PDF |

## Capture

`npm run capture -- sample examples/sample-reports/capture.mjs`, then crop with `CROP_TOP=0`. The sandbox banner and chat bubble are hidden with `CAPTURE_HIDE_SELECTORS=.env-banner,.chat-bubble`, and the "Powered by VendorPay" badge with `hideBranding`.
