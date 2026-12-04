/* AgroBridge, Round 1 static prototype.
   Everything here is front-end only: sample data, no backend, no API calls, no AI model.
   The real grading model, price forecast and database are built from 11 Dec 2026. */
(function () {
  'use strict';

  // ---------- helpers ----------
  var BN_DIGITS = '০১২৩৪৫৬৭৮৯';
  function bn(v) { return String(v).replace(/[0-9]/g, function (d) { return BN_DIGITS[d]; }); }
  function fmt(n) { return Number(n).toLocaleString('en-IN', { maximumFractionDigits: 1 }); }
  function bnNum(n) { return bn(fmt(n)); }
  function tk(n) { return '৳' + fmt(n); }
  function tkBn(n) { return '৳' + bnNum(n); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var app = document.getElementById('app');

  var SRC = {
    unb: 'https://unb.com.bd/category/Special/tomato-farmers-in-chandpur-struggle-as-prices-plummet/156757',
    fe: 'https://today.thefinancialexpress.com.bd/print/bumper-tomato-yield-a-bane-for-chandpur-farmers-1744300337',
    bdnews: 'https://bdnews24.com/business/6c92524c80db',
    study: 'https://www.banglajol.info/index.php/BJAR/article/view/59837',
    loss: 'https://today.thefinancialexpress.com.bd/print/post-harvest-wastage-costs-country-tk-3442b-a-year',
    veg: 'https://www.freshplaza.com/europe/article/9765587/bangladesh-vegetable-output-up-15-in-five-years',
    shelf: 'https://cigrjournal.org/index.php/Ejounral/article/download/9541/4429/45041'
  };

  // ---------- sample data ----------
  var GRADE = {
    A: { buyers: 'Superstores and exporters', bnBuyers: 'সুপারশপ ও রপ্তানিকারক', rule: 'Even colour, firm, under 5% marks or damage' },
    B: { buyers: 'Wholesalers and restaurants', bnBuyers: 'পাইকার ও রেস্টুরেন্ট', rule: 'Small marks or uneven colour, still fresh' },
    C: { buyers: 'Processors: sauce, paste, pickles', bnBuyers: 'সস ও পেস্ট কারখানা', rule: 'Soft, cracked or overripe. Fine for processing' }
  };

  // Crops on the platform. sell = year the crop can be sold on AgroBridge,
  // ai = year its photo-grading model launches. Until then village agents grade it by hand,
  // and their labelled photos become the training data for that crop's model.
  var ALL_YEAR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  var CROPS = {
    tomato: { bn: 'টমেটো', of: 'টমেটোর', en: 'Tomato', sell: 2027, ai: 2027, months: [12, 1, 2, 3, 4] },
    brinjal: { bn: 'বেগুন', of: 'বেগুনের', en: 'Brinjal', sell: 2027, ai: 2028, months: ALL_YEAR },
    chilli: { bn: 'কাঁচা মরিচ', of: 'কাঁচা মরিচের', en: 'Green chilli', sell: 2027, ai: 2028, months: ALL_YEAR },
    cauliflower: { bn: 'ফুলকপি', of: 'ফুলকপির', en: 'Cauliflower', sell: 2028, ai: 2028, months: [11, 12, 1, 2] },
    cabbage: { bn: 'বাঁধাকপি', of: 'বাঁধাকপির', en: 'Cabbage', sell: 2028, ai: 2029, months: [11, 12, 1, 2] },
    potol: { bn: 'পটল', of: 'পটলের', en: 'Pointed gourd', sell: 2028, ai: 2029, months: [4, 5, 6, 7, 8, 9, 10] },
    mango: { bn: 'আম', of: 'আমের', en: 'Mango', sell: 2028, ai: 2029, months: [5, 6, 7, 8] },
    litchi: { bn: 'লিচু', of: 'লিচুর', en: 'Litchi', sell: 2029, ai: 2029, months: [5, 6] }
  };
  var CROP_ORDER = ['tomato', 'brinjal', 'chilli', 'cauliflower', 'cabbage', 'potol', 'mango', 'litchi'];
  var PILOT_CROPS = CROP_ORDER.filter(function (k) { return CROPS[k].sell === 2027; });
  var DEFECTS = {
    tomato: ['Surface marks', 'Cracks', 'Soft spots'],
    brinjal: ['Surface marks', 'Insect holes', 'Soft spots'],
    chilli: ['Spots', 'Broken', 'Wilted']
  };

  var LISTINGS = [
    { id: 1, crop: 'tomato', grade: 'A', kg: 300, days: 5, place: 'Matlab Uttar', price: 18, agent: 'Rafiq', farmers: 4, ready: 'Today', ripeness: 'Light red', marks: 2, cracks: 1, soft: 1, confidence: 93, photos: 12 },
    { id: 2, crop: 'tomato', grade: 'B', kg: 450, days: 3, place: 'Hajiganj', price: 14, agent: 'Shirin', farmers: 6, ready: 'Today', ripeness: 'Red', marks: 6, cracks: 2, soft: 3, confidence: 90, photos: 15 },
    { id: 3, crop: 'tomato', grade: 'C', kg: 800, days: 1, place: 'Faridganj', price: 8, agent: 'Kamal', farmers: 9, ready: 'Today', ripeness: 'Overripe', marks: 9, cracks: 8, soft: 12, confidence: 88, photos: 20, note: 'Best for paste and ketchup', rescue: 6.5 },
    { id: 4, crop: 'tomato', grade: 'A', kg: 200, days: 6, place: 'Chandpur Sadar', price: 17.5, agent: 'Nasrin', farmers: 3, ready: 'Today', ripeness: 'Pink', marks: 3, cracks: 0, soft: 1, confidence: 92, photos: 9 },
    { id: 5, crop: 'tomato', grade: 'B', kg: 600, days: 3, place: 'Matlab Uttar', price: 13.5, agent: 'Rafiq', farmers: 7, ready: 'Tomorrow', ripeness: 'Light red', marks: 7, cracks: 3, soft: 2, confidence: 89, photos: 16 },
    { id: 6, crop: 'tomato', grade: 'A', kg: 350, days: 5, place: 'Hajiganj', price: 18.5, agent: 'Shirin', farmers: 5, ready: 'Today', ripeness: 'Light red', marks: 2, cracks: 1, soft: 0, confidence: 94, photos: 11 },
    { id: 7, crop: 'brinjal', grade: 'A', kg: 250, days: 3, place: 'Hajiganj', price: 28, agent: 'Shirin', farmers: 3, ready: 'Today', ripeness: 'Picked this morning', marks: 3, cracks: 1, soft: 1, photos: 8, by: 'agent' },
    { id: 8, crop: 'chilli', grade: 'B', kg: 120, days: 4, place: 'Matlab Uttar', price: 60, agent: 'Rafiq', farmers: 4, ready: 'Today', ripeness: 'Picked this morning', marks: 6, cracks: 3, soft: 4, photos: 6, by: 'agent' },
    { id: 9, crop: 'brinjal', grade: 'B', kg: 400, days: 2, place: 'Faridganj', price: 21, agent: 'Kamal', farmers: 6, ready: 'Tomorrow', ripeness: 'Picked yesterday', marks: 7, cracks: 4, soft: 3, photos: 10, by: 'agent' },
    { id: 10, crop: 'chilli', grade: 'A', kg: 90, days: 5, place: 'Chandpur Sadar', price: 72, agent: 'Nasrin', farmers: 2, ready: 'Today', ripeness: 'Picked this morning', marks: 2, cracks: 1, soft: 1, photos: 5, by: 'agent' }
  ];

  // Freshness Clock (sample): days each grade of the farmer's lot stays sellable, predicted from
  // the ripeness stage in the photos plus the temperature and humidity forecast for the next 3 days.
  var FRESH = {
    temp: 31, hum: 85,
    days: { A: 5, B: 3, C: 1 },
    dest: { A: 'ঢাকার সুপারশপ · প্রায় ৫ ঘণ্টার পথ', B: 'ঢাকার পাইকার · প্রায় ৫ ঘণ্টার পথ', C: 'কাছের সস কারখানা · আজই' }
  };
  function priceOf(l) { return l.rescue || l.price; }
  function freshBar(days, max) {
    var cls = days <= 1 ? 'low' : (days <= 2 ? 'mid' : 'ok');
    return '<div class="fbar ' + cls + '"><span style="width:' + Math.min(100, Math.round(days / (max || 7) * 100)) + '%"></span></div>';
  }

  // Today's prices for the sample farmer's own crops (taka per kg)
  var MY_PRICES = [
    { crop: 'tomato', local: 5, ours: '১৪–১৮' },
    { crop: 'brinjal', local: 18, ours: '২১–২৮' },
    { crop: 'chilli', local: 45, ours: '৬০–৭২' }
  ];

  var RESULT = { split: { A: 55, B: 35, C: 10 }, price: { A: 18, B: 14, C: 8 }, local: 5, marks: 3, cracks: 4, soft: 3, confidence: 91 };

  var FORECAST = {
    days: ['আজ', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র'],
    local: [6, 5.5, 5, 4.5, 4, 4, 3.5],
    ours: [15.5, 15, 15.5, 16, 15, 15.5, 16]
  };

  var FARMER_ORDERS = [
    { buyer: 'সিটি সুপারশপ', grade: 'A', kg: 275, price: 18, cls: 'new', status: 'অর্ডার নিশ্চিত' },
    { buyer: 'ঢাকা ফ্রেশ হোলসেল', grade: 'B', kg: 175, price: 14, cls: 'move', status: 'ট্রাকে আছে' },
    { buyer: 'ডেল্টা ফুড প্রসেসিং', grade: 'C', kg: 50, price: 8, cls: 'paid', status: 'টাকা পেয়েছেন (bKash)' }
  ];

  var PICKUPS = [
    { farmer: 'আব্দুল করিম', crop: 'tomato', kg: 500, time: 'সকাল ৯টা' },
    { farmer: 'রহিমা বেগম', crop: 'brinjal', kg: 320, time: 'সকাল ১০টা' },
    { farmer: 'জসিম উদ্দিন', crop: 'chilli', kg: 130, time: 'দুপুর ১২টা' }
  ];

  var STEPS = ['Order placed', 'Agent confirmed', 'Pooled and weighed at collection point', 'On the truck', 'Delivered', 'Farmers paid by bKash'];
  var BUYER_ORDERS = [
    { id: 'AB-0142', lot: 1, kg: 300, date: '5 Apr 2027', done: 3 },
    { id: 'AB-0140', lot: 7, kg: 250, date: '4 Apr 2027', done: 4 },
    { id: 'AB-0137', lot: 2, kg: 450, date: '2 Apr 2027', done: 6 },
    { id: 'AB-0129', lot: 3, kg: 800, date: '31 Mar 2027', done: 6 }
  ];

  // Glut Radar (sample): expected tomato harvest in Chandpur district, tonnes per week,
  // built from plantings registered by farmers and agents. absorb = what local markets usually take.
  // price = forecast farm-gate price at local haats, taka per kg.
  var RADAR = {
    weeks: ['5 Apr', '12 Apr', '19 Apr', '26 Apr', '3 May', '10 May'],
    weeksBn: ['এই সপ্তাহ', '১২ এপ্রিল', '১৯ এপ্রিল', '২৬ এপ্রিল', '৩ মে', '১০ মে'],
    supply: [980, 1180, 1020, 690, 430, 260],
    absorb: 600,
    price: [5, 4, 4.5, 7, 10, 13]
  };

  // Pre-harvest bookings that buyers have posted (shown to the farmer)
  var OFFERS = [
    { id: 'BK-031', buyer: 'সিটি সুপারশপ', grade: 'A', kg: 300, price: 16, when: '৫–২৫ এপ্রিল' },
    { id: 'BK-027', buyer: 'ঢাকা ফ্রেশ হোলসেল', grade: 'B', kg: 400, price: 12, when: '৫–২৫ এপ্রিল' },
    { id: 'BK-021', buyer: 'ডেল্টা ফুড প্রসেসিং', grade: 'C', kg: 0, price: 7, when: 'পুরো মৌসুম' }
  ];

  // The buyer's own bookings (shown on the buyer booking page)
  var MY_BOOKINGS = [
    { id: 'BK-031', crop: 'tomato', grade: 'A', kg: 6000, price: 16, matched: 4350, farmers: 19, status: 'Open' },
    { id: 'BK-024', crop: 'brinjal', grade: 'A', kg: 2000, price: 26, matched: 2000, farmers: 11, status: 'Filled' },
    { id: 'BK-018', crop: 'tomato', grade: 'B', kg: 8000, price: 12, matched: 8000, farmers: 34, status: 'Filled' }
  ];
  var FLOOR = { A: 16, B: 12, C: 7 };
  var POOL_NAMES = ['Abdul Karim', 'Rahima Begum', 'Jashim Uddin', 'Salma Akter', 'Habibur Rahman', 'Nurjahan Bibi', 'Rafiqul Islam', 'Shahana Parvin', 'Kamrul Hasan'];

  var state = { photo: null, qty: 500, when: 'today', crop: 'tomato', cropFilter: 'all', grade: 'all', place: 'all', sort: 'newest', lotQty: {}, booked: {}, bGrade: 'C', bKg: 5000, bPrice: 7, bWeeks: 3, dx: 'brinjal', dxPhoto: null };

  // Crop Doctor (ফসলের ডাক্তার). Sample data for "today" (5 April). The planting dates are the same ones
  // farmers register for the Glut Radar. Advice is written from DAE and BARI recommendations: non-chemical
  // steps first, then the active ingredient (never a brand), with the dose taken from the product label.
  var CARE = [
    { crop: 'tomato', planted: '১৫ ডিসেম্বর', day: 111, stage: 'ফল তোলার সময়', risk: 'low', todo: 'ফাটা আর পচা ফল আলাদা করুন। শেষ স্প্রের অপেক্ষার দিন পার না হলে ফল তুলবেন না।' },
    { crop: 'brinjal', planted: '৫ ফেব্রুয়ারি', day: 59, stage: 'ফুল ও ফল আসছে', risk: 'high', todo: 'প্রতি সপ্তাহে নেতিয়ে পড়া ডগা আর ছিদ্র করা ফল কেটে মাটিতে পুঁতে ফেলুন। জমিতে ফেরোমন ফাঁদ রাখুন।' },
    { crop: 'chilli', planted: '২০ ফেব্রুয়ারি', day: 44, stage: 'ফুল আসছে', risk: 'mid', todo: 'পাতা কোঁকড়ানো বা ডগা শুকিয়ে যেতে দেখলে ছবি তুলে রোগ চিনুন। জমিতে হলুদ আর নীল আঠালো ফাঁদ দিন।' }
  ];
  var DX_ORDER = ['brinjal', 'tomato', 'chilli'];
  var DX = {
    brinjal: {
      short: 'নেতানো ডগা', photo: 'বেগুনের নেতিয়ে পড়া ডগার ছবি', name: 'ডগা ও ফল ছিদ্রকারী পোকা', en: 'Brinjal shoot and fruit borer', conf: 91,
      signs: 'পোকার কীড়া কচি ডগার ভেতরে ঢুকে খায়, তাই ডগা নেতিয়ে পড়ে আর শুকিয়ে যায়। পরে ফলেও ছিদ্র করে। এটা বেগুনের সবচেয়ে ক্ষতিকর পোকা।',
      noChem: ['প্রতি সপ্তাহে নেতিয়ে পড়া ডগা আর ছিদ্র করা ফল কেটে জমি থেকে দূরে মাটিতে পুঁতে ফেলুন', 'জমিতে সেক্স ফেরোমন ফাঁদ লাগান', 'পরের মৌসুমে বারি বিটি বেগুন জাত লাগাতে পারেন'],
      chem: 'আক্রমণ বেশি হলে স্পিনোস্যাড বা এমামেক্টিন বেনজোয়েট উপাদানের কীটনাশক, প্যাকেটের লেবেলে লেখা মাত্রায়।'
    },
    tomato: {
      short: 'পাতায় কালো দাগ', photo: 'টমেটোর পাতায় কালচে দাগের ছবি', name: 'নাবী ধসা (লেট ব্লাইট)', en: 'Late blight', conf: 87,
      signs: 'পাতায় পানিভেজা কালচে-বাদামি দাগ, যা দ্রুত বড় হয়। ঠান্ডা, কুয়াশা আর মেঘলা আবহাওয়ায় কয়েক দিনেই পুরো জমিতে ছড়াতে পারে।',
      noChem: ['আক্রান্ত পাতা আর গাছ তুলে জমি থেকে দূরে পুঁতে ফেলুন', 'কুয়াশার দিনে সেচ কমান, পাতা ভেজা রাখবেন না', 'গাছের মাঝে ফাঁক রাখুন যাতে বাতাস চলে'],
      chem: 'ঝুঁকির আবহাওয়ায় আগেই ম্যানকোজেব উপাদানের ছত্রাকনাশক দিন। রোগ দেখা দিলে মেটালাক্সিল ও ম্যানকোজেব মিশ্রণের ছত্রাকনাশক, লেবেলের মাত্রায়।'
    },
    chilli: {
      short: 'কোঁকড়ানো পাতা', photo: 'মরিচের কোঁকড়ানো পাতার ছবি', name: 'পাতা কোঁকড়ানো (থ্রিপস বা মাকড়)', en: 'Leaf curl from thrips or mites', conf: 74,
      signs: 'পাতা ওপরে বা নিচে কুঁকড়ে ছোট আর মোটা হয়ে যায়, ফুল-ফল কমে। থ্রিপস, মাকড় বা সাদা মাছি এর কারণ; সাদা মাছি ভাইরাসও ছড়ায়।',
      noChem: ['জমিতে হলুদ আর নীল আঠালো ফাঁদ দিন', 'খুব বেশি আক্রান্ত গাছ তুলে ফেলুন', 'জমির আগাছা পরিষ্কার রাখুন'],
      chem: 'মাকড় হলে সালফার উপাদানের মাকড়নাশক, থ্রিপস হলে স্পিনোস্যাড উপাদানের কীটনাশক, লেবেলের মাত্রায়।'
    }
  };
  var SPRAYS = [
    { crop: 'tomato', what: 'ম্যানকোজেব (ছত্রাকনাশক)', date: '২২ মার্চ', wait: 7, left: 0 },
    { crop: 'brinjal', what: 'স্পিনোস্যাড (কীটনাশক)', date: '৩ এপ্রিল', wait: 3, left: 1, from: '৬ এপ্রিল' }
  ];
  // What a buyer sees in the quality report: the last spray before harvest
  var SPRAY_REC = { tomato: ['22 Mar', 'mancozeb, a fungicide'], brinjal: ['30 Mar', 'spinosad, an insecticide'], chilli: ['28 Mar', 'sulphur, a miticide'] };

  // ---------- icons and pictures ----------
  var STROKE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var ICON = {
    home: '<svg viewBox="0 0 24 24" ' + STROKE + '><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
    camera: '<svg viewBox="0 0 24 24" ' + STROKE + '><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    list: '<svg viewBox="0 0 24 24" ' + STROKE + '><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',
    fog: '<svg viewBox="0 0 24 24" ' + STROKE + '><path d="M6 5h12M3 9h18M5 13h14M2 17h20M7 21h10"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="18" height="18" ' + STROKE + '><path d="M15 18l-6-6 6-6"/></svg>',
    radar: '<svg viewBox="0 0 24 24" ' + STROKE + '><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6.5-6.5"/></svg>',
    truck: '<svg viewBox="0 0 24 24" ' + STROKE + '><path d="M2 6h12v10H2z"/><path d="M14 9h4l3 3.5V16h-7"/><circle cx="6.5" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/></svg>',
    cal: '<svg viewBox="0 0 24 24" ' + STROKE + '><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" ' + STROKE + '><path d="M5 20c-1-9 5-15 15-15 0 9-5 15-14 15"/><path d="M5 20l9-9"/><path d="M14 16h4M16 14v4"/></svg>',
    storm: '<svg viewBox="0 0 24 24" ' + STROKE + '><path d="M7 16a4 4 0 1 1 .9-7.9A5.5 5.5 0 0 1 18.5 9 3.5 3.5 0 0 1 18 16"/><path d="M13 12l-3 5h4l-2 4"/></svg>'
  };

  function star(cx, cy, R, r) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      var rad = i % 2 === 0 ? R : r;
      pts.push((cx + rad * Math.cos(ang)).toFixed(1) + ',' + (cy + rad * Math.sin(ang)).toFixed(1));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="#2d6a3d"/>';
  }

  function tomato(cx, cy, r, fill, grade) {
    var s = '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + (r * 0.88).toFixed(1) + '" fill="' + fill + '"/>';
    s += '<ellipse cx="' + (cx - r * 0.38).toFixed(1) + '" cy="' + (cy - r * 0.32).toFixed(1) + '" rx="' + (r * 0.24).toFixed(1) + '" ry="' + (r * 0.15).toFixed(1) + '" fill="#fff" opacity=".3"/>';
    if (grade === 'B') {
      s += '<circle cx="' + (cx + r * 0.35).toFixed(1) + '" cy="' + (cy + r * 0.2).toFixed(1) + '" r="' + (r * 0.1).toFixed(1) + '" fill="#7d4217" opacity=".5"/>';
    }
    if (grade === 'C') {
      s += '<circle cx="' + (cx - r * 0.2).toFixed(1) + '" cy="' + (cy + r * 0.3).toFixed(1) + '" r="' + (r * 0.16).toFixed(1) + '" fill="#6f3a17" opacity=".55"/>';
      s += '<circle cx="' + (cx + r * 0.42).toFixed(1) + '" cy="' + (cy).toFixed(1) + '" r="' + (r * 0.11).toFixed(1) + '" fill="#6f3a17" opacity=".5"/>';
      s += '<path d="M' + (cx + r * 0.05).toFixed(1) + ' ' + (cy - r * 0.15).toFixed(1) + ' l' + (r * 0.12).toFixed(1) + ' ' + (r * 0.2).toFixed(1) + ' l-' + (r * 0.08).toFixed(1) + ' ' + (r * 0.16).toFixed(1) + '" stroke="#5a2410" stroke-width="2" fill="none"/>';
    }
    s += star(cx, cy - r * 0.82, r * 0.42, r * 0.16);
    return s;
  }

  function tomatoesSVG(grade, label) {
    var c = { A: ['#d63a27', '#c8301f', '#db4530'], B: ['#e2672e', '#d8572a', '#e0742f'], C: ['#c4683a', '#b2542c', '#c9733f'] }[grade] || ['#d63a27', '#c8301f', '#db4530'];
    return '<svg viewBox="0 0 240 120" role="img" aria-label="' + (label || 'Grade ' + grade + ' tomatoes') + '">' +
      tomato(72, 74, 30, c[0], grade) + tomato(168, 76, 28, c[2], grade) + tomato(120, 68, 35, c[1], grade) + '</svg>';
  }

  // Simple drawings for the other crops (no photos, no AI-generated images)
  function f1(n) { return n.toFixed(1); }
  function dot(x, y, r, fill, op) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + fill + '"' + (op ? ' opacity="' + op + '"' : '') + '/>'; }
  function oval(x, y, rx, ry, fill, rot, op) {
    return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="' + fill + '"' +
      (rot ? ' transform="rotate(' + rot + ' ' + f1(x) + ' ' + f1(y) + ')"' : '') + (op ? ' opacity="' + op + '"' : '') + '/>';
  }
  function marks(cx, cy, r, grade, col) {
    if (grade === 'B') return dot(cx + r * 0.35, cy + r * 0.1, r * 0.1, col, '.55');
    if (grade === 'C') return dot(cx - r * 0.25, cy + r * 0.15, r * 0.15, col, '.6') + dot(cx + r * 0.4, cy - r * 0.05, r * 0.1, col, '.55');
    return '';
  }

  function drawCrop(key, cx, cy, r, grade) {
    grade = grade || 'A';
    var s = '', x0;
    if (key === 'tomato') return tomato(cx, cy, r, { A: '#d63a27', B: '#e2672e', C: '#c4683a' }[grade], grade);
    if (key === 'brinjal') {
      x0 = cx - r * 1.2;
      s = '<g transform="rotate(-18 ' + f1(cx) + ' ' + f1(cy) + ')">' +
        oval(cx + r * 0.1, cy, r * 1.3, r * 0.62, { A: '#56256b', B: '#66357a', C: '#71506a' }[grade]) +
        oval(cx + r * 0.05, cy - r * 0.3, r * 0.65, r * 0.11, '#fff', 0, '.25') +
        marks(cx + r * 0.3, cy, r, grade, '#2a1030') +
        '<path d="M' + f1(x0 + r * 0.05) + ' ' + f1(cy - r * 0.52) + ' Q' + f1(x0 + r * 0.8) + ' ' + f1(cy - r * 0.35) + ' ' + f1(x0 + r * 0.62) + ' ' + f1(cy) +
        ' Q' + f1(x0 + r * 0.8) + ' ' + f1(cy + r * 0.35) + ' ' + f1(x0 + r * 0.05) + ' ' + f1(cy + r * 0.52) + ' Z" fill="#3f7a3a"/>' +
        '<rect x="' + f1(x0 - r * 0.5) + '" y="' + f1(cy - r * 0.09) + '" width="' + f1(r * 0.6) + '" height="' + f1(r * 0.18) + '" rx="' + f1(r * 0.08) + '" fill="#3f7a3a"/></g>';
      return s;
    }
    if (key === 'chilli') {
      var cc = { A: '#2f8a2f', B: '#4f9b36', C: '#7d8a3a' }[grade];
      s = '<path d="M' + f1(cx - r * 1.05) + ' ' + f1(cy - r * 0.25) + ' Q' + f1(cx - r * 0.1) + ' ' + f1(cy + r * 0.75) + ' ' + f1(cx + r * 1.2) + ' ' + f1(cy - r * 0.05) + '" fill="none" stroke="' + cc + '" stroke-width="' + f1(r * 0.42) + '" stroke-linecap="round"/>' +
        '<path d="M' + f1(cx - r * 0.75) + ' ' + f1(cy - r * 0.12) + ' Q' + f1(cx - r * 0.05) + ' ' + f1(cy + r * 0.45) + ' ' + f1(cx + r * 0.8) + ' ' + f1(cy - r * 0.05) + '" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="' + f1(r * 0.1) + '" stroke-linecap="round"/>' +
        dot(cx - r * 1.05, cy - r * 0.25, r * 0.22, '#3d6b2a') +
        '<path d="M' + f1(cx - r * 1.1) + ' ' + f1(cy - r * 0.3) + ' L' + f1(cx - r * 1.4) + ' ' + f1(cy - r * 0.7) + '" stroke="#3d6b2a" stroke-width="' + f1(r * 0.14) + '" stroke-linecap="round"/>';
      if (grade !== 'A') s += dot(cx + r * 0.2, cy + r * 0.22, r * 0.09, '#4a3b12', '.6');
      return s;
    }
    if (key === 'cauliflower') {
      s = oval(cx - r * 0.7, cy + r * 0.35, r * 0.62, r * 0.32, '#4f8a3e', 28) + oval(cx + r * 0.7, cy + r * 0.35, r * 0.62, r * 0.32, '#4f8a3e', -28) + oval(cx, cy + r * 0.55, r * 0.7, r * 0.3, '#5f9c4a');
      [[0, -0.1], [-0.42, 0.05], [0.42, 0.05], [-0.22, -0.42], [0.22, -0.42], [0, 0.22]].forEach(function (p) {
        s += '<circle cx="' + f1(cx + p[0] * r) + '" cy="' + f1(cy + p[1] * r) + '" r="' + f1(r * 0.36) + '" fill="#f4eed6" stroke="#dccfa6" stroke-width="1"/>';
      });
      return s + marks(cx, cy - r * 0.1, r, grade, '#7a5a2a');
    }
    if (key === 'cabbage') {
      return dot(cx, cy, r, '#79b457') + dot(cx, cy - r * 0.05, r * 0.72, '#a6d486') +
        '<path d="M' + f1(cx - r * 0.62) + ' ' + f1(cy + r * 0.1) + ' Q' + f1(cx) + ' ' + f1(cy - r * 0.8) + ' ' + f1(cx + r * 0.62) + ' ' + f1(cy + r * 0.1) + '" fill="none" stroke="#5f9a42" stroke-width="2"/>' +
        '<path d="M' + f1(cx) + ' ' + f1(cy - r * 0.35) + ' L' + f1(cx) + ' ' + f1(cy + r * 0.7) + '" stroke="#5f9a42" stroke-width="1.6"/>' + marks(cx, cy, r, grade, '#5a4a1a');
    }
    if (key === 'potol') {
      return oval(cx, cy, r * 1.2, r * 0.5, '#5f9c3e', -12) + oval(cx, cy - r * 0.16, r * 0.95, r * 0.08, '#c3e2a8', -12, '.8') + oval(cx, cy + r * 0.14, r * 0.95, r * 0.08, '#c3e2a8', -12, '.8') +
        oval(cx - r * 1.2, cy + r * 0.25, r * 0.12, r * 0.08, '#3f6b2a', -12);
    }
    if (key === 'mango') {
      return oval(cx, cy, r * 0.82, r * 1.0, '#f2b233', 28) + oval(cx + r * 0.25, cy + r * 0.2, r * 0.5, r * 0.6, '#ea7a2c', 28, '.5') +
        oval(cx - r * 0.25, cy - r * 0.35, r * 0.22, r * 0.12, '#fff', 28, '.3') +
        oval(cx + r * 0.5, cy - r * 0.95, r * 0.45, r * 0.15, '#3f7a3a', -30) + marks(cx, cy, r, grade, '#5a3a10');
    }
    if (key === 'litchi') {
      s = '<path d="M' + f1(cx) + ' ' + f1(cy - r * 0.75) + ' L' + f1(cx + r * 0.2) + ' ' + f1(cy - r * 1.1) + '" stroke="#6b4a2b" stroke-width="2"/>' + dot(cx, cy, r * 0.8, '#d24a5e');
      [[-0.35, -0.3], [0.1, -0.45], [0.4, -0.1], [-0.45, 0.15], [0, 0.05], [0.3, 0.35], [-0.15, 0.45]].forEach(function (p) { s += dot(cx + p[0] * r, cy + p[1] * r, r * 0.07, '#9e2a40'); });
      return s;
    }
    return dot(cx, cy, r, '#7fae6a');
  }

  function cropPic(key, grade, label) {
    if (key === 'tomato') return tomatoesSVG(grade, label);
    var name = CROPS[key] ? CROPS[key].en.toLowerCase() : key;
    return '<svg viewBox="0 0 240 120" role="img" aria-label="' + (label || 'Grade ' + grade + ' ' + name) + '">' +
      drawCrop(key, 74, 76, 25, grade) + drawCrop(key, 166, 80, 24, grade) + drawCrop(key, 120, 60, 28, grade) + '</svg>';
  }

  function cropIcon(key) {
    var long = key === 'brinjal' || key === 'chilli' || key === 'potol';
    return '<svg class="crop-ico" viewBox="0 0 40 40" aria-hidden="true" focusable="false">' + drawCrop(key, key === 'chilli' ? 21 : 20, key === 'tomato' ? 23 : 21, long ? 11 : 13, 'A') + '</svg>';
  }

  function forecastChart() {
    var W = 340, H = 180, padL = 30, padR = 12, padT = 12, padB = 28, max = 20;
    var n = FORECAST.days.length;
    function x(i) { return padL + i * (W - padL - padR) / (n - 1); }
    function y(v) { return padT + (1 - v / max) * (H - padT - padB); }
    function path(arr) { return arr.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(' '); }
    function dots(arr, col) { return arr.map(function (v, i) { return '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="' + (i === 0 ? 4.5 : 2.6) + '" fill="' + col + '"/>'; }).join(''); }
    var g = '';
    [0, 5, 10, 15, 20].forEach(function (v) {
      g += '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#dde5d9"/>';
      g += '<text x="' + (padL - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="10" fill="#5b6a5f">' + bn(v) + '</text>';
    });
    var labels = FORECAST.days.map(function (d, i) { return '<text x="' + x(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="#5b6a5f">' + d + '</text>'; }).join('');
    var area = path(FORECAST.ours) + ' L' + x(n - 1).toFixed(1) + ' ' + y(0) + ' L' + x(0).toFixed(1) + ' ' + y(0) + ' Z';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Seven-day price forecast: local market price falls from 6 to 3.5 taka per kg while AgroBridge buyer prices stay near 15 to 16 taka">' +
      g + '<path d="' + area + '" fill="#2d6a3d" opacity=".07"/>' + labels +
      '<path d="' + path(FORECAST.local) + '" fill="none" stroke="#d1442e" stroke-width="2.5"/>' +
      '<path d="' + path(FORECAST.ours) + '" fill="none" stroke="#2d6a3d" stroke-width="2.5"/>' +
      dots(FORECAST.local, '#d1442e') + dots(FORECAST.ours, '#2d6a3d') + '</svg>';
  }

  // Glut Radar: weekly expected harvest (bars) against what local markets absorb (dashed line),
  // with the forecast farm-gate price under each week. Red bars = glut weeks.
  function radarChart(bnMode) {
    var W = bnMode ? 340 : 720, H = bnMode ? 230 : 270, padL = bnMode ? 36 : 48, padR = 10, padT = 22, padB = bnMode ? 58 : 46, max = 1300;
    var n = RADAR.supply.length, bw = (W - padL - padR) / n;
    function y(v) { return padT + (1 - v / max) * (H - padT - padB); }
    var s = '';
    [0, 400, 800, 1200].forEach(function (v) {
      s += '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + f1(y(v)) + '" y2="' + f1(y(v)) + '" stroke="#e3e9e0"/>' +
        '<text x="' + (padL - 6) + '" y="' + f1(y(v) + 4) + '" text-anchor="end" font-size="10" fill="#5b6a5f">' + (bnMode ? bnNum(v) : fmt(v)) + '</text>';
    });
    RADAR.supply.forEach(function (v, i) {
      var x = padL + i * bw + bw * 0.18, w = bw * 0.64, over = v > RADAR.absorb, low = RADAR.price[i] <= 5;
      s += '<rect x="' + f1(x) + '" y="' + f1(y(v)) + '" width="' + f1(w) + '" height="' + f1(y(0) - y(v)) + '" rx="4" fill="' + (over ? '#d1442e' : '#2d6a3d') + '"/>' +
        '<text x="' + f1(x + w / 2) + '" y="' + f1(y(v) - 5) + '" text-anchor="middle" font-size="10" fill="#17231b">' + (bnMode ? bnNum(v) : fmt(v)) + '</text>' +
        '<text x="' + f1(x + w / 2) + '" y="' + f1(H - padB + 15) + '" text-anchor="middle" font-size="10" fill="#5b6a5f">' + (bnMode ? RADAR.weeksBn[i] : RADAR.weeks[i]) + '</text>' +
        '<text x="' + f1(x + w / 2) + '" y="' + f1(H - padB + (bnMode ? 42 : 32)) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + (low ? '#b13723' : '#1f4d2b') + '">' + (bnMode ? tkBn(RADAR.price[i]) : tk(RADAR.price[i])) + '</text>';
    });
    var ay = f1(y(RADAR.absorb));
    s += '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + ay + '" y2="' + ay + '" stroke="#17231b" stroke-width="1.5" stroke-dasharray="5 4"/>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Glut Radar: expected tomato harvest in Chandpur, tonnes per week. This week and the next two weeks are far above what local markets absorb, and the forecast farm-gate price falls to 4 to 5 taka, recovering to 13 taka by mid May.">' + s + '</svg>';
  }

  // Smart pooling: split a pooled lot back to the farmers who supplied it, by kilos
  function poolSplit(l) {
    var n = l.farmers, sum = n * (n + 1) / 2, left = l.kg, rows = [];
    for (var i = 0; i < n; i++) {
      var kg = i === n - 1 ? left : Math.round(l.kg * (n - i) / sum / 10) * 10;
      left -= kg;
      rows.push({ name: POOL_NAMES[(l.id * 2 + i) % POOL_NAMES.length], kg: kg, paid: kg * priceOf(l) });
    }
    return rows;
  }

  // ---------- shells ----------
  function phone(o) {
    var tabs = o.role === 'agent'
      ? [['#/agent', 'ড্যাশবোর্ড', 'home'], ['#/farmer/new', 'ছবি তুলুন', 'camera'], ['#/farmer/orders', 'অর্ডার', 'list']]
      : [['#/farmer', 'হোম', 'home'], ['#/farmer/care', 'যত্ন', 'leaf'], ['#/farmer/plan', 'আগাম', 'radar'], ['#/farmer/new', 'বিক্রি', 'camera'], ['#/farmer/orders', 'অর্ডার', 'list']];
    var tabHtml = tabs.map(function (t) {
      return '<a href="' + t[0] + '" class="' + (o.tab === t[0] ? 'on' : '') + '">' + ICON[t[2]] + t[1] + '</a>';
    }).join('');
    return '<div class="wrap"><div class="phone-stage">' +
      '<div class="phone">' + o.head + '<div class="phone-body">' + o.body + '</div>' +
      '<nav class="phone-tabs" aria-label="App tabs">' + tabHtml + '</nav></div>' +
      '<aside class="phone-notes card"><p class="eyebrow">What you are seeing</p><h2>' + o.noteTitle + '</h2><p>' + o.note + '</p>' +
      '<p class="small muted">The farmer and agent app is in Bangla. All names, prices and results here are sample data.</p></aside>' +
      '</div></div>';
  }

  function head(title, en, back) {
    return '<div class="phone-head">' + (back ? '<a class="back" href="' + back + '">' + ICON.back + 'ফিরে যান</a>' : '') +
      '<div class="hello">' + title + '</div><span class="en">' + en + '</span></div>';
  }

  // ---------- pages ----------
  function home() {
    return '<div class="wrap">' +
      '<section class="hero"><div>' +
      '<p class="eyebrow">Agriculture · Fresh produce · SDG 2.3 · Pilot: Chandpur</p>' +
      '<h1>Sell before the <em>price crashes</em>.</h1>' +
      '<p class="bn-line">দাম পড়ার আগেই বিক্রি করুন।</p>' +
      '<p class="lede">When a harvest floods the market, farm prices collapse: in April 2025, Chandpur tomato farmers got Tk 3–5 a kilo. AgroBridge warns farmers weeks before a glut, lines up buyers before the harvest, grades every lot from a photo, and pools small farms into truck-size loads. All season, a Crop Doctor tells farmers which pest or disease to watch for and how to treat it safely. We start with tomatoes in Chandpur and add crops season by season.</p>' +
      '<div class="hero-cta"><a class="btn" href="#/farmer/plan">See the Glut Radar</a><a class="btn ghost" href="#/buyer/book">Book as a buyer</a></div>' +
      '</div>' +
      '<aside class="gap-card" aria-label="The price gap">' +
      '<p class="eyebrow">The price gap · tomatoes, Chandpur</p>' +
      '<div class="gap-row"><span>Chandpur farmers got, Apr 2025</span><span class="val low">৳3–5<small class="muted"> /kg</small></span></div>' +
      '<div class="gap-row"><span>Same district\'s city markets, Apr 2025</span><span class="val high">৳15–20<small class="muted"> /kg</small></span></div>' +
      '<div class="gap-row"><span>Dhaka kitchen markets, Jan 2026</span><span class="val">৳40–80<small class="muted"> /kg</small></span></div>' +
      '<p class="small muted mt-10">Sources: <a href="' + SRC.unb + '" target="_blank" rel="noopener">UNB, 2 Apr 2025</a> · <a href="' + SRC.bdnews + '" target="_blank" rel="noopener">bdnews24, 24 Jan 2026</a></p>' +
      '</aside></section>' +

      '<section class="section"><h2>Five tools, from planting to payment</h2><div class="tools">' +
      '<a class="card tool" href="#/farmer/care"><span class="when">All season</span><span class="tool-ico">' + ICON.leaf + '</span><h3>Crop Doctor</h3><p class="muted">Planting dates drive pest and disease reminders for each crop stage. A photo of a sick plant names the problem and a vetted treatment, and the app counts the waiting days after each spray.</p><span class="go">See it →</span></a>' +
      '<a class="card tool" href="#/farmer/plan"><span class="when">2–3 weeks before harvest</span><span class="tool-ico">' + ICON.radar + '</span><h3>Glut Radar</h3><p class="muted">Farmers and agents register what they planted and when. We forecast each district\'s weekly harvest against what local markets can absorb, and warn before a glut.</p><span class="go">See it →</span></a>' +
      '<a class="card tool" href="#/buyer/book"><span class="when">Before harvest</span><span class="tool-ico">' + ICON.cal + '</span><h3>Pre-harvest booking</h3><p class="muted">Superstores, wholesalers and processors book volume per grade at a fixed price. Farmers see guaranteed offers, so a glut cannot strand their crop.</p><span class="go">Book as a buyer →</span></a>' +
      '<a class="card tool" href="#/farmer/new"><span class="when">Harvest day</span><span class="tool-ico">' + ICON.camera + '</span><h3>Photo grading + Freshness Clock</h3><p class="muted">An image model splits each lot into A, B and C and predicts how many days it stays fresh, so every lot goes to a buyer it can reach in time.</p><span class="go">Try it →</span></a>' +
      '<a class="card tool" href="#/buyer/lot/1"><span class="when">Same day</span><span class="tool-ico">' + ICON.truck + '</span><h3>Smart pooling</h3><p class="muted">Small lots of the same grade are pooled into truck loads for big buyers. bKash pays each farmer for their own kilos.</p><span class="go">See a pooled lot →</span></a>' +
      '</div></section>' +

      freshFeature() +

      '<section class="section"><h2>Not just a tomato problem</h2><div class="national">' +
      '<div class="card"><div class="v">17.09 million t</div><p class="muted">vegetables grown in Bangladesh in one year (FY2024-25)</p><p class="small muted mt-10">BBS, via <a href="' + SRC.veg + '" target="_blank" rel="noopener">FreshPlaza, Sep 2025</a></p></div>' +
      '<div class="card"><div class="v bad">23.6–43.5%</div><p class="muted">of fruit and vegetables lost after harvest, across 13 crops studied</p><p class="small muted mt-10">BAU study, <a href="' + SRC.loss + '" target="_blank" rel="noopener">Financial Express, Oct 2011</a></p></div>' +
      '<div class="card"><div class="v bad">Tk 3,442 crore</div><p class="muted">lost every year on those 13 crops, at retail prices</p><p class="small muted mt-10">Same study</p></div>' +
      '</div></section>' +

      cropCalendar() +

      '<section class="section"><h2>Three people, one bridge</h2><div class="roles">' +
      '<a class="card role" href="#/farmer"><span class="pill">কৃষক · Farmer</span><h3>Crop care, warnings and a fair price</h3><p class="muted">A Bangla app: pest and disease advice, glut warnings, guaranteed offers from buyers, and a photo grade. Farmers pay no fees.</p><span class="go">Open the farmer app →</span></a>' +
      '<a class="card role" href="#/agent"><span class="pill sun">এজেন্ট · Agent</span><h3>A village agent for farmers without smartphones</h3><p class="muted">Lists crops for 30–50 farmers, pools their lots into truck loads, and earns 30% of our commission.</p><span class="go">Open the agent view →</span></a>' +
      '<a class="card role" href="#/buyer"><span class="pill tomato">Buyer</span><h3>Graded supply, booked ahead</h3><p class="muted">Book volume before the harvest, or buy pooled lots that come with a quality report.</p><span class="go">Open the marketplace →</span></a>' +
      '</div></section></div>';
  }

  function freshFeature() {
    var rows = ['A', 'B', 'C'].map(function (g) {
      var en = { A: 'Dhaka superstore, about 5 hours away', B: 'Dhaka wholesaler, about 5 hours away', C: 'Nearby sauce factory, today' }[g];
      var stage = { A: 'Light red', B: 'Red', C: 'Overripe' }[g];
      var d = FRESH.days[g];
      return '<div class="clock-row"><span class="grade ' + g + '">' + g + '</span><div><div class="row between"><strong>' + stage + '</strong><span class="num"><b>' + d + '</b> day' + (d > 1 ? 's' : '') + ' fresh</span></div>' + freshBar(d) +
        '<div class="small muted">→ ' + en + '</div></div></div>';
    }).join('');
    return '<section class="section"><div class="card fresh-hero"><div class="stack">' +
      '<p class="eyebrow" style="color:var(--tomato)">Uncommon feature · Freshness Clock · সতেজতার ঘড়ি</p>' +
      '<h2 style="margin:0">Every lot knows how long it will last</h2>' +
      '<p class="muted">From the same photo, our model reads the ripeness stage of the tomatoes. It combines that with the temperature and humidity forecast to predict how many days the lot stays sellable. AgroBridge then offers each lot only to buyers who can collect it in time. If a lot is running out of time, its price drops a little and nearby processors are alerted, so it is sold instead of thrown away.</p>' +
      '<p class="small muted">Predicting tomato shelf life from phone photos has been shown in research (<a href="' + SRC.shelf + '" target="_blank" rel="noopener">Begum &amp; Hazarika, CIGR Journal, 2025</a>). We have not found a marketplace that uses it to route and price produce.</p>' +
      '<div class="row"><a class="btn ghost" href="#/farmer/result">See it in the farmer app</a><a class="btn ghost" href="#/buyer/lot/3">See a rescue price</a></div></div>' +
      '<div class="clocks"><p class="small muted">Sample: one 500 kg lot at ' + FRESH.temp + '°C and ' + FRESH.hum + '% humidity</p>' + rows + '</div></div></section>';
  }

  function cropStatus(c) {
    return c.ai === c.sell ? 'AI grading from ' + c.ai : 'Agent grading ' + c.sell + ', AI from ' + c.ai;
  }

  function cropCalendar() {
    var M = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
    var head = '<div class="cal-row cal-head"><span class="cal-crop">Crop</span>' + M.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '<span class="cal-status">On AgroBridge</span></div>';
    var rows = CROP_ORDER.map(function (k) {
      var c = CROPS[k];
      var cells = ALL_YEAR.map(function (m) {
        return '<span class="cal-cell">' + (c.months.indexOf(m) >= 0 ? '<i class="ph-' + c.sell + '"></i>' : '') + '</span>';
      }).join('');
      return '<div class="cal-row"><span class="cal-crop">' + cropIcon(k) + '<span>' + c.en + '<small>' + c.bn + '</small></span></span>' + cells +
        '<span class="cal-status"><b>' + (c.sell === 2027 ? 'Pilot 2027' : 'From ' + c.sell) + '</b><br><span class="muted">' + cropStatus(c) + '</span></span></div>';
    }).join('');
    var months = ALL_YEAR.map(function (m) {
      return CROP_ORDER.filter(function (k) { return CROPS[k].months.indexOf(m) >= 0; }).length;
    });
    return '<section class="section"><h2>One platform, every season</h2>' +
      '<p class="muted cal-intro">Tomatoes are only the first crop. The marketplace, village agents, orders and bKash payments work for any crop; only the grading model is trained crop by crop. Until a crop\'s model is ready, agents grade it by hand with a photo checklist, and those labelled photos train its model.</p>' +
      '<div class="card cal"><div class="cal-scroll"><div class="cal-grid">' + head + rows + '</div></div>' +
      '<div class="cal-foot"><span class="cal-key"><i class="ph-2027"></i>Pilot 2027</span><span class="cal-key"><i class="ph-2028"></i>Added 2028</span><span class="cal-key"><i class="ph-2029"></i>Added 2029</span>' +
      '<strong>At least ' + Math.min.apply(null, months) + ' crops to sell in every month of the year.</strong></div>' +
      '<p class="small muted cal-note">Main harvest months, approximate. Brinjal and green chilli are grown all year.</p></div></section>';
  }

  function farmerHome() {
    var recent = FARMER_ORDERS.slice(0, 2).map(function (o) {
      return '<div class="mini-item"><div><div class="t">' + o.buyer + '</div><div class="small muted">' + bnNum(o.kg) + ' কেজি · ' + tkBn(o.price) + '/কেজি</div></div><span class="status ' + o.cls + '">' + o.status + '</span></div>';
    }).join('');
    var body =
      '<a class="alert danger" href="#/farmer/plan">' + ICON.radar + '<div><strong>Glut Radar: আগামী ৩ সপ্তাহ দাম পড়ার ঝুঁকি</strong>চাঁদপুরে টমেটোর জোগান বাজারের চাহিদার প্রায় দ্বিগুণ। হাটে না বেচে আগাম বুকিং নিন →<span class="en">Glut warning: harvest far above what local markets absorb</span></div></a>' +
      '<a class="alert" href="#/farmer/care">' + ICON.storm + '<div><strong>কালবৈশাখীর সম্ভাবনা, আর্দ্রতা ৮৫%</strong>আগামী ২ দিন ঝড়-বৃষ্টি হতে পারে, পাকা টমেটো আগেই তুলুন। গরম-আর্দ্র আবহাওয়ায় বেগুনে ছিদ্রকারী পোকার ঝুঁকি বেশি: ফসলের ডাক্তার দেখুন →<span class="en">Weather alert: storms likely and pest risk up. Opens the Crop Doctor</span></div></a>' +
      '<div class="price-card"><div class="row between"><strong>আজকের দাম</strong><span class="pill">টমেটোতে প্রায় ৩ গুণ</span></div><span class="en">Today\'s prices for your crops, taka per kg</span>' +
      '<div class="cp-head"><span>ফসল</span><span>স্থানীয় হাট</span><span>AgroBridge</span></div>' +
      MY_PRICES.map(function (p) {
        return '<div class="cp-row"><span class="cp-name">' + cropIcon(p.crop) + CROPS[p.crop].bn + '</span><span class="cp-local">' + tkBn(p.local) + '</span><span class="cp-ours">৳' + p.ours + '</span></div>';
      }).join('') +
      '<p class="small muted mt-10">AgroBridge-এর দাম grade অনুযায়ী বদলায়।</p></div>' +
      '<a class="btn tomato block" href="#/farmer/new">' + ICON.camera.replace('<svg', '<svg width="22" height="22"') + 'নতুন ফসল বিক্রি করুন</a>' +
      '<div class="row between"><strong>সাম্প্রতিক অর্ডার</strong><a class="small" href="#/farmer/orders">সব দেখুন</a></div>' +
      '<div class="mini-list">' + recent + '</div>' +
      '<p class="small muted"><span class="sample-tag">নমুনা ডেটা</span></p>';
    return phone({
      head: '<div class="phone-head"><div class="hello">শুভ সকাল, আব্দুল করিম</div><div class="where">মতলব উত্তর, চাঁদপুর · টমেটো, বেগুন ও মরিচ চাষী</div></div>',
      body: body, tab: '#/farmer',
      noteTitle: 'Farmer home',
      note: 'A Glut Radar warning comes first: this week Chandpur\'s tomato harvest is far above what local markets absorb. Below it are a weather-risk alert, today\'s prices for each of the farmer\'s crops, and one big button to sell. Built for farmers who read Bangla on a basic smartphone.'
    });
  }

  function farmerPlan() {
    var offers = OFFERS.map(function (o) {
      var done = state.booked[o.id];
      return '<div class="mini-item offer"><div><div class="row" style="gap:8px"><span class="grade ' + o.grade + '">' + o.grade + '</span><span class="t">' + o.buyer + '</span></div>' +
        '<div class="small muted mt-10">' + (o.kg ? bnNum(o.kg) + ' কেজি পর্যন্ত' : 'যত কেজি দেবেন') + ' · ' + o.when + '</div>' +
        '<div class="small"><strong class="num" style="color:var(--leaf)">' + tkBn(o.price) + '/কেজি</strong> নিশ্চিত দাম</div></div>' +
        '<button type="button" class="btn sm' + (done ? ' ghost' : '') + '" data-book="' + o.id + '"' + (done ? ' disabled' : '') + '>' + (done ? 'নেওয়া হয়েছে ✓' : 'বুকিং নিন') + '</button></div>';
    }).join('');
    var body =
      '<div class="price-card"><div class="row between"><strong>আপনার টমেটো</strong><span class="pill">নিবন্ধিত</span></div><span class="en">Your registered planting</span>' +
      '<div class="facts3"><div><div class="small muted">লাগানো</div><strong>১৫ ডিসেম্বর</strong></div><div><div class="small muted">জমি</div><strong>৪০ শতাংশ</strong></div><div><div class="small muted">বাকি ফসল</div><strong>আনুমানিক ১,০০০ কেজি</strong></div></div></div>' +
      '<div class="price-card chart"><div class="row between"><strong>Glut Radar · চাঁদপুর</strong><span class="pill tomato">ঝুঁকি বেশি</span></div>' +
      '<span class="en">Expected tomato harvest in the district, tonnes per week, and forecast price at local haats</span>' + radarChart(true) +
      '<div class="legend"><span><i style="background:#d1442e;height:10px"></i>বেশি জোগান</span><span><i class="dash"></i>বাজার যতটা নিতে পারে</span><span>নিচের সারি: হাটের আনুমানিক দাম</span></div>' +
      '<p class="small mt-10"><strong>এই সপ্তাহ থেকে ৩ সপ্তাহ</strong> চাঁদপুরে টমেটোর জোগান বাজারের চাহিদার প্রায় দ্বিগুণ থাকবে। হাটে দাম ৪–৫ টাকায় নামতে পারে। মে মাসে দাম আবার উঠবে।</p>' +
      '<p class="small muted mt-10">প্রথম সতর্কবার্তা পাঠানো হয়েছিল ১৫ মার্চ, ৩ সপ্তাহ আগে। এটা কৃষক আর এজেন্টদের নিবন্ধিত চাষ আর সরকারি বাজারদরের ইতিহাস থেকে হিসাব করা।</p></div>' +
      '<div class="alert good">' + ICON.check + '<div><strong>পরামর্শ</strong>হাটে ৪–৫ টাকায় না বেচে নিচের আগাম বুকিংয়ে দিন। ফসল তোলার দিন এজেন্ট grade মিলিয়ে নেবেন।</div></div>' +
      '<div class="row between"><strong>আগাম বুকিং</strong><span class="en">Buyers who booked before the harvest</span></div>' +
      '<div class="mini-list">' + offers + '</div>' +
      '<p class="small muted">বুকিং নিলে দাম পড়লেও নিশ্চিত দামের কম পাবেন না। <span class="sample-tag">নমুনা ডেটা</span></p>';
    return phone({
      head: head('আগাম পরিকল্পনা', 'Plan ahead: Glut Radar and bookings', '#/farmer'),
      body: body, tab: '#/farmer/plan',
      noteTitle: 'Glut Radar and pre-harvest booking',
      note: 'Farmers and agents register each planting: crop, land and expected harvest weeks. We add these up per district and compare them with what local markets usually absorb, using past prices from the Department of Agricultural Marketing. When a glut is coming, farmers are warned weeks ahead and see buyers who have already booked volume at a guaranteed price. Red bars are glut weeks.'
    });
  }

  function farmerCare() {
    var crops = CARE.map(function (c) {
      var lvl = { high: ['tomato', 'ঝুঁকি বেশি'], mid: ['sun', 'নজর রাখুন'], low: ['', 'ঝুঁকি কম'] }[c.risk];
      return '<div class="care-crop"><div class="row between"><span class="cp-name">' + cropIcon(c.crop) + CROPS[c.crop].bn + '</span><span class="pill ' + lvl[0] + '">' + lvl[1] + '</span></div>' +
        '<div class="small muted">লাগানো ' + c.planted + ' · ' + bn(c.day) + ' দিন · ' + c.stage + '</div>' +
        '<p class="small care-todo">' + c.todo + '</p></div>';
    }).join('');
    var d = DX[state.dx];
    var tabs = DX_ORDER.map(function (k) {
      return '<button type="button" class="chip' + (state.dx === k ? ' on' : '') + '" data-dx="' + k + '" aria-pressed="' + (state.dx === k) + '">' + cropIcon(k) + DX[k].short + '</button>';
    }).join('');
    var pic = state.dxPhoto ? '<img src="' + state.dxPhoto + '" alt="Your photo of the sick plant">' : ICON.leaf;
    var unsure = d.conf < 80;
    var sprays = SPRAYS.map(function (s) {
      return '<div class="spray-row"><div><span class="cp-name">' + cropIcon(s.crop) + CROPS[s.crop].bn + ' · ' + s.what + '</span>' +
        '<div class="small muted">স্প্রে ' + s.date + ' · লেবেলে অপেক্ষা ' + bn(s.wait) + ' দিন</div></div>' +
        '<span class="status ' + (s.left ? 'move' : 'paid') + '">' + (s.left ? s.from + ' থেকে' : 'তোলা যাবে ✓') + '</span></div>';
    }).join('');
    var body =
      '<div class="alert">' + ICON.storm + '<div><strong>আবহাওয়া ঝুঁকি · আগামী ৩ দিন</strong>' + bn(FRESH.temp) + '°সে, আর্দ্রতা ' + bn(FRESH.hum) + '%, কালবৈশাখীর সম্ভাবনা। এই গরম-আর্দ্র আবহাওয়ায় বেগুনে ডগা ও ফল ছিদ্রকারী পোকা আর মরিচে আগা মরা রোগ বাড়ে।<span class="en">Pest and disease risk from the 3-day weather forecast</span></div></div>' +
      '<div class="price-card"><div class="row between"><strong>এই সপ্তাহে যা করবেন</strong><span class="pill">আপনার ৩টা ফসল</span></div><span class="en">This week\'s care steps, from each crop\'s planting date</span>' + crops + '</div>' +
      '<div class="price-card stack dx" id="dx"><div><div class="row between"><strong>ছবি দেখে রোগ চেনা</strong><span class="sample-tag">নমুনা</span></div><span class="en">Photo diagnosis: tap a sample, or take a photo</span></div>' +
      '<div class="chips">' + tabs + '</div>' +
      '<div class="dx-head"><div class="dx-pic">' + pic + '</div><div><div class="small muted">' + (state.dxPhoto ? 'আপনার ছবি (নমুনা ফলাফল)' : d.photo) + '</div><div class="dx-name">' + d.name + '</div><span class="en">' + d.en + '</span>' +
      '<span class="pill ' + (unsure ? 'sun' : '') + '">AI নিশ্চয়তা ' + bn(d.conf) + '%</span></div></div>' +
      '<p class="small">' + d.signs + '</p>' +
      '<div class="dx-step good"><strong>১. আগে ওষুধ ছাড়া</strong><ul>' + d.noChem.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
      '<div class="dx-step"><strong>২. বেশি হলে ওষুধ</strong><p class="small">' + d.chem + '</p></div>' +
      '<div class="dx-step warn"><strong>৩. সাবধানে</strong><p class="small">মাস্ক আর গ্লাভস পরে স্প্রে করুন, শিশুদের দূরে রাখুন, খালি প্যাকেট পুকুরে ফেলবেন না। লেবেলে লেখা অপেক্ষার দিন পার না হলে ফসল তুলবেন না।</p></div>' +
      (unsure ? '<div class="info"><strong>AI পুরোপুরি নিশ্চিত না</strong>ছবিটা আপনার এজেন্ট আর উপসহকারী কৃষি কর্মকর্তার কাছে পাঠানো হয়েছে। তাঁরা মিলিয়ে উত্তর দেবেন।<span class="en">Low confidence: the photo goes to the agent and the agriculture officer</span></div>' : '') +
      '<label class="btn block" for="dxphoto">' + ICON.camera.replace('<svg', '<svg width="22" height="22"') + 'অসুস্থ গাছের ছবি তুলুন</label>' +
      '<input id="dxphoto" type="file" accept="image/*" capture="environment" hidden>' +
      '<button type="button" class="btn ghost block" id="ask-officer">কৃষি কর্মকর্তাকে প্রশ্ন করুন</button></div>' +
      '<div class="price-card"><div class="row between"><strong>স্প্রে খাতা</strong><span class="pill">নিরাপদ ফসল</span></div><span class="en">Spray log: waiting days before harvest</span>' + sprays +
      '<p class="small muted mt-10">অপেক্ষার দিন পার না হলে সেই ফসল AgroBridge-এ বিক্রির জন্য দেওয়া যায় না। ক্রেতা মানের রিপোর্টে শেষ স্প্রের তারিখ দেখেন।</p>' +
      '<button type="button" class="btn ghost block mt-10" id="add-spray">নতুন স্প্রে লিখুন</button></div>' +
      '<p class="small muted">সব পরামর্শ কৃষি সম্প্রসারণ অধিদপ্তর আর বারি-র সুপারিশ থেকে নেওয়া। AI নিজে থেকে ওষুধ বানিয়ে বলে না। ব্র্যান্ড নয়, উপাদানের নাম দেখানো হয়; মাত্রা প্যাকেটের লেবেল অনুযায়ী। <span class="sample-tag">নমুনা ডেটা</span></p>';
    return phone({
      head: head('ফসলের ডাক্তার', 'Crop Doctor: care calendar, photo diagnosis, spray log', '#/farmer'),
      body: body, tab: '#/farmer/care',
      noteTitle: 'Crop Doctor (ফসলের ডাক্তার)',
      note: 'Many farmers forget which pest comes at which stage, and ask a better-read neighbour what to spray. The planting dates they register for the Glut Radar now also drive a care calendar: each week the app says what to watch for, and the weather forecast raises pest and disease alerts. A photo of a sick plant is matched to a disease or pest by an image model trained on labelled leaf photos, starting with public sets such as PlantVillage plus photos our agents label. The advice comes only from a vetted table of Department of Agricultural Extension and BARI recommendations: non-chemical steps first, then the active ingredient, with the dose from the product label. When the model is unsure, the photo goes to the village agent and the agriculture officer. The spray log counts the waiting days after each spray, and a lot cannot be listed until they pass, so buyers know it is safe to eat.'
    });
  }

  function farmerNew() {
    var c = CROPS[state.crop];
    var photo = state.photo
      ? '<img src="' + state.photo + '" alt="Your ' + c.en.toLowerCase() + ' photo"><span class="small">ছবি বদলাতে আবার চাপুন</span>'
      : ICON.camera + '<strong>' + c.of + ' ছবি তুলুন</strong><span class="small muted">৩–৫টা ছবি তুললে ফলাফল আরও নির্ভুল হয়</span><span class="en">Take 3–5 photos of the harvest</span>';
    var picks = PILOT_CROPS.concat(['cauliflower', 'mango']).map(function (k) {
      var x = CROPS[k], live = x.sell === 2027;
      var tag = !live ? bn(x.sell) + ' থেকে' : (x.ai === 2027 ? 'AI grading' : 'এজেন্ট grading');
      return '<button type="button" class="cpick' + (state.crop === k ? ' on' : '') + '" data-crop="' + k + '"' + (live ? '' : ' disabled') + ' aria-pressed="' + (state.crop === k) + '">' +
        cropIcon(k) + '<span>' + x.bn + '</span><small>' + tag + '</small></button>';
    }).join('');
    var action = c.ai === 2027
      ? '<button id="analyze" class="btn block" type="button">AI দিয়ে মান যাচাই করুন</button>'
      : '<div class="info"><strong>' + c.of + ' AI grading আসছে ' + bn(c.ai) + '-এ</strong>এখন আপনার এজেন্ট এসে হাতে grade করবেন। তাঁর তোলা আর grade করা ছবি দিয়েই পরে এই ফসলের AI শেখানো হবে।<span class="en">The agent grades this crop by hand; the labelled photos train its AI model</span></div>' +
        '<button id="call-agent" class="btn block" type="button">এজেন্টকে grade করতে ডাকুন</button>';
    var body =
      '<div class="field"><span class="flabel">কোন ফসল বিক্রি করবেন?</span><div class="crop-pick">' + picks + '</div></div>' +
      '<label class="dropzone" for="photo">' + photo + '</label>' +
      '<input id="photo" type="file" accept="image/*" capture="environment" hidden>' +
      '<div class="field"><label for="qty">পরিমাণ (কেজি)</label><input id="qty" type="number" min="50" step="50" inputmode="numeric" value="' + state.qty + '"></div>' +
      '<div class="field"><span class="flabel">কবে তুলবেন?</span><div class="seg">' +
      '<button type="button" data-when="today" class="' + (state.when === 'today' ? 'on' : '') + '">আজ</button>' +
      '<button type="button" data-when="tomorrow" class="' + (state.when === 'tomorrow' ? 'on' : '') + '">কাল</button></div></div>' +
      action +
      '<p class="small muted">এই prototype-এ ছবি আপনার ফোনেই থাকে, কোথাও পাঠানো হয় না। ফলাফল নমুনা।</p>';
    return phone({
      head: head('নতুন ফসল বিক্রি', 'New listing', '#/farmer'),
      body: body, tab: '#/farmer/new',
      noteTitle: 'Step 1: pick the crop, photograph the harvest',
      note: 'The farmer or agent picks the crop, takes a few photos and enters the amount. Tomatoes go to our grading model. Brinjal and chilli can already be sold too: the village agent grades them by hand, and those labelled photos become the training data for their own models in 2028. In this prototype your photo stays on your device and every result is sample data.'
    });
  }

  function farmerResult() {
    var qty = state.qty;
    var kg = { A: Math.round(qty * RESULT.split.A / 100), B: Math.round(qty * RESULT.split.B / 100) };
    kg.C = qty - kg.A - kg.B;
    var ours = kg.A * RESULT.price.A + kg.B * RESULT.price.B + kg.C * RESULT.price.C;
    var local = qty * RESULT.local;
    var photo = state.photo ? '<img src="' + state.photo + '" alt="Your tomato photo">' : tomatoesSVG('A', 'Sample tomato photo');
    var routes = ['A', 'B', 'C'].map(function (g) {
      return '<div class="route"><span class="grade ' + g + '">' + g + '</span><div><div class="who">' + GRADE[g].bnBuyers + '</div><div class="small muted">' + bnNum(kg[g]) + ' কেজি × ' + tkBn(RESULT.price[g]) + '</div></div><div class="amt">' + tkBn(kg[g] * RESULT.price[g]) + '</div></div>';
    }).join('');
    var body =
      '<div class="result-photo">' + photo + '<span class="sample-tag tag">নমুনা ফলাফল</span></div>' +
      '<div class="price-card stack"><div class="row between"><strong>মোট ' + bnNum(qty) + ' কেজি</strong><span class="pill">AI নিশ্চয়তা ' + bn(RESULT.confidence) + '%</span></div>' +
      '<div class="split" role="img" aria-label="Grade A 55 percent, grade B 35 percent, grade C 10 percent">' +
      '<div class="A" style="width:' + RESULT.split.A + '%">A ' + bn(RESULT.split.A) + '%</div><div class="B" style="width:' + RESULT.split.B + '%">B ' + bn(RESULT.split.B) + '%</div><div class="C" style="width:' + RESULT.split.C + '%">C</div></div>' +
      '<div>' + routes + '</div></div>' +
      '<div class="earn"><div class="ours" style="background:var(--leaf-soft)"><div class="small">AgroBridge-এ আনুমানিক আয়</div><div class="big">' + tkBn(ours) + '</div></div>' +
      '<div style="background:var(--tomato-soft)"><div class="small">স্থানীয় হাটে (৳৫/কেজি)</div><div class="big">' + tkBn(local) + '</div></div></div>' +
      '<p class="pill" style="align-self:flex-start">+' + tkBn(ours - local) + ' বেশি আয়</p>' +
      '<div class="price-card"><strong>মানের বিবরণ</strong><span class="en">Quality details</span>' +
      '<p class="mt-10">পাকার মাত্রা: <strong>বেশিরভাগ হালকা লাল</strong></p>' +
      '<div class="chips mt-10"><span class="pill tomato">দাগ ' + bn(RESULT.marks) + '%</span><span class="pill tomato">ফাটল ' + bn(RESULT.cracks) + '%</span><span class="pill tomato">নরম ' + bn(RESULT.soft) + '%</span></div></div>' +
      '<div class="price-card"><div class="row between"><strong>সতেজতার ঘড়ি</strong><span class="pill tomato">' + bn(FRESH.temp) + '°সে · আর্দ্রতা ' + bn(FRESH.hum) + '%</span></div><span class="en">Freshness Clock: days each grade stays sellable</span>' +
      ['A', 'B', 'C'].map(function (g) {
        var d = FRESH.days[g];
        return '<div class="fresh-row"><span class="grade ' + g + '">' + g + '</span><div><div class="row between"><span class="small">' + FRESH.dest[g] + '</span><strong class="num">' + bn(d) + ' দিন</strong></div>' + freshBar(d) + '</div></div>';
      }).join('') +
      '<p class="small muted mt-10">ছবিতে পাকার মাত্রা আর আগামী ৩ দিনের গরম-আর্দ্রতা দেখে হিসাব। তাই C grade আজই কাছের কারখানায় যাবে, আর A grade নিরাপদে ঢাকা পর্যন্ত যেতে পারবে।</p></div>' +
      '<div class="price-card chart"><strong>আগামী ৭ দিনের দামের পূর্বাভাস</strong><span class="en">7-day price forecast, taka per kg</span>' + forecastChart() +
      '<div class="legend"><span><i style="background:#d1442e"></i>স্থানীয় হাট</span><span><i style="background:#2d6a3d"></i>AgroBridge ক্রেতা</span></div>' +
      '<p class="small mt-10">স্থানীয় দাম কমছে। আজই বিক্রি করা ভালো।</p></div>' +
      '<button id="publish" class="btn block" type="button">Listing প্রকাশ করুন</button>';
    return phone({
      head: head('AI-এর ফলাফল', 'AI grading result', '#/farmer/new'),
      body: body, tab: '#/farmer/new',
      noteTitle: 'Steps 2 and 3: grade and fair price',
      note: 'The model splits the lot into grades A, B and C, flags marks, cracks and softness, and the Freshness Clock predicts how many days each grade will last in this heat. Grade C has one day, so it goes to a nearby processor today; Grade A has five, so it can travel to Dhaka. A 7-day price forecast sits below. Each grade is routed to a different type of buyer, so even soft Grade C tomatoes find a processor instead of being fed to cattle.'
    });
  }

  function farmerOrders() {
    var total = 0;
    var items = FARMER_ORDERS.map(function (o) {
      total += o.kg * o.price;
      return '<div class="mini-item"><div><div class="row" style="gap:8px"><span class="grade ' + o.grade + '">' + o.grade + '</span><span class="t">' + o.buyer + '</span></div>' +
        '<div class="small muted mt-10">' + bnNum(o.kg) + ' কেজি × ' + tkBn(o.price) + ' = ' + tkBn(o.kg * o.price) + '</div></div><span class="status ' + o.cls + '">' + o.status + '</span></div>';
    }).join('');
    var body = '<div class="mini-list">' + items + '</div>' +
      '<div class="earn"><div style="background:var(--leaf-soft)"><div class="small">এই লটে মোট আয়</div><div class="big">' + tkBn(total) + '</div></div>' +
      '<div style="background:var(--tomato-soft)"><div class="small">স্থানীয় হাটে পেতেন</div><div class="big">' + tkBn(500 * RESULT.local) + '</div></div></div>' +
      '<p class="small muted">ওজনের পর ২৪ ঘণ্টার মধ্যে টাকা bKash-এ আসে। <span class="sample-tag">নমুনা ডেটা</span></p>';
    return phone({
      head: head('আমার অর্ডার', 'My orders', '#/farmer'),
      body: body, tab: '#/farmer/orders',
      noteTitle: 'Step 4: sell direct',
      note: 'One 500 kg lot, three buyers: Grade A to a superstore, B to a Dhaka wholesaler, C to a sauce processor. If one buyer pulls out, the others still buy. Farmers are paid by bKash after weighing.'
    });
  }

  function agentHome() {
    var total = 0;
    var list = PICKUPS.map(function (p) {
      total += p.kg;
      var ai = CROPS[p.crop].ai === 2027;
      return '<div class="mini-item"><div class="mi-crop">' + cropIcon(p.crop) + '<div><div class="t">' + p.farmer + '</div><div class="small muted">' + CROPS[p.crop].bn + ' · ' + p.time + '</div></div></div>' +
        '<div class="mi-right"><strong class="num">' + bnNum(p.kg) + ' কেজি</strong><span class="status ' + (ai ? 'paid' : 'move') + '">' + (ai ? 'AI grade' : 'হাতে grade') + '</span></div></div>';
    }).join('');
    var body =
      '<div class="stats"><div class="stat"><div class="v">৩৮</div><div class="small">কৃষক</div></div>' +
      '<div class="stat"><div class="v">' + bnNum(total) + '</div><div class="small">আজকের কেজি</div></div>' +
      '<div class="stat"><div class="v">৳৬,৩০০</div><div class="small">এই মাসের আয়</div></div></div>' +
      '<div class="row between"><strong>আজকের সংগ্রহ</strong><span class="en">Today\'s pickups</span></div>' +
      '<div class="mini-list">' + list + '</div>' +
      '<div class="price-card"><div class="row between"><strong>আজকের ট্রাক pool</strong><span class="pill">Grade A টমেটো</span></div><span class="en">Smart pooling: small lots of one grade fill one truck</span>' +
      '<p class="small mt-10">সিটি সুপারশপ, ঢাকা (আগাম বুকিং BK-031) · ৭ জন কৃষক</p>' +
      '<div class="meter" role="img" aria-label="1,640 of 2,000 kg pooled"><span style="width:82%"></span></div>' +
      '<div class="row between small"><span>১,৬৪০ কেজি জমা হয়েছে</span><span>ট্রাক ভরতে ২,০০০ কেজি</span></div>' +
      '<p class="small muted mt-10">একজনের ৫০–৩০০ কেজি বড় ক্রেতা নেন না। তাই একই grade-এর lot মিলিয়ে ট্রাক ভরা হয়, আর কে কত কেজি দিলেন সেই হিসাবে প্রত্যেকের bKash-এ টাকা যায়।</p></div>' +
      '<div class="price-card"><div class="row between"><strong>AI শেখানোর ছবি</strong><span class="pill">এই মাসে ২১৪টা</span></div><span class="en">Labelled photos for the next crop models</span>' +
      '<p class="small mt-10">বেগুন আর মরিচ এখন আপনি হাতে grade করছেন। প্রতিটা ছবির সাথে আপনার দেওয়া grade জমা হয়, আর সেগুলো দিয়ে ২০২৮-এ এই দুই ফসলের AI model শেখানো হবে।</p></div>' +
      '<a class="btn block" href="#/farmer/new">' + ICON.camera.replace('<svg', '<svg width="22" height="22"') + 'কৃষকের হয়ে ছবি তুলুন</a>' +
      '<p class="small muted">যে কৃষকের স্মার্টফোন নেই, তার ফসলের ছবি তুলে listing দেন এজেন্ট। প্রতিটি অর্ডারে আমাদের কমিশনের ৩০% পান এজেন্ট। <span class="sample-tag">নমুনা ডেটা</span></p>';
    return phone({
      head: '<div class="phone-head"><div class="hello">এজেন্ট ড্যাশবোর্ড</div><div class="where">রফিক · মতলব উত্তর, চাঁদপুর</div></div>',
      body: body, tab: '#/agent', role: 'agent',
      noteTitle: 'Village agent view',
      note: 'Many farmers have no smartphone. A village agent lists crops for 30–50 farmers, weighs them at a collection point and pools small lots of the same grade into one truck for a big buyer, so a farmer with 100 kg can still sell to a Dhaka superstore. For crops without a model yet, the agent grades by hand, and every graded photo becomes training data, so each new crop gets its own AI model. Agents earn 30% of our commission on their farmers\' orders.'
    });
  }

  function gradedBy(l) {
    return l.by === 'agent'
      ? '<span class="pill sun">Agent-graded</span>'
      : '<span class="pill">AI-graded</span>';
  }

  function freshPill(l) {
    return '<span class="pill ' + (l.days <= 1 ? 'tomato' : (l.days <= 2 ? 'sun' : '')) + '">' + (l.days <= 1 ? 'Fresh for 1 more day' : 'Fresh for ' + l.days + ' days') + '</span>';
  }

  function lotCard(l) {
    var c = CROPS[l.crop];
    return '<article class="card lot"><div class="pic">' + cropPic(l.crop, l.grade) + '</div><div class="body">' +
      '<div class="row between"><span class="row" style="gap:8px"><span class="grade ' + l.grade + '">' + l.grade + '</span><strong>' + c.en + '</strong></span><span class="pill ' + (l.ready === 'Today' ? '' : 'sun') + '">Ready ' + l.ready.toLowerCase() + '</span></div>' +
      '<div class="price num">' + tk(priceOf(l)) + (l.rescue ? ' <s class="was">' + tk(l.price) + '</s>' : '') + ' <small>/kg</small></div>' +
      '<div class="row" style="gap:6px">' + freshPill(l) + (l.rescue ? '<span class="pill tomato">Rescue price</span>' : '') + '</div>' +
      '<div>' + fmt(l.kg) + ' kg · ' + l.place + ', Chandpur</div>' +
      '<div class="small muted">Pooled from ' + l.farmers + ' farmers</div>' +
      '<div class="row small muted" style="gap:8px">' + gradedBy(l) + (l.by === 'agent' ? 'by ' + l.agent + ' · ' + l.photos + ' photos' : l.confidence + '% confidence · ' + l.photos + ' photos') + '</div>' +
      (l.note ? '<div class="small"><span class="pill tomato">' + l.note + '</span></div>' : '') +
      '<a class="btn ghost" href="#/buyer/lot/' + l.id + '">View lot</a></div></article>';
  }

  function buyerMarket() {
    var lots = LISTINGS.filter(function (l) {
      return (state.cropFilter === 'all' || l.crop === state.cropFilter) && (state.grade === 'all' || l.grade === state.grade) && (state.place === 'all' || l.place === state.place);
    });
    var NEWEST = [1, 7, 10, 2, 9, 3, 8, 4, 5, 6];
    lots.sort(function (a, b) {
      if (state.sort === 'newest') return NEWEST.indexOf(a.id) - NEWEST.indexOf(b.id);
      if (state.sort === 'fresh') return a.days - b.days;
      if (state.sort === 'price-desc') return priceOf(b) - priceOf(a);
      if (state.sort === 'kg') return b.kg - a.kg;
      return priceOf(a) - priceOf(b);
    });
    var cropChips = ['all'].concat(PILOT_CROPS).map(function (k) {
      return '<button type="button" class="chip ' + (state.cropFilter === k ? 'on' : '') + '" data-cropf="' + k + '" aria-pressed="' + (state.cropFilter === k) + '">' + (k === 'all' ? 'All crops' : cropIcon(k) + CROPS[k].en) + '</button>';
    }).join('');
    var chips = ['all', 'A', 'B', 'C'].map(function (g) {
      return '<button type="button" class="chip ' + (state.grade === g ? 'on' : '') + '" data-grade="' + g + '" aria-pressed="' + (state.grade === g) + '">' + (g === 'all' ? 'All grades' : 'Grade ' + g) + '</button>';
    }).join('');
    var later = CROP_ORDER.filter(function (k) { return CROPS[k].sell > 2027; }).map(function (k) { return CROPS[k].en.toLowerCase(); });
    var places = ['all', 'Matlab Uttar', 'Hajiganj', 'Faridganj', 'Chandpur Sadar'].map(function (p) {
      return '<option value="' + p + '"' + (state.place === p ? ' selected' : '') + '>' + (p === 'all' ? 'All upazilas' : p) + '</option>';
    }).join('');
    var sorts = [['newest', 'Newest first'], ['fresh', 'Fewest days left'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['kg', 'Most kg']].map(function (s) {
      return '<option value="' + s[0] + '"' + (state.sort === s[0] ? ' selected' : '') + '>' + s[1] + '</option>';
    }).join('');
    var legend = ['A', 'B', 'C'].map(function (g) {
      return '<span class="grade ' + g + '">' + g + '</span><div><strong>' + GRADE[g].buyers + '</strong><div class="muted">' + GRADE[g].rule + '</div></div>';
    }).join('');
    return '<div class="wrap">' +
      '<div class="page-head"><div><p class="eyebrow">Buyer marketplace · sample lots</p><h1>Graded fresh produce, direct from Chandpur farms</h1>' +
      '<p class="muted">Tomato lots carry an AI quality report. Brinjal and chilli are graded by village agents until their models launch in 2028. Prices are per kg at the agent\'s collection point.</p></div>' +
      '<div class="row"><a class="btn" href="#/buyer/book">Book before harvest</a><a class="btn ghost" href="#/buyer/orders">My orders</a></div></div>' +
      '<div class="filters" role="group" aria-label="Filter by crop">' + cropChips + '</div>' +
      '<div class="filters" role="group" aria-label="Filter lots">' + chips +
      '<label class="sr-only" for="place">Upazila</label><select id="place">' + places + '</select>' +
      '<label class="sr-only" for="sort">Sort</label><select id="sort">' + sorts + '</select></div>' +
      '<div class="market"><div class="grid">' + (lots.length ? lots.map(lotCard).join('') : '<div class="card empty">No lots match these filters. Try another crop, grade or upazila.</div>') + '</div>' +
      '<aside class="card legend-card"><h3>What the grades mean</h3><div class="g">' + legend + '</div>' +
      '<p class="small muted mt-10">Every crop uses the same A, B and C grades, so buyers learn them once. Buyers can ask for a refund if a lot does not match its grade.</p>' +
      '<p class="small mt-10"><strong>Coming from 2028:</strong> ' + later.join(', ') + '.</p></aside></div></div>';
  }

  function buyerLot(id) {
    var l = LISTINGS.filter(function (x) { return x.id === id; })[0];
    if (!l) return notFound();
    var q = state.lotQty[id] || Math.min(l.kg, 300);
    var c = CROPS[l.crop], agent = l.by === 'agent', dl = DEFECTS[l.crop] || DEFECTS.tomato;
    function row(label, v) {
      return '<div class="report-row"><span>' + label + '</span><div class="bar"><span style="width:' + Math.min(100, v * 4) + '%"></span></div><span class="num">' + v + '%</span></div>';
    }
    var title = agent ? 'Agent quality check' : 'AI quality report';
    return '<div class="wrap">' +
      '<p><a href="#/buyer">← All lots</a></p>' +
      '<div class="page-head"><div><p class="eyebrow">Lot #' + l.id + ' · sample</p><h1>Grade ' + l.grade + ' ' + c.en.toLowerCase() + ' · ' + fmt(l.kg) + ' kg</h1>' +
      '<p class="muted">' + l.place + ', Chandpur · listed by agent ' + l.agent + ' for ' + l.farmers + ' farmers · ready ' + l.ready.toLowerCase() + '</p></div></div>' +
      '<div class="detail"><section class="card stack" aria-label="' + title + '">' +
      '<div class="lot"><div class="pic" style="height:180px;border-radius:12px">' + cropPic(l.crop, l.grade) + '</div></div>' +
      '<div class="row between"><h2 style="font-size:20px">' + title + '</h2><span class="row" style="gap:8px">' + gradedBy(l) + '<span class="sample-tag">sample output</span></span></div>' +
      '<div class="facts"><div class="fact"><div class="small muted">Grade</div><div class="v">' + l.grade + '</div></div>' +
      '<div class="fact"><div class="small muted">' + (l.crop === 'tomato' ? 'Ripeness' : 'Freshness') + '</div><div class="v">' + l.ripeness + '</div></div>' +
      (agent
        ? '<div class="fact"><div class="small muted">Checked by</div><div class="v">Agent ' + l.agent + '</div></div></div>'
        : '<div class="fact"><div class="small muted">AI confidence</div><div class="v">' + l.confidence + '%</div></div></div>') +
      '<div class="stack" style="gap:8px">' + row(dl[0], l.marks) + row(dl[1], l.cracks) + row(dl[2], l.soft) + '</div>' +
      '<p class="small muted">' + (agent
        ? l.photos + ' photos taken and graded by the agent with our checklist. The ' + c.en.toLowerCase() + ' AI model launches in ' + c.ai + ', trained on photos like these.'
        : l.photos + ' photos analysed.') +
      ' Grade ' + l.grade + ' means: ' + GRADE[l.grade].rule.toLowerCase() + '. Usual buyers: ' + GRADE[l.grade].buyers.toLowerCase() + '.</p>' +
      '<div class="fresh-box' + (l.days <= 1 ? ' low' : '') + '"><div class="row between"><strong>Freshness Clock</strong><span class="num"><b>' + l.days + '</b> day' + (l.days > 1 ? 's' : '') + ' left</span></div>' + freshBar(l.days) +
      '<p class="small">' + (agent ? 'Estimated from the harvest time and' : 'Predicted from the ripeness stage in the photos and') + ' the ' + FRESH.temp + '°C, ' + FRESH.hum + '% humidity forecast for the next 3 days. ' +
      (l.days >= 3 ? 'Safe for a Dhaka delivery, about 5 hours away.' : 'Best for buyers who can collect within hours.') + '</p></div>' +
      (SPRAY_REC[l.crop] ? '<div class="spray-ok">' + ICON.check + '<div><strong>Spray record</strong><p class="small">Last spray ' + SPRAY_REC[l.crop][0] + ' (' + SPRAY_REC[l.crop][1] + '). Harvested only after the waiting period on its label, as logged in the farmer\'s Crop Doctor.</p></div></div>' : '') +
      '</section>' +
      '<section class="card order-box stack" aria-label="Order">' +
      '<div><div class="price num" style="font-family:var(--display);font-size:30px;font-weight:700">' + tk(priceOf(l)) + (l.rescue ? ' <s class="was" style="font-size:18px">' + tk(l.price) + '</s>' : '') + ' <small class="muted" style="font-size:15px">/kg</small></div><div class="muted">' + fmt(l.kg) + ' kg available</div></div>' +
      (l.rescue ? '<div class="rescue"><strong>Rescue price</strong><p class="small">This lot has about 1 day left. Its price dropped from ' + tk(l.price) + ' to ' + tk(l.rescue) + ' and nearby processors were alerted, so it sells today instead of rotting. Farmers still get more than the ' + tk(5) + ' haat price.</p></div>' : '') +
      '<div class="field"><label for="lotqty">Quantity (kg)</label><input id="lotqty" type="number" min="50" step="50" max="' + l.kg + '" value="' + q + '" inputmode="numeric"></div>' +
      '<div><div class="line"><span>Subtotal</span><span id="sub"></span></div><div class="line"><span>Service fee (4%)</span><span id="fee"></span></div>' +
      '<div class="line total"><span>Total</span><span id="tot"></span></div></div>' +
      '<button id="place-order" class="btn" type="button">Place order</button>' +
      '<div id="confirm" class="confirm" hidden><strong>Order AB-0143 placed (sample)</strong><p class="small">Agent ' + l.agent + ' will confirm within 2 hours. Farmers are paid by bKash after weighing.</p><p class="small mt-10"><a href="#/buyer/orders">Track my orders →</a></p></div>' +
      '<p class="small muted">In the pilot, buyers arrange transport from the collection point. Farmers pay no fees.</p>' +
      '</section></div>' +
      poolTable(l) + '</div>';
  }

  function poolTable(l) {
    var rows = poolSplit(l).map(function (r) {
      return '<tr><td>' + r.name + '</td><td class="n">' + fmt(r.kg) + ' kg</td><td class="n">' + Math.round(r.kg / l.kg * 100) + '%</td><td class="n">' + tk(r.paid) + '</td></tr>';
    }).join('');
    return '<section class="card section"><div class="row between"><h2 style="font-size:20px">Smart pooling: ' + l.farmers + ' farmers in this lot</h2><span class="sample-tag">sample names</span></div>' +
      '<p class="muted mt-10">No single smallholder has ' + fmt(l.kg) + ' kg of Grade ' + l.grade + ' on the same day. Agent ' + l.agent + ' pooled lots of the same grade at one collection point. When the order is weighed, each farmer is paid by bKash for their own kilos at ' + tk(priceOf(l)) + '/kg. The 4% fee is paid by the buyer.</p>' +
      '<div class="table-wrap mt-10"><table><thead><tr><th>Farmer</th><th>Kilos</th><th>Share</th><th>Paid by bKash</th></tr></thead><tbody>' + rows +
      '<tr class="sum"><td>Total</td><td class="n">' + fmt(l.kg) + ' kg</td><td class="n">100%</td><td class="n">' + tk(l.kg * priceOf(l)) + '</td></tr></tbody></table></div></section>';
  }

  function bookingTotals() {
    var kg = state.bKg * state.bWeeks, sub = kg * state.bPrice, fee = Math.round(sub * 0.04);
    return { kg: kg, sub: sub, fee: fee, tot: sub + fee };
  }

  function buyerBook() {
    var t = bookingTotals();
    var gchips = ['A', 'B', 'C'].map(function (g) {
      return '<button type="button" class="chip ' + (state.bGrade === g ? 'on' : '') + '" data-bgrade="' + g + '" aria-pressed="' + (state.bGrade === g) + '">Grade ' + g + '</button>';
    }).join('');
    var weeks = [1, 2, 3, 4].map(function (w) { return '<option value="' + w + '"' + (state.bWeeks === w ? ' selected' : '') + '>' + w + ' week' + (w > 1 ? 's' : '') + ' from 5 Apr</option>'; }).join('');
    var mine = MY_BOOKINGS.map(function (b) {
      var pct = Math.round(b.matched / b.kg * 100);
      return '<tr><td>' + b.id + '</td><td><span class="grade ' + b.grade + '">' + b.grade + '</span> ' + CROPS[b.crop].en + '</td><td class="n">' + fmt(b.kg) + ' kg</td><td class="n">' + tk(b.price) + '</td>' +
        '<td><div class="meter sm"><span style="width:' + pct + '%"></span></div><span class="small muted">' + fmt(b.matched) + ' kg from ' + b.farmers + ' farmers</span></td>' +
        '<td><span class="status ' + (b.status === 'Filled' ? 'paid' : 'move') + '">' + b.status + '</span></td></tr>';
    }).join('');
    return '<div class="wrap">' +
      '<div class="page-head"><div><p class="eyebrow">Pre-harvest booking · sample</p><h1>Book supply before the glut</h1>' +
      '<p class="muted">Glut Radar shows how much each district will harvest in the coming weeks. Book volume per grade at a fixed price: farmers get a guaranteed buyer and price, and you get graded supply at a price you know in advance.</p></div>' +
      '<div class="row"><a class="btn ghost" href="#/buyer">Back to lots</a><a class="btn ghost" href="#/buyer/orders">My orders</a></div></div>' +
      '<div class="detail"><section class="card stack" aria-label="Glut Radar">' +
      '<div class="row between"><h2 style="font-size:20px">Glut Radar · Chandpur tomatoes</h2><span class="pill tomato">Glut: 3 weeks</span></div>' +
      '<div class="chart">' + radarChart(false) + '</div>' +
      '<div class="legend"><span><i style="background:#d1442e;height:10px"></i>Glut week</span><span><i style="background:#2d6a3d;height:10px"></i>Normal week</span><span><i class="dash"></i>What local markets can absorb</span><span>Bottom row: forecast farm-gate price</span></div>' +
      '<p class="small muted">Built from plantings registered by farmers and agents, plus price history from the Department of Agricultural Marketing. Sample data.</p></section>' +
      '<section class="card order-box stack" aria-label="New booking">' +
      '<h2 style="font-size:20px">New booking: tomatoes</h2>' +
      '<div class="field"><span class="flabel">Grade</span><div class="row" style="gap:8px">' + gchips + '</div></div>' +
      '<div class="field"><label for="bkg">Kilos per week</label><input id="bkg" type="number" min="100" step="100" inputmode="numeric" value="' + state.bKg + '"></div>' +
      '<div class="field"><label for="bprice">Booked price (Tk per kg)</label><input id="bprice" type="number" min="1" step="0.5" inputmode="decimal" value="' + state.bPrice + '"></div>' +
      '<div class="field"><label for="bweeks">For how long</label><select id="bweeks">' + weeks + '</select></div>' +
      '<div><div class="line"><span>Total volume</span><span id="bk-kg">' + fmt(t.kg) + ' kg</span></div><div class="line"><span>At booked price</span><span id="bk-sub">' + tk(t.sub) + '</span></div>' +
      '<div class="line"><span>Service fee (4%)</span><span id="bk-fee">' + tk(t.fee) + '</span></div><div class="line total"><span>Total if fully delivered</span><span id="bk-tot">' + tk(t.tot) + '</span></div></div>' +
      '<button id="post-booking" class="btn" type="button">Post booking</button>' +
      '<div id="bk-confirm" class="confirm" hidden><strong>Booking BK-032 posted (sample)</strong><p class="small">Farmers in Chandpur see it in their app right away. Agents pool accepted lots by grade, and you pay only for kilos delivered.</p></div>' +
      '<p class="small muted">You pay only for kilos delivered at the booked grade. Farmers are never paid less than the booked price, even in a glut.</p>' +
      '</section></div>' +
      '<section class="card section"><h2 style="font-size:20px;margin-bottom:10px">Your bookings</h2><div class="table-wrap"><table><thead><tr><th>Booking</th><th>Crop</th><th>Volume</th><th>Price</th><th>Matched so far</th><th>Status</th></tr></thead><tbody>' + mine + '</tbody></table></div></section>' +
      '</div>';
  }

  function buyerOrders() {
    var first = BUYER_ORDERS[0];
    var lot1 = LISTINGS.filter(function (x) { return x.id === first.lot; })[0];
    var tl = STEPS.map(function (s, i) {
      var cls = i < first.done ? 'done' : (i === first.done ? 'now' : '');
      var when = i < first.done ? ['5 Apr, 9:10', '5 Apr, 9:45', '5 Apr, 13:20'][i] || '' : (i === first.done ? 'In progress' : '');
      return '<li class="' + cls + '"><span class="dot">' + (i < first.done ? ICON.check : '') + '</span><span>' + s + '</span><span class="when">' + when + '</span></li>';
    }).join('');
    var rows = BUYER_ORDERS.map(function (o) {
      var l = LISTINGS.filter(function (x) { return x.id === o.lot; })[0];
      var total = o.kg * l.price * 1.04;
      var status = o.done >= STEPS.length ? '<span class="status paid">Complete</span>' : '<span class="status move">' + STEPS[o.done] + '</span>';
      return '<tr><td>' + o.id + '</td><td>' + o.date + '</td><td><span class="grade ' + l.grade + '">' + l.grade + '</span> ' + CROPS[l.crop].en + ', ' + l.place + '</td><td class="n">' + fmt(o.kg) + ' kg</td><td class="n">' + tk(l.price) + '</td><td class="n">' + tk(Math.round(total)) + '</td><td>' + status + '</td></tr>';
    }).join('');
    return '<div class="wrap">' +
      '<div class="page-head"><div><p class="eyebrow">Buyer · sample orders for a Dhaka wholesaler</p><h1>My orders</h1></div><a class="btn ghost" href="#/buyer">Back to lots</a></div>' +
      '<div class="detail"><section class="card"><div class="row between"><h2 style="font-size:20px">' + first.id + ' · Grade ' + lot1.grade + ' ' + CROPS[lot1.crop].en.toLowerCase() + ', ' + fmt(first.kg) + ' kg</h2><span class="status move">On the way</span></div>' +
      '<ol class="timeline mt-10">' + tl + '</ol></section>' +
      '<section class="card stack"><h2 style="font-size:20px">Why buyers come back</h2>' +
      '<p class="muted">Each lot is graded before it is sent, so a buyer who orders Grade A gets Grade A. If a lot does not match its grade, the buyer is refunded and the photos settle the dispute.</p>' +
      '<p class="muted">One supplier for several crops: this wholesaler buys tomatoes and brinjal from the same app, with the same grades and the same delivery tracking.</p>' +
      '<p class="muted">Buyers on the premium plan (৳2,000 a month) get first pick of Grade A lots and price alerts.</p></section></div>' +
      '<section class="card section"><div class="table-wrap"><table><thead><tr><th>Order</th><th>Date</th><th>Lot</th><th>Qty</th><th>Price</th><th>Total incl. 4% fee</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table></div></section>' +
      '</div>';
  }

  function impact() {
    var max = 80;
    function ladder(label, lo, hi, col, note) {
      var left = lo / max * 100, width = Math.max(1.5, (hi - lo) / max * 100);
      return '<div class="ladder-row"><span>' + label + '<br><span class="small muted">' + note + '</span></span>' +
        '<div class="ladder-track"><span style="left:' + left + '%;width:' + width + '%;background:' + col + '"></span></div>' +
        '<span class="v">' + (lo === hi ? tk(lo) : '৳' + lo + '–' + hi) + ' /kg</span></div>';
    }
    return '<div class="wrap">' +
      '<div class="page-head"><div><p class="eyebrow">Impact · pilot targets, Chandpur, Feb–Apr 2027</p><h1>Doubling smallholder income</h1>' +
      '<p class="muted">These are the goals we will measure in the pilot season, not results yet.</p></div>' +
      '<div class="row"><span class="sdg-badge">SDG 2.3</span><span class="pill">2.c</span><span class="pill">12.3</span></div></div>' +
      '<div class="kpis">' +
      '<div class="card kpi"><p class="eyebrow">Price farmers get</p><div class="v">৳5 <span class="arrow">→</span> ৳15</div><p class="small muted">per kg. Baseline: Chandpur glut price, Apr 2025</p><span class="pill sdg">2.3.2</span></div>' +
      '<div class="card kpi"><p class="eyebrow">Extra farmer income</p><div class="v">৳15 lakh</div><p class="small muted">300 orders × ৳5,000 more per order</p><span class="pill sdg">2.3.2</span></div>' +
      '<div class="card kpi"><p class="eyebrow">Farmers selling</p><div class="v">300</div><p class="small muted">20% women, recorded at sign-up</p><span class="pill sdg">2.3</span></div>' +
      '<div class="card kpi"><p class="eyebrow">Tomatoes sold</p><div class="v">150 t</div><p class="small muted">weighed at agent collection points</p><span class="pill sdg">12.3</span></div>' +
      '<div class="card kpi"><p class="eyebrow">Lost on the farm</p><div class="v">12.45% <span class="arrow">→</span> 10%</div><p class="small muted">baseline from a Bangladesh field study</p><span class="pill sdg">12.3.1</span></div>' +
      '<div class="card kpi"><p class="eyebrow">Booked before harvest</p><div class="v">40%</div><p class="small muted">of pilot volume sold through pre-harvest bookings, with every farmer warned 2+ weeks before a glut</p><span class="pill sdg">2.c</span></div>' +
      '</div>' +
      '<section class="card section"><h2 style="font-size:20px;margin-bottom:14px">Where the money goes today</h2><div class="ladder">' +
      ladder('Chandpur farm price', 3, 5, 'var(--tomato)', 'Apr 2025 glut') +
      ladder('AgroBridge farmer price', 15, 15, 'var(--leaf)', 'pilot target') +
      ladder('Chandpur city markets', 15, 20, 'var(--sun)', 'Apr 2025') +
      ladder('Dhaka kitchen markets', 40, 80, 'var(--muted)', 'Jan 2026') +
      '</div><p class="sources mt-10">Sources: <a href="' + SRC.unb + '" target="_blank" rel="noopener">UNB, 2 Apr 2025</a> · <a href="' + SRC.fe + '" target="_blank" rel="noopener">Financial Express, 11 Apr 2025</a> · <a href="' + SRC.bdnews + '" target="_blank" rel="noopener">bdnews24, 24 Jan 2026</a> · <a href="' + SRC.study + '" target="_blank" rel="noopener">Khatun &amp; Rahman, BJAR 2020</a></p></section>' +
      '<section class="section"><h2>Beyond the pilot: more farmers, more crops</h2><div class="roadmap">' +
      '<div class="card"><p class="eyebrow">2027 · Pilot</p><div class="yr">300 farmers</div><p class="muted">Chandpur. Tomatoes with AI grading; brinjal and green chilli graded by agents.</p><div class="chips mt-10">' + ['tomato', 'brinjal', 'chilli'].map(function (k) { return '<span class="pill">' + CROPS[k].en + '</span>'; }).join('') + '</div></div>' +
      '<div class="card"><p class="eyebrow">2028 · Three districts</p><div class="yr">3,000 farmers</div><p class="muted">Add Rajshahi and Sunamganj. AI models for brinjal, chilli and cauliflower; cabbage, pointed gourd and mango graded by agents.</p><div class="chips mt-10">' + ['cauliflower', 'cabbage', 'potol', 'mango'].map(function (k) { return '<span class="pill sun">' + CROPS[k].en + '</span>'; }).join('') + '</div></div>' +
      '<div class="card"><p class="eyebrow">2029 on · Nationwide</p><div class="yr">8+ crops</div><p class="muted">AI grading for every crop on the list, litchi added, and something to sell in every month of the year.</p><div class="chips mt-10"><span class="pill">All year</span></div></div>' +
      '</div><p class="sources mt-10">Why it matters: Bangladesh grows 17.09 million t of vegetables a year (BBS FY2024-25, <a href="' + SRC.veg + '" target="_blank" rel="noopener">FreshPlaza</a>), and 23.6–43.5% of fruit and vegetables are lost after harvest (BAU study, <a href="' + SRC.loss + '" target="_blank" rel="noopener">Financial Express, 2011</a>).</p></section>' +

      '<section class="section"><div class="sdg-list">' +
      '<div class="card"><span class="sdg-badge">2.3</span><h3 class="mt-10">Smallholder income</h3><p class="muted">Price per kg farmers get against the local market price that day, and extra income per farmer, split by women and men.</p></div>' +
      '<div class="card"><span class="sdg-badge">2.c</span><h3 class="mt-10">Market information</h3><p class="muted">Farmers warned before each glut, and how close the Glut Radar and price forecasts came to the real harvest and price.</p></div>' +
      '<div class="card"><span class="sdg-badge">12.3</span><h3 class="mt-10">Less food lost</h3><p class="muted">Kilos of each crop sold instead of wasted, lots saved by Freshness Clock rescue prices, and farm losses measured by agents at the start and end of each season.</p></div>' +
      '</div></section></div>';
  }

  function notFound() {
    return '<div class="wrap"><div class="card empty"><h1>Page not found</h1><p class="mt-10"><a href="#/">Go to the start page</a></p></div></div>';
  }

  // ---------- behaviour ----------
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.hidden = true; }, 2200);
  }

  function analyze() {
    var qtyEl = $('#qty');
    var v = parseInt(qtyEl && qtyEl.value, 10);
    state.qty = isFinite(v) && v >= 50 ? v : 500;
    var overlay = document.createElement('div');
    overlay.className = 'analyzing';
    overlay.setAttribute('role', 'alertdialog');
    overlay.setAttribute('aria-label', 'Analysing photo');
    overlay.innerHTML = '<div class="box"><div class="spinner"></div><strong>AI ছবি বিশ্লেষণ করছে…</strong><p class="small muted">রং, দাগ, ফাটল আর পাকার মাত্রা দেখা হচ্ছে</p></div>';
    document.body.appendChild(overlay);
    setTimeout(function () {
      overlay.remove();
      location.hash = '#/farmer/result';
    }, 1600);
  }

  function updateTotals(price) {
    var el = $('#lotqty');
    if (!el) return;
    var q = Math.max(0, parseInt(el.value, 10) || 0);
    var sub = q * price, fee = sub * 0.04;
    $('#sub').textContent = tk(sub);
    $('#fee').textContent = tk(Math.round(fee));
    $('#tot').textContent = tk(Math.round(sub + fee));
  }

  function bind(parts) {
    var a = parts[0], b = parts[1];
    if (a === 'farmer' && b === 'new') {
      $('#photo').addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0];
        if (!f) return;
        if (state.photo) URL.revokeObjectURL(state.photo);
        state.photo = URL.createObjectURL(f);
        render(false);
      });
      $('#qty').addEventListener('input', function (e) {
        var v = parseInt(e.target.value, 10);
        if (isFinite(v) && v >= 50) state.qty = v;
      });
      $all('[data-when]').forEach(function (btn) {
        btn.addEventListener('click', function () { state.when = btn.getAttribute('data-when'); render(false); });
      });
      $all('[data-crop]').forEach(function (btn) {
        btn.addEventListener('click', function () { state.crop = btn.getAttribute('data-crop'); render(false); });
      });
      if ($('#analyze')) $('#analyze').addEventListener('click', analyze);
      if ($('#call-agent')) {
        $('#call-agent').addEventListener('click', function (e) {
          e.currentTarget.disabled = true;
          e.currentTarget.textContent = 'এজেন্টকে জানানো হয়েছে';
          toast('এজেন্ট রফিক আজ বিকেল ৪টায় আসবেন (নমুনা)');
        });
      }
    }
    if (a === 'farmer' && b === 'plan') {
      $all('[data-book]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.booked[btn.getAttribute('data-book')] = true;
          render(false);
          toast('বুকিং নিশ্চিত হয়েছে (নমুনা)');
        });
      });
    }
    if (a === 'farmer' && b === 'care') {
      $all('[data-dx]').forEach(function (btn) {
        btn.addEventListener('click', function () { state.dx = btn.getAttribute('data-dx'); render(false); });
      });
      $('#dxphoto').addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0];
        if (!f) return;
        if (state.dxPhoto) URL.revokeObjectURL(state.dxPhoto);
        state.dxPhoto = URL.createObjectURL(f);
        var overlay = document.createElement('div');
        overlay.className = 'analyzing';
        overlay.setAttribute('role', 'alertdialog');
        overlay.setAttribute('aria-label', 'Checking the photo');
        overlay.innerHTML = '<div class="box"><div class="spinner"></div><strong>AI ছবি দেখছে…</strong><p class="small muted">পাতা, ডগা আর দাগ মিলিয়ে রোগ খোঁজা হচ্ছে</p></div>';
        document.body.appendChild(overlay);
        setTimeout(function () {
          overlay.remove();
          render(false);
          var card = $('#dx');
          if (card) card.scrollIntoView({ block: 'start' });
        }, 1400);
      });
      $('#ask-officer').addEventListener('click', function (e) {
        e.currentTarget.disabled = true;
        e.currentTarget.textContent = 'প্রশ্ন পাঠানো হয়েছে';
        toast('উপসহকারী কৃষি কর্মকর্তা আজই উত্তর দেবেন (নমুনা)');
      });
      $('#add-spray').addEventListener('click', function () { toast('প্যাকেটের ছবি তুললে উপাদান আর অপেক্ষার দিন নিজেই লেখা হবে (নমুনা)'); });
    }
    if (a === 'buyer' && b === 'book') {
      var paint = function () {
        var t = bookingTotals();
        $('#bk-kg').textContent = fmt(t.kg) + ' kg';
        $('#bk-sub').textContent = tk(t.sub);
        $('#bk-fee').textContent = tk(t.fee);
        $('#bk-tot').textContent = tk(t.tot);
      };
      $all('[data-bgrade]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.bGrade = btn.getAttribute('data-bgrade');
          state.bPrice = FLOOR[state.bGrade];
          render(false);
        });
      });
      $('#bkg').addEventListener('input', function (e) { state.bKg = Math.max(0, parseInt(e.target.value, 10) || 0); paint(); });
      $('#bprice').addEventListener('input', function (e) { state.bPrice = Math.max(0, parseFloat(e.target.value) || 0); paint(); });
      $('#bweeks').addEventListener('change', function (e) { state.bWeeks = parseInt(e.target.value, 10) || 1; paint(); });
      $('#post-booking').addEventListener('click', function (e) {
        e.currentTarget.disabled = true;
        e.currentTarget.textContent = 'Booking posted';
        $('#bk-confirm').hidden = false;
        toast('Booking posted (sample)');
      });
    }
    if (a === 'farmer' && b === 'result') {
      $('#publish').addEventListener('click', function () {
        toast('Listing প্রকাশ হয়েছে (নমুনা)');
        setTimeout(function () { location.hash = '#/farmer/orders'; }, 900);
      });
    }
    if (a === 'buyer' && !b) {
      $all('[data-grade]').forEach(function (btn) {
        btn.addEventListener('click', function () { state.grade = btn.getAttribute('data-grade'); render(false); });
      });
      $all('[data-cropf]').forEach(function (btn) {
        btn.addEventListener('click', function () { state.cropFilter = btn.getAttribute('data-cropf'); render(false); });
      });
      $('#place').addEventListener('change', function (e) { state.place = e.target.value; render(false); });
      $('#sort').addEventListener('change', function (e) { state.sort = e.target.value; render(false); });
    }
    if (a === 'buyer' && b === 'lot') {
      var id = Number(parts[2]);
      var l = LISTINGS.filter(function (x) { return x.id === id; })[0];
      if (!l) return;
      updateTotals(priceOf(l));
      $('#lotqty').addEventListener('input', function (e) {
        state.lotQty[id] = parseInt(e.target.value, 10) || 0;
        updateTotals(priceOf(l));
      });
      $('#place-order').addEventListener('click', function (e) {
        e.currentTarget.disabled = true;
        e.currentTarget.textContent = 'Order placed';
        $('#confirm').hidden = false;
        toast('Order placed (sample)');
      });
    }
  }

  function parts() { return location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); }

  function render(scrollTop) {
    var p = parts(), a = p[0], b = p[1], html;
    if (!a) html = home();
    else if (a === 'farmer' && !b) html = farmerHome();
    else if (a === 'farmer' && b === 'plan') html = farmerPlan();
    else if (a === 'farmer' && b === 'care') html = farmerCare();
    else if (a === 'farmer' && b === 'new') html = farmerNew();
    else if (a === 'farmer' && b === 'result') html = farmerResult();
    else if (a === 'farmer' && b === 'orders') html = farmerOrders();
    else if (a === 'agent' && !b) html = agentHome();
    else if (a === 'buyer' && !b) html = buyerMarket();
    else if (a === 'buyer' && b === 'lot') html = buyerLot(Number(p[2]));
    else if (a === 'buyer' && b === 'orders') html = buyerOrders();
    else if (a === 'buyer' && b === 'book') html = buyerBook();
    else if (a === 'impact' && !b) html = impact();
    else html = notFound();
    app.innerHTML = html;
    var navKey = a === 'farmer' ? 'farmer' : a;
    $all('[data-nav]').forEach(function (el) { el.classList.toggle('active', el.getAttribute('data-nav') === navKey); });
    document.title = a ? 'AgroBridge · ' + ({ farmer: 'Farmer', agent: 'Agent', buyer: 'Buyer', impact: 'Impact' }[a] || 'Prototype') : 'AgroBridge';
    bind(p);
    if (scrollTop !== false) { window.scrollTo(0, 0); app.focus({ preventScroll: true }); }
  }

  window.addEventListener('hashchange', function () { render(true); });
  render(true);
})();
