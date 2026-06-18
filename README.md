# MyNormalBP: Normal Blood Pressure & Pulse Range Checker

MyNormalBP is a comprehensive tool designed to help users understand their cardiovascular health in context. By utilizing validated clinical datasets (NHANES, AAP 2017), it provides personalized estimates for healthy blood pressure and resting pulse ranges across the human lifespan (ages 0-100).

## 🚀 Key Features

- **Personalized Estimations:** Cross-references age, sex, height, and weight to provide data-driven vitals benchmarks.
- **Full Lifespan Support:** Dedicated models for neonates, infants, children, and adults.
- **Clinical Accuracy:** Uses NHANES regression models for adults and AAP 2017 percentile logic for children.
- **Transparency:** Detailed source logs and clinical audit documentation.
- **Privacy Focused:** No personal health data is stored or sold.

## 🛠️ Tech Stack

- **Framework:** [Astro](https://astro.build)
- **UI Components:** [Svelte](https://svelte.dev)
- **Styling:** Vanilla CSS (inspired by Geist design language)
- **Engine:** Custom TypeScript-based estimation logic (`src/utils/bp-engine`)

## 🧞 Commands

| Command | Action |
| :--- | :--- |
| `npm install` | Installs dependencies |
| `npm run dev` | Starts local dev server at `localhost:4321` |
| `npm run build` | Build your production site to `./dist/` |
| `npm run preview` | Preview your build locally with Wrangler |
| `npm run deploy` | Build and deploy to Cloudflare Workers |

## ⚖️ Medical Disclaimer

Cardiovascular health is complex and individualized. The estimations provided by MyNormalBP are for educational context only and should never replace the expert diagnostic judgment of a primary care physician.



