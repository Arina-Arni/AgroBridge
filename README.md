# AgroBridge

**AI crop grading and fair-price marketplace for smallholder tomato farmers in Bangladesh.**
Aethermind 2026 National Innovation Challenge · Agriculture track · SDG target 2.3

> **Round 1 status.** This repository holds only the static frontend mockup and documentation. Every name, price, grade and order in the mockup is sample data. There is no backend, database, API integration or AI model code here before 11 December 2026, 12:00 PM, as the competition rules require.

**Live mockup:** _add your Vercel link here_

---

## The problem

When the tomato harvest peaks, farm-gate prices collapse while city prices stay high.

| Where | Price per kg | Source |
|---|---|---|
| Chandpur villages, April 2025 | Tk 3–5 | [UNB, 2 Apr 2025](https://unb.com.bd/category/Special/tomato-farmers-in-chandpur-struggle-as-prices-plummet/156757) |
| Chandpur rural haats, April 2025 (past seasons: Tk 40–50) | Tk 2–5 | [Financial Express, 11 Apr 2025](https://today.thefinancialexpress.com.bd/print/bumper-tomato-yield-a-bane-for-chandpur-farmers-1744300337) |
| Chandpur city markets, April 2025 | Tk 15–20 | [UNB, 2 Apr 2025](https://unb.com.bd/category/Special/tomato-farmers-in-chandpur-struggle-as-prices-plummet/156757) |
| Dhaka kitchen markets, January 2026 | Tk 40–80 | [bdnews24, 24 Jan 2026](https://bdnews24.com/business/6c92524c80db) |

Why farmers lose out:

- **They don't know the fair price**, so they sell at whatever the local trader offers.
- **Distant buyers can't trust quality they can't see**, so produce passes through up to six intermediaries ([Financial Express, 2023](https://thefinancialexpress.com.bd/economy/huge-farm-to-city-price-gap-keeps-veggie-costs-high)).
- **Depending on one buyer is risky.** In January 2025, after VAT on tomato paste rose from 5% to 15%, a large processor stopped buying from contract farmers in Godagari and over 60% of the crop stayed unsold ([Financial Express, 29 Jan 2025](https://thefinancialexpress.com.bd/trade/contract-farmers-face-hefty-losses-after-tomato-harvest)).
- **Tomatoes rot fast.** A field study found 12.45% of tomatoes lost per farm ([Khatun & Rahman, BJAR](https://www.banglajol.info/index.php/BJAR/article/view/59837)).

## What AgroBridge does

1. **Photo.** A farmer, or a village agent for farmers without a smartphone, photographs the harvest.
2. **Grade.** An image model splits the lot into grades A, B and C and flags marks, cracks, softness and ripeness.
3. **Fair price.** A 7-day price forecast per grade, shown next to the local market price.
4. **Sell direct.** Each grade goes to the buyer who wants it: A to superstores and exporters, B to wholesalers and restaurants, C to sauce and paste processors. Farmers are paid by bKash after weighing.

Farmers pay nothing. Buyers pay a 4% commission per order, and bulk buyers can take a premium plan.

## Screens in the mockup

| Route | Screen |
|---|---|
| `#/` | Start page: the problem and the three roles |
| `#/farmer` | Farmer home (Bangla): weather-risk alert, today's price, sell button |
| `#/farmer/new` | New listing: photo, crop, quantity |
| `#/farmer/result` | AI grading result: grade split, buyers per grade, income vs local market, 7-day forecast |
| `#/farmer/orders` | Farmer's orders from different buyers |
| `#/agent` | Village agent dashboard |
| `#/buyer` | Buyer marketplace with grade and upazila filters |
| `#/buyer/lot/1` | Lot detail with AI quality report and order form |
| `#/buyer/orders` | Order tracking |
| `#/impact` | Impact targets for the pilot season (SDG 2.3, 2.c, 12.3) |

## Planned architecture

![AgroBridge architecture](docs/architecture.svg)

- **Frontend:** React, grown from this mockup. Hosted on Vercel.
- **Backend:** Node.js and Express API with MongoDB Atlas. Photos on Cloudinary.
- **AI service (Python, FastAPI):**
  - `/grade`: MobileNetV2 fine-tuned (transfer learning) on tomato photos collected in Bangladesh, to output grade A/B/C plus defect and ripeness scores.
  - `/price`: a 7-day price forecast trained on market price history from the Department of Agricultural Marketing (DAM).
  - `/weather`: Open-Meteo forecast plus rules for disease risk (fog, humidity, rain before harvest).
- **Alerts and payments:** SMS gateway for price and weather alerts. bKash payouts, done manually by agents in the pilot.

## 10-day build plan (11–20 December 2026)

| Day | Work |
|---|---|
| 1 | Project structure, React app from the mockup, Express API, MongoDB schemas |
| 2 | Sign-in, listings, photo upload to Cloudinary |
| 3 | Label tomato photos, train the MobileNetV2 grader |
| 4 | `/grade` endpoint, connect it to the listing flow |
| 5 | Clean DAM price data, `/price` forecast |
| 6 | Buyer marketplace, orders, routing by grade |
| 7 | Weather alerts, Bangla interface polish |
| 8 | Impact dashboard from real records, deploy everything |
| 9 | End-to-end testing, bug fixes |
| 10 | Buffer, documentation, demo rehearsal |

Every team member who writes code commits from their own GitHub account, on at least 8 of the 10 days.

## SDG impact

- **Primary: SDG 2.3**, doubling the incomes of small-scale food producers. Indicator 2.3.2: we measure the price per kg farmers get against the local market price, split by women and men.
- **Supporting: SDG 2.c** (timely market price information) and **SDG 12.3** (less food lost after harvest).
- **Pilot targets** (Chandpur, Feb–Apr 2027): 300 farmers, Tk 5 → Tk 15 per kg, Tk 15 lakh extra farmer income, farm losses from 12.45% to 10%. These are goals, not results.

## AI and outside tools used

As the competition rules ask, we list every AI and outside tool:

- **Claude (Anthropic):** helped write the mockup code (HTML, CSS, JavaScript), this README, the architecture diagram, research summaries and pitch text. The team reviewed and edited everything.
- **Illustrations:** the tomato pictures in the mockup are simple SVG shapes drawn in code with Claude's help. No photos or videos in this repository were generated by AI.
- **Fonts:** Hind Siliguri and Space Grotesk from Google Fonts (SIL Open Font License).
- **Planned for the build phase:** TensorFlow/Keras with a pretrained MobileNetV2, FastAPI, Express, MongoDB Atlas, Cloudinary, Open-Meteo, DAM market price data, an SMS gateway. Any further AI tools will be added to this list.

## Run the mockup locally

Open `frontend/index.html` in a browser, or serve the folder:

```
python -m http.server 5173 --directory frontend
```

Then visit http://localhost:5173.

## Team

| Name | University | Role |
|---|---|---|
| _your name_ | Ahsanullah University of Science and Technology | Team leader |
| _teammate_ | _university_ | _role_ |

## License

[MIT](LICENSE)
