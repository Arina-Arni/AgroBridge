# AgroBridge

**Sell before the price crashes.** Glut warnings, pre-harvest booking, AI grading and pooling for Bangladesh's smallholder farmers, starting with tomatoes in Chandpur.
Aethermind 2026 National Innovation Challenge · Agriculture track · SDG target 2.3

> **Round 1 status.** This repository holds only the static frontend mockup and documentation. Every name, price, grade and order in the mockup is sample data. There is no backend, database, API integration or AI model code here before 11 December 2026, 12:00 PM, as the competition rules require.

**Live mockup:** https://agrobridge-bd.vercel.app

---

## The problem

When a harvest floods the market (a glut), farm-gate prices collapse while city prices stay high.

| Where | Price per kg | Source |
|---|---|---|
| Chandpur villages, April 2025 | Tk 3–5 | [UNB, 2 Apr 2025](https://unb.com.bd/category/Special/tomato-farmers-in-chandpur-struggle-as-prices-plummet/156757) |
| Chandpur rural haats, April 2025 (past seasons: Tk 40–50) | Tk 2–5 | [Financial Express, 11 Apr 2025](https://today.thefinancialexpress.com.bd/print/bumper-tomato-yield-a-bane-for-chandpur-farmers-1744300337) |
| Chandpur city markets, April 2025 | Tk 15–20 | [UNB, 2 Apr 2025](https://unb.com.bd/category/Special/tomato-farmers-in-chandpur-struggle-as-prices-plummet/156757) |
| Dhaka kitchen markets, January 2026 | Tk 40–80 | [bdnews24, 24 Jan 2026](https://bdnews24.com/business/6c92524c80db) |

Why farmers lose out:

- **No warning before a glut.** Everyone harvests in the same weeks and learns the price only at the haat, so they sell at whatever the local trader offers.
- **Distant buyers can't trust quality they can't see**, so produce passes through up to six intermediaries ([Financial Express, 2023](https://thefinancialexpress.com.bd/economy/huge-farm-to-city-price-gap-keeps-veggie-costs-high)).
- **Depending on one buyer is risky.** In January 2025, after VAT on tomato paste rose from 5% to 15%, a large processor stopped buying from contract farmers in Godagari and over 60% of the crop stayed unsold ([Financial Express, 29 Jan 2025](https://thefinancialexpress.com.bd/trade/contract-farmers-face-hefty-losses-after-tomato-harvest)).
- **Too small for big buyers.** A smallholder brings 50–500 kg; superstores and processors buy by the truck, so traders gather the crop and keep the margin.
- **Tomatoes rot fast.** A field study found 12.45% of tomatoes lost per farm ([Khatun & Rahman, BJAR](https://www.banglajol.info/index.php/BJAR/article/view/59837)).

It is not only tomatoes. Bangladesh grows about 17.09 million tonnes of vegetables a year (BBS, FY2024-25, via [FreshPlaza, Sep 2025](https://www.freshplaza.com/europe/article/9765587/bangladesh-vegetable-output-up-15-in-five-years)), and a Bangladesh Agricultural University study found that 23.6–43.5% of fruit and vegetables are lost after harvest, worth about Tk 3,442 crore a year across 13 crops ([Financial Express, Oct 2011](https://today.thefinancialexpress.com.bd/print/post-harvest-wastage-costs-country-tk-3442b-a-year)). Tomatoes in Chandpur are where the evidence is clearest, so that is where we start.

## What AgroBridge does

Four tools against the harvest crash:

1. **Glut Radar (2–3 weeks before harvest).** Farmers and village agents register each planting: crop, land and expected harvest weeks. We add these up per district and week, compare them with what local markets usually absorb, and forecast the farm-gate price using Department of Agricultural Marketing (DAM) price history. Farmers are warned before a glut.
2. **Pre-harvest booking.** Superstores, wholesalers and processors book volume per grade at a fixed price. Farmers see these guaranteed offers in the app, so a glut cannot strand their crop, and no single buyer can.
3. **Photo grading and the Freshness Clock (harvest day).** An image model splits each lot into grades A, B and C and flags marks, cracks, softness and ripeness, so distant buyers can trust quality they cannot see. A goes to superstores and exporters, B to wholesalers and restaurants, C to processors. From the same photo, the **Freshness Clock** reads the ripeness stage, combines it with the temperature and humidity forecast, and predicts how many days the lot stays sellable. Each lot is offered only to buyers who can collect it in time, and a lot that is running out of time gets a lower *rescue price* and an alert to nearby processors, so it is sold instead of thrown away. Shelf-life prediction from tomato photos has been shown in research ([Begum & Hazarika, CIGR Journal, 2025](https://cigrjournal.org/index.php/Ejounral/article/download/9541/4429/45041)); we use it to route and price produce.
4. **Smart pooling (same day).** Small lots of the same grade at one collection point are pooled into truck-size loads for big buyers. Each farmer is paid by bKash for their own kilos.

Farmers pay nothing. Buyers pay a 4% commission per order, and bulk buyers can take a premium plan.

## One platform, every crop

The marketplace, village agents, orders and payments work for any crop. Only the grading model is trained crop by crop. Until a crop has its own model, the village agent grades it by hand with a photo checklist, and those labelled photos become the training data for that crop's model.

| Year | Where | Crops on AgroBridge | AI grading |
|---|---|---|---|
| 2027 (pilot) | Chandpur, 300 farmers | Tomato, brinjal, green chilli | Tomato |
| 2028 | + Rajshahi, Sunamganj, 3,000 farmers | + cauliflower, cabbage, pointed gourd, mango | + brinjal, chilli, cauliflower |
| 2029 on | Nationwide | + litchi and more | Every crop on the list |

With these crops there is something to sell in every month of the year, so farmers and buyers use the app all year, not only in tomato season.

## Screens in the mockup

| Route | Screen |
|---|---|
| `#/` | Start page: the price gap, the four tools, national losses, crop calendar and the three roles |
| `#/farmer` | Farmer home (Bangla): Glut Radar warning, weather-risk alert, today's prices for each of the farmer's crops, sell button |
| `#/farmer/plan` | Glut Radar chart for the district and pre-harvest booking offers the farmer can accept |
| `#/farmer/new` | New listing: pick the crop, photo, quantity. Tomato goes to AI grading; brinjal and chilli go to the agent |
| `#/farmer/result` | AI grading result: grade split, buyers per grade, income vs local market, Freshness Clock (days each grade lasts), 7-day forecast |
| `#/farmer/orders` | Farmer's orders from different buyers |
| `#/agent` | Village agent dashboard: pickups by crop, today's truck pool, hand-graded photos collected for training |
| `#/buyer` | Buyer marketplace with crop, grade and upazila filters |
| `#/buyer/book` | Pre-harvest booking: Glut Radar for buyers, booking form with live totals, the buyer's bookings |
| `#/buyer/lot/1` | Lot detail: AI quality report, order form, and how the pooled lot is split between farmers (`#/buyer/lot/3`: a lot with 1 day left and a rescue price; `#/buyer/lot/7`: an agent-graded brinjal lot) |
| `#/buyer/orders` | Order tracking |
| `#/impact` | Impact targets for the pilot season (SDG 2.3, 2.c, 12.3) and the crop roadmap |

## Planned architecture

![AgroBridge architecture](docs/architecture.svg)

- **Frontend:** React, grown from this mockup. Hosted on Vercel.
- **Backend:** Node.js and Express API with a PostgreSQL database (hosted on Supabase or Neon). Relational tables fit our data well: farmers, plantings, lots, bookings, pools, orders and payment splits. Photos on Cloudinary.
- **AI service (Python, FastAPI):**
  - `/grade`: MobileNetV2 fine-tuned (transfer learning) on tomato photos collected in Bangladesh, to output grade A/B/C plus defect and ripeness scores. The Freshness Clock turns the ripeness stage and the Open-Meteo temperature and humidity forecast into days of freshness. The endpoint takes the crop as an input, so each new crop's model plugs in later.
  - `/radar`: the Glut Radar. It adds up registered plantings per district and week, forecasts harvest volume against what local markets absorb, and forecasts the farm-gate price from DAM price history.
  - `/weather`: Open-Meteo forecast plus rules for disease risk (fog, humidity, rain before harvest).
- **Pooling (in the API):** groups accepted lots by crop, grade and collection point into truck loads, and splits each payment by kilos.
- **Alerts and payments:** SMS gateway for price and weather alerts. bKash payouts, done manually by agents in the pilot.

## 10-day build plan (11–20 December 2026)

| Day | Work |
|---|---|
| 1 | Project structure, React app from the mockup, Express API, PostgreSQL tables and migrations |
| 2 | Sign-in, listings, photo upload to Cloudinary |
| 3 | Label tomato photos, train the MobileNetV2 grader and ripeness model |
| 4 | `/grade` endpoint with the Freshness Clock, connect it to the listing flow |
| 5 | Planting registration, clean DAM price data, Glut Radar (`/radar`) |
| 6 | Pre-harvest booking, buyer marketplace, orders, routing by grade |
| 7 | Pooling and payment split, weather alerts, Bangla interface polish |
| 8 | Impact dashboard from real records, deploy everything |
| 9 | End-to-end testing, bug fixes |
| 10 | Buffer, documentation, demo rehearsal |

Every team member who writes code commits from their own GitHub account, on at least 8 of the 10 days.

## How we will build and test the AI

No model code exists yet: the rules forbid it before 11 December 2026, 12:00 PM. This is the plan, with the numbers we will report on Demo Day. All targets are goals, not results.

| Model | Data | Method | How we measure it | Target |
|---|---|---|---|---|
| **Grader** (A/B/C, defects, ripeness stage) | Public tomato ripeness images ([Laboro Tomato](https://datasetninja.com/laboro-tomato), 804 images) plus our own photos from Dhaka markets and Chandpur agents, labelled with our A/B/C checklist | Transfer learning on MobileNetV2 (EfficientNet-B0 as a second candidate), with augmentation for phone photos in poor light | Accuracy and a confusion matrix on a held-out set of our own Bangladeshi photos only | ≥ 90% accuracy |
| **Freshness Clock** (days a lot stays sellable) | Our "tomato photo diary": about 40 tomatoes of mixed ripeness, photographed every day until they spoil, with room temperature and humidity logged | Ripeness-stage features from the grader plus temperature and humidity, fed to a random forest or gradient-boosting regressor. The approach follows [Begum & Hazarika (2025)](https://cigrjournal.org/index.php/Ejounral/article/download/9541/4429/45041) | Mean absolute error in days, on tomatoes the model never saw | Error ≤ 1 day |
| **Glut Radar** (weekly harvest and price, 1–4 weeks ahead) | Daily market prices from the Department of Agricultural Marketing, [AgriPriceBD](https://data.mendeley.com/datasets/bkmxnrn3hn) (daily prices including green chilli), Open-Meteo historical weather. In the pilot, plantings registered by farmers and agents are added as a supply feature | Gradient boosting (LightGBM or XGBoost) and random forest on lagged prices, week of year and weather, compared against a seasonal baseline (same week last year) | Backtest on past seasons: price forecast error against the baseline, and how many weeks before a price crash the model would have warned | Beat the baseline; warn ≥ 2 weeks before a crash |
| **Pooling** (not ML) | Accepted bookings and graded lots | First-fit decreasing bin packing by crop, grade and collection point; payment split by kilos | Average truck fill; payment split tested to the taka | ≥ 85% truck fill |

An LLM is used only for small helper tasks, such as writing a Glut Radar warning as a short Bangla SMS. None of the core features is a chatbot.

**Data we collect before 11 December (photos and logs only, no code):** the tomato photo diary, and graded photos from markets for the grader.

**What we will show on Demo Day:** the grader working on a live phone photo, the Freshness Clock's error in days, and a Glut Radar backtest answering one question: how many weeks before the April 2025 Chandpur crash would AgroBridge have warned farmers?

## SDG impact

- **Primary: SDG 2.3**, doubling the incomes of small-scale food producers. Indicator 2.3.2: we measure the price per kg farmers get against the local market price, split by women and men.
- **Supporting: SDG 2.c** (timely market information: glut warnings and price forecasts) and **SDG 12.3** (less food lost after harvest).
- **Pilot targets** (Chandpur, Feb–Apr 2027): 300 farmers, Tk 5 → Tk 15 per kg, Tk 15 lakh extra farmer income, farm losses from 12.45% to 10%. These are goals, not results.

## AI and outside tools used

As the competition rules ask, we list every AI and outside tool:

- **Claude (Anthropic):** helped write the mockup code (HTML, CSS, JavaScript), this README, the architecture diagram, research summaries and pitch text. The team reviewed and edited everything.
- **Illustrations:** the crop pictures in the mockup are simple SVG shapes drawn in code with Claude's help. No photos or videos in this repository were generated by AI.
- **Fonts:** Hind Siliguri and Space Grotesk from Google Fonts (SIL Open Font License).
- **Planned for the build phase:** TensorFlow/Keras with a pretrained MobileNetV2, FastAPI, Express, PostgreSQL (Supabase or Neon), Cloudinary, Open-Meteo, DAM market price data, an SMS gateway. Any further AI tools will be added to this list.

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
