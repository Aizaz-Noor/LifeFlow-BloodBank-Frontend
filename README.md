# LifeFlow · Blood bank management (frontend)

The website for a local DBMS coursework project built with React, Express and Microsoft SQL Server. It follows a donation from collection and simulated screening to inventory, issue or discard. The public page shows stock counts and upcoming camps. Staff manage donors, patient visits and requests.

**Backend, SQL scripts and database guide:** [LifeFlow-BloodBank-Backend](https://github.com/Aizaz-Noor/LifeFlow-BloodBank-Backend)

![Staff overview showing blood groups, donation history and open requests](documentation/ui/overview.png)

[Home](documentation/ui/home.png) · [Full page](documentation/ui/public.png) · [About](documentation/ui/about.png) · [Donors](documentation/ui/donor-steps.png) · [Contact](documentation/ui/contact.png) · [Donor profile](documentation/ui/profile.png) · [Sign in](documentation/ui/signin.png) · [Donor registry](documentation/ui/registry.png) · [Dark mode](documentation/ui/night.png) · [Mobile dashboard](documentation/ui/mobile-overview.png) · [Mobile home](documentation/ui/home-phone.png)

## Run it

The data lives in SQL Server on your own computer, so the site needs the backend running locally. Clone both repositories into the same folder, set up the database as described in the backend README, then open **Start LifeFlow.cmd** in the backend folder and visit http://127.0.0.1:3100.

The [online copy](https://life-flow-blood-bank-frontend.vercel.app) shows the interface only. Stock counts and staff sign-in do not work there.

## Develop

```powershell
npm ci
```

```powershell
npm run dev
```

Vite proxies `/api` to the backend on port 3100. `npm test` checks the chart and export calculations. `npm run build` writes the files the backend serves.

## What to demonstrate

1. Select a month in the chart to see donation count and total volume. The frontend groups donation dates and fills empty months with zero.
2. Open a donor profile. Edit the phone or city and refresh. The SQL update leaves the blood group and history intact.
3. Record a donation, simulate a passing panel, then approve and issue a matching request. Compare the refreshed inventory with the Inventory view in SSMS.
4. Filter the registry and export the matching rows. Use Print / PDF and choose Save as PDF for a local report.

This student simulation uses fictional data and simplified rules. It is unsuitable for clinical use.

## Author

[Aizaz Noor](https://github.com/Aizaz-Noor) · aizaznoorkhuwaja@gmail.com
