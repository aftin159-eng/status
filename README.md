# Status

The public status page for the Aftin school portal. A GitHub Actions workflow
checks the portal every hour and publishes this page to GitHub Pages, so schools
can see whether the portal is up even when it is down.

- The portal address is the repository variable `LIVE_URL`.
- The check also times `/healthz`: over 3 seconds on two checks a minute apart
  fails the run (GitHub emails the owner) but the page still shows "up".
- Turn on Pages once: Settings > Pages > Source = "GitHub Actions".
- Source of the page and checker: `.github/workflows/uptime.yml`, `scripts/status-page.js`.
