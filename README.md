# AgroBridge

**Sell before the price crashes.** Glut warnings, pre-harvest booking, AI grading, pooling and crop-care advice for Bangladesh's smallholder farmers, starting with tomatoes in Chandpur.
Aethermind 2026 National Innovation Challenge · Agriculture track · SDG target 2.3 · **Team NoName**, Ahsanullah University of Science and Technology

> **Round 1 status.** This repository holds only the static frontend mockup and documentation. Every name, price, grade and order in the mockup is sample data. There is no backend, database, API integration or AI model code here before 11 December 2026, 12:00 PM, as the competition rules require.

**Live mockup:** https://agrobridge-bd.vercel.app

## Try it in 2 minutes

| Step | Open this | What to look at |
|---|---|---|
| 1 | [Farmer home](https://agrobridge-bd.vercel.app/#/farmer) | The red **Glut Radar** warning at the top |
| 2 | [Crop Doctor](https://agrobridge-bd.vercel.app/#/farmer/care) | This week's care steps for each crop, a **photo diagnosis** (tap the three samples) and the **spray log** |
| 3 | [Plan ahead](https://agrobridge-bd.vercel.app/#/farmer/plan) | The district harvest chart (red weeks = glut) and **pre-harvest bookings**. Tap *বুকিং নিন* to accept one |
| 4 | [Sell](https://agrobridge-bd.vercel.app/#/farmer/new) | Pick *টমেটো*, add any photo, tap *AI দিয়ে মান যাচাই করুন* |
| 5 | [AI result](https://agrobridge-bd.vercel.app/#/farmer/result) | Grades A/B/C, buyer for each grade, and the **Freshness Clock** (*সতেজতার ঘড়ি*) |
| 6 | [Agent](https://agrobridge-bd.vercel.app/#/agent) | Today's **truck pool** built from small lots |
| 7 | [Book as a buyer](https://agrobridge-bd.vercel.app/#/buyer/book) | The buyer's Glut Radar and the booking form |
| 8 | [Lot #3](https://agrobridge-bd.vercel.app/#/buyer/lot/3) | A **rescue price** for a lot with 1 day left, and how the pooled lot is split between farmers |
| 9 | [Impact](https://agrobridge-bd.vercel.app/#/impact) | Pilot targets and the crop roadmap |

All names, prices and results in the mockup are sample data.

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

## How AgroBridge works, end to end

The journey of one tomato harvest, from planting to payment:

```mermaid
flowchart TD
    A["Farmer or agent registers a planting<br/>crop, land, expected harvest weeks"] --> B["Glut Radar<br/>district harvest vs what local markets absorb"]
    A --> P["Crop Doctor, all season<br/>care steps by crop stage, photo diagnosis, spray log"]
    B -->|glut coming| C["Farmer is warned 2-3 weeks ahead"]
    D["Buyers book volume per grade<br/>at a fixed price"] --> E["Farmer accepts a booking"]
    C --> E
    E --> F["Harvest day: farmer or agent takes a photo"]
    P -->|"spray waiting days passed"| F
    F --> G["Grader: A, B or C"]
    G --> H["Freshness Clock: days the lot stays sellable"]
    H --> I{"Enough days to<br/>reach the buyer?"}
    I -->|yes| J["Pooled with other lots of the same grade<br/>into one truck for the booked buyer"]
    I -->|"no, about 1 day left"| K["Rescue price,<br/>nearby processors alerted"]
    J --> L["Agent weighs at the collection point"]
    K --> L
    L --> M["bKash pays each farmer for their own kilos"]
```

## The features in detail

### 1. Glut Radar: a warning before the price crashes

- **The problem it solves.** Everyone in a district harvests in the same weeks, and farmers learn the price only when they reach the haat.
- **How it works.** Farmers and agents register each planting: crop, land and expected harvest weeks. AgroBridge adds these up per district and week and compares the total with what local markets usually absorb. A model trained on Department of Agricultural Marketing (DAM) price history and weather then forecasts the farm-gate price 1–4 weeks ahead.
- **What the farmer sees.** A red warning on the home screen, and a chart of the coming weeks: red bars are glut weeks, with the forecast haat price under each week. In the mockup, Chandpur's tomato harvest is 980–1,180 t a week against about 600 t that local markets absorb, so the haat price is forecast to fall to Tk 4–5.
- **What buyers see.** The same chart, so they know when supply will be plentiful and can book ahead.
- **Screens:** [farmer](https://agrobridge-bd.vercel.app/#/farmer/plan), [buyer](https://agrobridge-bd.vercel.app/#/buyer/book)

### 2. Pre-harvest booking: a buyer before the crop is picked

- **The problem it solves.** In a glut there are too few buyers, and depending on a single buyer is risky: in Godagari in January 2025, one processor stopped buying and over 60% of the contract crop went unsold.
- **How it works.** Superstores, wholesalers and processors book a volume per grade at a fixed price, for the weeks they choose. Farmers see these offers and accept with one tap. On harvest day, the agent checks that the grade matches.
- **The rules.** The buyer pays only for kilos delivered at the booked grade. The farmer is never paid less than the booked price, even in a glut. AgroBridge charges the buyer its 4% fee.
- **Example from the mockup.** City superstore: Grade A at Tk 16/kg. Dhaka wholesaler: Grade B at Tk 12. Food processor: Grade C at Tk 7. All three are well above the Tk 4–5 haat price forecast for the glut weeks.
- **Screens:** [farmer offers](https://agrobridge-bd.vercel.app/#/farmer/plan), [buyer booking form](https://agrobridge-bd.vercel.app/#/buyer/book)

### 3. Photo grading: trust in quality from far away

- **The problem it solves.** A buyer in Dhaka cannot see a lot in Chandpur, so the crop passes through middlemen who check it.
- **How it works.** An image model (MobileNetV2, fine-tuned on Bangladeshi tomato photos) splits each lot into grades A, B and C and flags marks, cracks, softness and ripeness. Every lot carries this quality report, and a buyer can ask for a refund if the lot does not match its grade.
- **Grade routing.** A goes to superstores and exporters, B to wholesalers and restaurants, and C to sauce and pickle processors. Even soft tomatoes find a buyer.
- **Example from the mockup.** A 500 kg lot: 55% A, 35% B, 10% C. The farmer earns about Tk 7,800 instead of Tk 2,500 at the haat.
- **Other crops.** Until a crop has its own model, the village agent grades it by hand with a photo checklist. Those labelled photos become the training data for that crop's model.
- **Screens:** [sell](https://agrobridge-bd.vercel.app/#/farmer/new), [result](https://agrobridge-bd.vercel.app/#/farmer/result), [lot report](https://agrobridge-bd.vercel.app/#/buyer/lot/1)

### 4. Freshness Clock: every lot knows how long it will last

- **The problem it solves.** Tomatoes rot fast in Bangladesh's heat. A soft lot sent on a long trip is lost on the way, and a lot nobody buys in time is thrown away.
- **How it works.** From the same photo, the model reads the ripeness stage. It combines that with the temperature and humidity forecast for the next few days and predicts how many days the lot stays sellable. Shelf-life prediction from tomato photos has been shown in research ([Begum & Hazarika, CIGR Journal, 2025](https://cigrjournal.org/index.php/Ejounral/article/download/9541/4429/45041)). We use it to decide where each lot goes and at what price.
- **Example from the mockup** (31°C, 85% humidity):

  | Grade | Ripeness | Days fresh | Sent to |
  |---|---|---|---|
  | A | Light red | 5 | Dhaka superstore, about 5 hours away |
  | B | Red | 3 | Dhaka wholesaler |
  | C | Overripe | 1 | Nearby sauce factory, today |

- **Rescue price.** When a lot is running out of time, its price drops a little and nearby processors are alerted. In the mockup, lot #3 falls from Tk 8 to Tk 6.5 a kilo. It sells today instead of rotting, and farmers still get more than the Tk 5 haat price.
- **Screens:** [farmer result](https://agrobridge-bd.vercel.app/#/farmer/result), [rescue lot](https://agrobridge-bd.vercel.app/#/buyer/lot/3)

### 5. Smart pooling: small farms, truck-size orders

- **The problem it solves.** A smallholder brings 50–500 kg, but superstores and processors buy by the truck. Today, traders gather the crop and keep the margin.
- **How it works.** At each collection point, the agent pools lots of the same crop and grade into one truck for a booked buyer. When the truck is weighed, each farmer is paid by bKash for their own kilos.
- **Example from the mockup.** Lot #1 is 300 kg of Grade A from 4 farmers: 120, 90, 60 and 30 kg. At Tk 18/kg, they receive Tk 2,160, Tk 1,620, Tk 1,080 and Tk 540.
- **Screens:** [agent's truck pool](https://agrobridge-bd.vercel.app/#/agent), [pooled lot split](https://agrobridge-bd.vercel.app/#/buyer/lot/1)

### 6. Village agents: for farmers without a smartphone

Each agent serves 30–50 farmers. Agents register plantings, take photos, grade crops that have no model yet, weigh at the collection point, build truck pools and pass on bKash payments. They earn 30% of AgroBridge's fee. Screen: [agent dashboard](https://agrobridge-bd.vercel.app/#/agent)

### 7. Crop Doctor (ফসলের ডাক্তার): the right care at the right time

- **The problem it solves.** Many farmers do not know, or forget, which pest or disease comes at which stage of a crop and what to do about it. They ask a better-read neighbour or the shop that sells the pesticide, which can mean the wrong product, too much of it, or a spray just before harvest that leaves residue on food.
- **How it works.**
  - **Care calendar.** The planting dates that farmers register for the Glut Radar also drive weekly care steps for each crop stage. One registration gives the farmer something useful every week, and keeps the Glut Radar's planting data up to date.
  - **Weather alerts.** Rules on the Open-Meteo forecast raise pest and disease warnings, for example cool foggy days for tomato late blight, and hot humid weeks for the brinjal shoot and fruit borer.
  - **Photo diagnosis.** The farmer or agent photographs a sick leaf or shoot, and an image model names the disease or pest with a confidence score.
  - **Vetted advice only.** Answers come from a table built from Department of Agricultural Extension (DAE) and BARI recommendations and checked by an agriculture expert. The AI picks the problem; it never writes pesticide advice on its own. Non-chemical steps come first, then the active ingredient (never a brand), with the dose taken from the product label. Below 80% confidence, the photo goes to the village agent and the Sub-Assistant Agriculture Officer instead.
  - **Spray log and safe harvest.** Each spray is logged with the waiting period on its label. A lot cannot be listed until that period has passed, and buyers see the last spray in the quality report.
- **Example from the mockup.** A photo of a wilted brinjal shoot: shoot and fruit borer, 91% confidence. First, cut wilted shoots every week and bury them, set pheromone traps, and consider BARI Bt brinjal next season; if the attack is heavy, an insecticide with spinosad or emamectin benzoate at the label dose. A curled chilli leaf scores only 74%, so it goes to the agriculture officer. The spray log shows brinjal sprayed on 3 April with a 3-day waiting period, so it can be listed from 6 April.
- **Advice is never for sale.** No input company can pay to have its product recommended.
- **What is new here.** Photo guides to crop problems already exist, such as DAE's Krishoker Janala and the Plantix app. What AgroBridge adds is the link to the rest of the season: care steps timed from each registered planting, and a spray log that decides when a lot may be sold, so buyers can trust it.
- **Screens:** [Crop Doctor](https://agrobridge-bd.vercel.app/#/farmer/care), [spray record in a lot report](https://agrobridge-bd.vercel.app/#/buyer/lot/1)

## User flows

**Farmer (Bangla app, or through an agent)**
1. Register what was planted and when.
2. Every week, get care steps and pest alerts for each crop. Photograph a sick plant to learn what it is and how to treat it, and log each spray.
3. Get a Glut Radar warning when a glut is coming.
4. Accept a pre-harvest booking at a fixed price.
5. On harvest day, take a photo and get the grade and Freshness Clock.
6. Hand the crop to the agent at the collection point.
7. Get paid by bKash for their own kilos.

**Village agent**
1. Register plantings for farmers without smartphones.
2. Photograph sick plants for the Crop Doctor and log sprays for those farmers.
3. Photograph and grade lots (by hand for crops with no model yet).
4. Pool lots of the same grade into truck loads for booked buyers.
5. Weigh, load the truck and confirm bKash payments.

**Buyer (superstore, wholesaler, restaurant or processor)**
1. Watch the Glut Radar for the districts they buy from.
2. Book volume per grade at a fixed price before the harvest.
3. Or buy graded lots on the day, sorted by price or by days of freshness left.
4. Receive a pooled truck with a quality report and spray record, and track the delivery.

## Business model

- **Farmers pay nothing,** so they join easily. The Crop Doctor is free too: it brings farmers into the app every week of the season, which keeps the planting data behind the Glut Radar up to date.
- **Buyers pay a 4% fee** on every order, whether booked ahead or bought on the day.
- **Premium plan for bulk buyers:** Tk 2,000 a month for first pick of bookings and Glut Radar data.
- **Village agents** earn 30% of the fee on their farmers' orders.
- **Unit economics** (500 kg order at Tk 15/kg): fee Tk 300; agent Tk 90, technology Tk 15, support Tk 30; AgroBridge keeps Tk 165. With 50 premium buyers and fixed costs of Tk 1.5 lakh a month, we break even at about 11 orders a day.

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
| `#/` | Start page: the price gap, the five tools, national losses, crop calendar and the three roles |
| `#/farmer` | Farmer home (Bangla): Glut Radar warning, weather-risk alert, today's prices for each of the farmer's crops, sell button |
| `#/farmer/care` | Crop Doctor: this week's care steps per crop, weather risk, photo diagnosis with three samples, spray log with waiting days |
| `#/farmer/plan` | Glut Radar chart for the district and pre-harvest booking offers the farmer can accept |
| `#/farmer/new` | New listing: pick the crop, photo, quantity. Tomato goes to AI grading; brinjal and chilli go to the agent |
| `#/farmer/result` | AI grading result: grade split, buyers per grade, income vs local market, Freshness Clock (days each grade lasts), 7-day forecast |
| `#/farmer/orders` | Farmer's orders from different buyers |
| `#/agent` | Village agent dashboard: pickups by crop, today's truck pool, hand-graded photos collected for training |
| `#/buyer` | Buyer marketplace with crop, grade and upazila filters |
| `#/buyer/book` | Pre-harvest booking: Glut Radar for buyers, booking form with live totals, the buyer's bookings |
| `#/buyer/lot/1` | Lot detail: AI quality report, spray record, order form, and how the pooled lot is split between farmers (`#/buyer/lot/3`: a lot with 1 day left and a rescue price; `#/buyer/lot/7`: an agent-graded brinjal lot) |
| `#/buyer/orders` | Order tracking |
| `#/impact` | Impact targets for the pilot season (SDG 2.3, 2.c, 12.3) and the crop roadmap |

## Tech stack and planned architecture

**Round 1 prototype (this repository):** plain HTML, CSS and JavaScript, with no frameworks and no external JavaScript libraries. Hosted on Vercel. All data is sample data inside `frontend/app.js`.

**Full product (built 11–20 December 2026):**

![AgroBridge architecture](docs/architecture.svg)

- **Frontend:** React, grown from this mockup. Hosted on Vercel.
- **Backend:** Node.js and Express API with a PostgreSQL database (hosted on Supabase or Neon). Relational tables fit our data well: farmers, plantings, sprays, lots, bookings, pools, orders and payment splits. Photos on Cloudinary.
- **AI service (Python, FastAPI):**
  - `/grade`: MobileNetV2 fine-tuned (transfer learning) on tomato photos collected in Bangladesh, to output grade A/B/C plus defect and ripeness scores. The Freshness Clock turns the ripeness stage and the Open-Meteo temperature and humidity forecast into days of freshness. The endpoint takes the crop as an input, so each new crop's model plugs in later.
  - `/radar`: the Glut Radar. It adds up registered plantings per district and week, forecasts harvest volume against what local markets absorb, and forecasts the farm-gate price from DAM price history.
  - `/diagnose`: the Crop Doctor. An image classifier (MobileNetV2, same pipeline as the grader) names the disease or pest from a photo of a leaf or shoot, with a confidence score. The advice itself comes from a `care_advice` table in PostgreSQL (crop, problem, stage, non-chemical steps, active ingredient, label waiting period), built from DAE and BARI recommendations, never generated by a model.
  - `/weather`: Open-Meteo forecast plus rules for pest and disease risk (fog, humidity, heat, rain before harvest).
- **Pooling (in the API):** groups accepted lots by crop, grade and collection point into truck loads, and splits each payment by kilos.
- **Alerts and payments:** SMS gateway for price and weather alerts. bKash payouts, done manually by agents in the pilot.

## 10-day build plan (11–20 December 2026)

| Day | Work |
|---|---|
| 1 | Project structure, React app from the mockup, Express API, PostgreSQL tables and migrations |
| 2 | Sign-in, listings, photo upload to Cloudinary |
| 3 | Label tomato photos, train the MobileNetV2 grader and ripeness model |
| 4 | `/grade` endpoint with the Freshness Clock, connect it to the listing flow. Train the Crop Doctor classifier on tomato leaf photos |
| 5 | Planting registration, clean DAM price data, Glut Radar (`/radar`) |
| 6 | Pre-harvest booking, buyer marketplace, orders, routing by grade |
| 7 | Pooling and payment split, weather alerts, Crop Doctor (`/diagnose`, care calendar, spray log), Bangla interface polish |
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
| **Crop Doctor** (disease or pest from a plant photo) | The public [PlantVillage](https://github.com/spMohanty/PlantVillage-Dataset) set (about 18,000 tomato leaf images in 10 classes, taken on plain backgrounds), plus field photos of sick tomato, brinjal and chilli plants labelled by agents and checked by an agriculture officer | Transfer learning on MobileNetV2, the same pipeline as the grader, with strong augmentation so lab photos carry over to field photos | Accuracy on our own field photos only, since lab-photo accuracy overstates real use. Every answer is checked against the vetted DAE/BARI advice table | ≥ 85% on field photos; below 80% confidence, the photo goes to a person |
| **Glut Radar** (weekly harvest and price, 1–4 weeks ahead) | Daily market prices from the Department of Agricultural Marketing, [AgriPriceBD](https://data.mendeley.com/datasets/bkmxnrn3hn) (daily prices including green chilli), Open-Meteo historical weather. In the pilot, plantings registered by farmers and agents are added as a supply feature | Gradient boosting (LightGBM or XGBoost) and random forest on lagged prices, week of year and weather, compared against a seasonal baseline (same week last year) | Backtest on past seasons: price forecast error against the baseline, and how many weeks before a price crash the model would have warned | Beat the baseline; warn ≥ 2 weeks before a crash |
| **Pooling** (not ML) | Accepted bookings and graded lots | First-fit decreasing bin packing by crop, grade and collection point; payment split by kilos | Average truck fill; payment split tested to the taka | ≥ 85% truck fill |

An LLM is used only for small helper tasks, such as writing a Glut Radar warning as a short Bangla SMS. None of the core features is a chatbot.

**Data we collect before 11 December (photos and logs only, no code):** the tomato photo diary, graded photos from markets for the grader, and photos of sick tomato, brinjal and chilli plants for the Crop Doctor.

**What we will show on Demo Day:** the grader working on a live phone photo, the Freshness Clock's error in days, and a Glut Radar backtest answering one question: how many weeks before the April 2025 Chandpur crash would AgroBridge have warned farmers?

## SDG impact

- **Primary: SDG 2.3**, doubling the incomes of small-scale food producers. Indicator 2.3.2: we measure the price per kg farmers get against the local market price, split by women and men.
- **Supporting: SDG 2.c** (timely market information: glut warnings and price forecasts), **SDG 12.3** (less food lost after harvest) and **SDG 12.4** (safer pesticide use: the right product at the label dose, and waiting periods kept before harvest).
- **Pilot targets** (Chandpur, Feb–Apr 2027): 300 farmers (20% women), Tk 5 → Tk 15 per kg, Tk 15 lakh extra farmer income, 150 t sold instead of wasted, 40% of volume booked before harvest, farm losses from 12.45% to 10%. These are goals, not results.

## AI and outside tools used

As the competition rules ask, we list every AI and outside tool:

- **Claude (Anthropic):** helped write the mockup code (HTML, CSS, JavaScript), this README, the architecture diagram, research summaries, the pitch deck and the video scripts, and helped put the pitch video together. The team reviewed and edited everything.
- **Illustrations:** the crop pictures in the mockup are simple SVG shapes drawn in code with Claude's help. No photos or videos in this repository were generated by AI.
- **Pitch video narration (AI-generated voice):** the Bangla voice in our pitch video is Microsoft neural text-to-speech, voice "bn-BD Pradeep", generated with the open-source edge-tts Python library. Earlier drafts used Google Text-to-Speech (gTTS) and Windows text-to-speech. The video carries an on-screen label saying the narration is an AI voice. Everything shown in the video is real: screenshots of our mockup and our pitch deck slides, with no AI-generated images.
- **Video tools (not AI):** FFmpeg to join the screenshots and narration, and Microsoft Edge in headless mode to take the screenshots.
- **Fonts:** Hind Siliguri and Space Grotesk from Google Fonts (SIL Open Font License).
- **Planned for the build phase:** TensorFlow/Keras with a pretrained MobileNetV2, FastAPI, Express, PostgreSQL (Supabase or Neon), Cloudinary, Open-Meteo, DAM market price data, an SMS gateway. Any further AI tools will be added to this list.

## Run the mockup locally

Open `frontend/index.html` in a browser, or serve the folder:

```
python -m http.server 5173 --directory frontend
```

Then visit http://localhost:5173.

## Team NoName

| Name | University | Role |
|---|---|---|
| Arina Afrin Arni | Ahsanullah University of Science and Technology | Team leader |
| Tanjim Hasan | Ahsanullah University of Science and Technology | Team member |
| Abdur Rahman Aiman | Ahsanullah University of Science and Technology | Team member |

## License

[MIT](LICENSE)
