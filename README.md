# The Satyam Experience

**Systems in Motion** is my cinematic 3D portfolio. The interactive opening uses Three.js and React Three Fiber. The profile is also available as a reading view; the interface supports reduced motion and a lower rendering quality.

[Live portfolio](https://the-satyam-experience.vercel.app/)

## Run locally

Use Node.js 24 and npm. From this repository:

```sh
npm ci
npm test
npm run build
npm run dev -- --host 127.0.0.1
```

Open the loopback URL that Vite prints. Production output is in `dist/`.

## Featured work

- [Gold Contract Radar](https://github.com/satyamkr11/gold-contract-radar): original research backtester and local Streamlit dashboard. The supplied sample produced no completed trades; it is not evidence of profitability.
- [Customer Churn Prediction](https://github.com/satyamkr11/thiranex-task-2-predictive-modeling): ROC-AUC 0.8406 on 1,412 held-out IBM Telco records.
- [Retail Sales Prediction](https://github.com/satyamkr11/Thiranex_Task_4_Retail_Sales_Prediction): one-day-ahead MAE £11,660.56 versus £12,292.68 for a weekly baseline on 69 held-out dates.

The public release includes the restored cinematic source and current profile content, not personal documents, media, or local development history. Manrope and IBM Plex Mono font license notices are in `public/licenses/`.

## Deployments

Vercel builds production from "main" and creates a preview for pull requests. The production URL above stays the same.
