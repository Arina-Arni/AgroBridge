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
    study: 'https://www.banglajol.info/index.php/BJAR/article/view/59837'
  };

  // ---------- sample data ----------
  var GRADE = {
    A: { buyers: 'Superstores and exporters', bnBuyers: 'সুপারশপ ও রপ্তানিকারক', rule: 'Even red colour, firm, under 5% marks or cracks' },
    B: { buyers: 'Wholesalers and restaurants', bnBuyers: 'পাইকার ও রেস্টুরেন্ট', rule: 'Small marks or uneven colour, still firm' },
    C: { buyers: 'Sauce and paste processors', bnBuyers: 'সস ও পেস্ট কারখানা', rule: 'Soft, cracked or overripe. Fine for processing' }
  };

  var LISTINGS = [
    { id: 1, grade: 'A', kg: 300, place: 'Matlab Uttar', price: 18, agent: 'Rafiq', farmers: 4, ready: 'Today', ripeness: 'Light red', marks: 2, cracks: 1, soft: 1, confidence: 93, photos: 12 },
    { id: 2, grade: 'B', kg: 450, place: 'Hajiganj', price: 14, agent: 'Shirin', farmers: 6, ready: 'Today', ripeness: 'Red', marks: 6, cracks: 2, soft: 3, confidence: 90, photos: 15 },
    { id: 3, grade: 'C', kg: 800, place: 'Faridganj', price: 8, agent: 'Kamal', farmers: 9, ready: 'Tomorrow', ripeness: 'Overripe', marks: 9, cracks: 8, soft: 12, confidence: 88, photos: 20, note: 'Best for paste and ketchup' },
    { id: 4, grade: 'A', kg: 200, place: 'Chandpur Sadar', price: 17.5, agent: 'Nasrin', farmers: 3, ready: 'Today', ripeness: 'Pink', marks: 3, cracks: 0, soft: 1, confidence: 92, photos: 9 },
    { id: 5, grade: 'B', kg: 600, place: 'Matlab Uttar', price: 13.5, agent: 'Rafiq', farmers: 7, ready: 'Tomorrow', ripeness: 'Light red', marks: 7, cracks: 3, soft: 2, confidence: 89, photos: 16 },
    { id: 6, grade: 'A', kg: 350, place: 'Hajiganj', price: 18.5, agent: 'Shirin', farmers: 5, ready: 'Today', ripeness: 'Light red', marks: 2, cracks: 1, soft: 0, confidence: 94, photos: 11 }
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
    { farmer: 'আব্দুল করিম', kg: 500, time: 'সকাল ৯টা' },
    { farmer: 'রহিমা বেগম', kg: 320, time: 'সকাল ১০টা' },
    { farmer: 'জসিম উদ্দিন', kg: 430, time: 'দুপুর ১২টা' }
  ];

  var STEPS = ['Order placed', 'Agent confirmed', 'Weighed at collection point', 'On the truck', 'Delivered', 'Farmers paid by bKash'];
  var BUYER_ORDERS = [
    { id: 'AB-0142', lot: 1, kg: 300, date: '12 Mar 2027', done: 3 },
    { id: 'AB-0137', lot: 2, kg: 450, date: '10 Mar 2027', done: 6 },
    { id: 'AB-0129', lot: 3, kg: 800, date: '8 Mar 2027', done: 6 }
  ];

  var state = { photo: null, qty: 500, when: 'today', grade: 'all', place: 'all', sort: 'price-asc', lotQty: {} };

  // ---------- icons and pictures ----------
  var STROKE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var ICON = {
    home: '<svg viewBox="0 0 24 24" ' + STROKE + '><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
    camera: '<svg viewBox="0 0 24 24" ' + STROKE + '><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    list: '<svg viewBox="0 0 24 24" ' + STROKE + '><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',
    fog: '<svg viewBox="0 0 24 24" ' + STROKE + '><path d="M6 5h12M3 9h18M5 13h14M2 17h20M7 21h10"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="18" height="18" ' + STROKE + '><path d="M15 18l-6-6 6-6"/></svg>'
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

  // ---------- shells ----------
  function phone(o) {
    var tabs = o.role === 'agent'
      ? [['#/agent', 'ড্যাশবোর্ড', 'home'], ['#/farmer/new', 'ছবি তুলুন', 'camera'], ['#/farmer/orders', 'অর্ডার', 'list']]
      : [['#/farmer', 'হোম', 'home'], ['#/farmer/new', 'বিক্রি', 'camera'], ['#/farmer/orders', 'অর্ডার', 'list']];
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
      '<p class="eyebrow">Agriculture · Chandpur tomato farmers · SDG 2.3</p>' +
      '<h1>Snap a photo. Get a grade and a <em>fair price</em>. Sell direct.</h1>' +
      '<p class="bn-line">ছবি তুলুন। মান আর ন্যায্য দাম জানুন। সরাসরি বেচুন।</p>' +
      '<p class="lede">AgroBridge grades tomatoes from a phone photo, forecasts a fair price, and sends each grade to the buyer who wants it: superstores and exporters, wholesalers and restaurants, or sauce processors.</p>' +
      '<div class="hero-cta"><a class="btn" href="#/farmer">Try the farmer app</a><a class="btn ghost" href="#/buyer">Open the buyer marketplace</a></div>' +
      '</div>' +
      '<aside class="gap-card" aria-label="The price gap">' +
      '<p class="eyebrow">The price gap</p>' +
      '<div class="gap-row"><span>Chandpur farmers got, Apr 2025</span><span class="val low">৳3–5<small class="muted"> /kg</small></span></div>' +
      '<div class="gap-row"><span>Same district\'s city markets, Apr 2025</span><span class="val high">৳15–20<small class="muted"> /kg</small></span></div>' +
      '<div class="gap-row"><span>Dhaka kitchen markets, Jan 2026</span><span class="val">৳40–80<small class="muted"> /kg</small></span></div>' +
      '<p class="small muted mt-10">Sources: <a href="' + SRC.unb + '" target="_blank" rel="noopener">UNB, 2 Apr 2025</a> · <a href="' + SRC.bdnews + '" target="_blank" rel="noopener">bdnews24, 24 Jan 2026</a></p>' +
      '</aside></section>' +

      '<section class="section"><h2>Three people, one bridge</h2><div class="roles">' +
      '<a class="card role" href="#/farmer"><span class="pill">কৃষক · Farmer</span><h3>Photo, grade and fair price</h3><p class="muted">A Bangla app with one big button to sell. Farmers pay no fees.</p><span class="go">Open the farmer app →</span></a>' +
      '<a class="card role" href="#/agent"><span class="pill sun">এজেন্ট · Agent</span><h3>A village agent for farmers without smartphones</h3><p class="muted">Each agent lists crops for 30–50 farmers and earns 30% of our commission.</p><span class="go">Open the agent view →</span></a>' +
      '<a class="card role" href="#/buyer"><span class="pill tomato">Buyer</span><h3>Graded lots, direct from farms</h3><p class="muted">Every lot comes with an AI quality report, so buyers can trust what they cannot see.</p><span class="go">Open the marketplace →</span></a>' +
      '</div></section>' +

      '<section class="section"><h2>How it works</h2><div class="steps">' +
      '<div class="card step"><h3>Photo</h3><p class="muted">The farmer or agent photographs the harvest.</p></div>' +
      '<div class="card step"><h3>Grade</h3><p class="muted">AI splits the lot into A, B and C and spots marks, cracks and softness.</p></div>' +
      '<div class="card step"><h3>Fair price</h3><p class="muted">A 7-day price forecast for each grade, next to the local market price.</p></div>' +
      '<div class="card step"><h3>Sell direct</h3><p class="muted">Each grade goes to the buyer who wants it. Farmers are paid by bKash.</p></div>' +
      '</div></section></div>';
  }

  function farmerHome() {
    var recent = FARMER_ORDERS.slice(0, 2).map(function (o) {
      return '<div class="mini-item"><div><div class="t">' + o.buyer + '</div><div class="small muted">' + bnNum(o.kg) + ' কেজি · ' + tkBn(o.price) + '/কেজি</div></div><span class="status ' + o.cls + '">' + o.status + '</span></div>';
    }).join('');
    var body =
      '<div class="alert">' + ICON.fog + '<div><strong>ঘন কুয়াশা, আর্দ্রতা ৯০%</strong>আগামী ৩ দিন টমেটোতে নাবি ধসা রোগের ঝুঁকি বেশি। পাকা টমেটো ২ দিনের মধ্যে তুলে বিক্রি করুন।<span class="en">Weather alert: fog and high humidity raise late blight risk</span></div></div>' +
      '<div class="price-card"><div class="row between"><strong>আজকের টমেটোর দাম</strong><span class="pill">প্রায় ৩ গুণ বেশি</span></div><span class="en">Today\'s tomato price</span>' +
      '<div class="price-compare"><div class="local"><div class="small">স্থানীয় হাট</div><div class="big">৳৫</div><div class="small">প্রতি কেজি</div></div>' +
      '<div class="ours"><div class="small">AgroBridge ক্রেতা</div><div class="big">৳১৪–১৮</div><div class="small">প্রতি কেজি, গ্রেড অনুযায়ী</div></div></div></div>' +
      '<a class="btn tomato block" href="#/farmer/new">' + ICON.camera.replace('<svg', '<svg width="22" height="22"') + 'নতুন ফসল বিক্রি করুন</a>' +
      '<div class="row between"><strong>সাম্প্রতিক অর্ডার</strong><a class="small" href="#/farmer/orders">সব দেখুন</a></div>' +
      '<div class="mini-list">' + recent + '</div>' +
      '<p class="small muted"><span class="sample-tag">নমুনা ডেটা</span></p>';
    return phone({
      head: '<div class="phone-head"><div class="hello">শুভ সকাল, আব্দুল করিম</div><div class="where">মতলব উত্তর, চাঁদপুর · টমেটো চাষী</div></div>',
      body: body, tab: '#/farmer',
      noteTitle: 'Farmer home',
      note: 'A weather-risk alert, today\'s local market price next to what AgroBridge buyers pay, and one big button to sell. Built for farmers who read Bangla on a basic smartphone.'
    });
  }

  function farmerNew() {
    var photo = state.photo
      ? '<img src="' + state.photo + '" alt="Your tomato photo"><span class="small">ছবি বদলাতে আবার চাপুন</span>'
      : ICON.camera + '<strong>টমেটোর ছবি তুলুন</strong><span class="small muted">৩–৫টা ছবি তুললে ফলাফল আরও নির্ভুল হয়</span><span class="en">Take 3–5 photos of the harvest</span>';
    var body =
      '<label class="dropzone" for="photo">' + photo + '</label>' +
      '<input id="photo" type="file" accept="image/*" capture="environment" hidden>' +
      '<div class="field"><label for="crop">ফসল</label><select id="crop"><option>টমেটো</option><option disabled>আলু (শীঘ্রই আসছে)</option><option disabled>ফুলকপি (শীঘ্রই আসছে)</option></select></div>' +
      '<div class="field"><label for="qty">পরিমাণ (কেজি)</label><input id="qty" type="number" min="50" step="50" inputmode="numeric" value="' + state.qty + '"></div>' +
      '<div class="field"><span style="font-weight:600">কবে তুলবেন?</span><div class="seg">' +
      '<button type="button" data-when="today" class="' + (state.when === 'today' ? 'on' : '') + '">আজ</button>' +
      '<button type="button" data-when="tomorrow" class="' + (state.when === 'tomorrow' ? 'on' : '') + '">কাল</button></div></div>' +
      '<button id="analyze" class="btn block" type="button">AI দিয়ে মান যাচাই করুন</button>' +
      '<p class="small muted">এই prototype-এ ছবি আপনার ফোনেই থাকে, কোথাও পাঠানো হয় না। ফলাফল নমুনা।</p>';
    return phone({
      head: head('নতুন ফসল বিক্রি', 'New listing', '#/farmer'),
      body: body, tab: '#/farmer/new',
      noteTitle: 'Step 1: photograph the harvest',
      note: 'The farmer or agent takes a few photos and enters the amount. In the real app the photos go to our grading model. In this prototype your photo stays on your device and the result on the next screen is sample data.'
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
      '<p class="mt-10">পাকার মাত্রা: <strong>হালকা লাল</strong>, ৩–৪ দিনের মধ্যে বিক্রি করুন</p>' +
      '<div class="chips mt-10"><span class="pill tomato">দাগ ' + bn(RESULT.marks) + '%</span><span class="pill tomato">ফাটল ' + bn(RESULT.cracks) + '%</span><span class="pill tomato">নরম ' + bn(RESULT.soft) + '%</span></div></div>' +
      '<div class="price-card chart"><strong>আগামী ৭ দিনের দামের পূর্বাভাস</strong><span class="en">7-day price forecast, taka per kg</span>' + forecastChart() +
      '<div class="legend"><span><i style="background:#d1442e"></i>স্থানীয় হাট</span><span><i style="background:#2d6a3d"></i>AgroBridge ক্রেতা</span></div>' +
      '<p class="small mt-10">স্থানীয় দাম কমছে। আজই বিক্রি করা ভালো।</p></div>' +
      '<button id="publish" class="btn block" type="button">Listing প্রকাশ করুন</button>';
    return phone({
      head: head('AI-এর ফলাফল', 'AI grading result', '#/farmer/new'),
      body: body, tab: '#/farmer/new',
      noteTitle: 'Steps 2 and 3: grade and fair price',
      note: 'The model splits the lot into grades A, B and C, flags marks, cracks and softness, and shows a 7-day price forecast. Each grade is routed to a different type of buyer, so even soft Grade C tomatoes find a processor instead of being fed to cattle.'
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
    var list = PICKUPS.map(function (p) {
      return '<div class="mini-item"><div><div class="t">' + p.farmer + '</div><div class="small muted">' + p.time + '</div></div><strong class="num">' + bnNum(p.kg) + ' কেজি</strong></div>';
    }).join('');
    var body =
      '<div class="stats"><div class="stat"><div class="v">৩৮</div><div class="small">কৃষক</div></div>' +
      '<div class="stat"><div class="v">১,২৫০</div><div class="small">আজকের কেজি</div></div>' +
      '<div class="stat"><div class="v">৳৬,৩০০</div><div class="small">এই মাসের আয়</div></div></div>' +
      '<div class="row between"><strong>আজকের সংগ্রহ</strong><span class="en">Today\'s pickups</span></div>' +
      '<div class="mini-list">' + list + '</div>' +
      '<a class="btn block" href="#/farmer/new">' + ICON.camera.replace('<svg', '<svg width="22" height="22"') + 'কৃষকের হয়ে ছবি তুলুন</a>' +
      '<p class="small muted">যে কৃষকের স্মার্টফোন নেই, তার ফসলের ছবি তুলে listing দেন এজেন্ট। প্রতিটি অর্ডারে আমাদের কমিশনের ৩০% পান এজেন্ট। <span class="sample-tag">নমুনা ডেটা</span></p>';
    return phone({
      head: '<div class="phone-head"><div class="hello">এজেন্ট ড্যাশবোর্ড</div><div class="where">রফিক · মতলব উত্তর, চাঁদপুর</div></div>',
      body: body, tab: '#/agent', role: 'agent',
      noteTitle: 'Village agent view',
      note: 'Many farmers have no smartphone. A village agent lists crops for 30–50 farmers, weighs them at a collection point and passes on bKash payments. Agents earn 30% of our commission on their farmers\' orders.'
    });
  }

  function lotCard(l) {
    return '<article class="card lot"><div class="pic">' + tomatoesSVG(l.grade) + '</div><div class="body">' +
      '<div class="row between"><span class="row" style="gap:8px"><span class="grade ' + l.grade + '">' + l.grade + '</span><strong>Grade ' + l.grade + '</strong></span><span class="pill ' + (l.ready === 'Today' ? '' : 'sun') + '">Ready ' + l.ready.toLowerCase() + '</span></div>' +
      '<div class="price num">' + tk(l.price) + ' <small>/kg</small></div>' +
      '<div>' + fmt(l.kg) + ' kg · ' + l.place + ', Chandpur</div>' +
      '<div class="small muted">AI confidence ' + l.confidence + '% · ' + l.photos + ' photos</div>' +
      (l.note ? '<div class="small"><span class="pill tomato">' + l.note + '</span></div>' : '') +
      '<a class="btn ghost" href="#/buyer/lot/' + l.id + '">View lot</a></div></article>';
  }

  function buyerMarket() {
    var lots = LISTINGS.filter(function (l) {
      return (state.grade === 'all' || l.grade === state.grade) && (state.place === 'all' || l.place === state.place);
    });
    lots.sort(function (a, b) {
      if (state.sort === 'price-desc') return b.price - a.price;
      if (state.sort === 'kg') return b.kg - a.kg;
      return a.price - b.price;
    });
    var chips = ['all', 'A', 'B', 'C'].map(function (g) {
      return '<button type="button" class="chip ' + (state.grade === g ? 'on' : '') + '" data-grade="' + g + '">' + (g === 'all' ? 'All grades' : 'Grade ' + g) + '</button>';
    }).join('');
    var places = ['all', 'Matlab Uttar', 'Hajiganj', 'Faridganj', 'Chandpur Sadar'].map(function (p) {
      return '<option value="' + p + '"' + (state.place === p ? ' selected' : '') + '>' + (p === 'all' ? 'All upazilas' : p) + '</option>';
    }).join('');
    var sorts = [['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['kg', 'Most kg']].map(function (s) {
      return '<option value="' + s[0] + '"' + (state.sort === s[0] ? ' selected' : '') + '>' + s[1] + '</option>';
    }).join('');
    var legend = ['A', 'B', 'C'].map(function (g) {
      return '<span class="grade ' + g + '">' + g + '</span><div><strong>' + GRADE[g].buyers + '</strong><div class="muted">' + GRADE[g].rule + '</div></div>';
    }).join('');
    return '<div class="wrap">' +
      '<div class="page-head"><div><p class="eyebrow">Buyer marketplace · sample lots</p><h1>Graded tomatoes, direct from Chandpur farms</h1>' +
      '<p class="muted">Every lot has an AI quality report. Prices are per kg at the agent\'s collection point.</p></div>' +
      '<a class="btn ghost" href="#/buyer/orders">My orders</a></div>' +
      '<div class="filters" role="group" aria-label="Filter lots">' + chips +
      '<label class="sr-only" for="place">Upazila</label><select id="place">' + places + '</select>' +
      '<label class="sr-only" for="sort">Sort</label><select id="sort">' + sorts + '</select></div>' +
      '<div class="market"><div class="grid">' + (lots.length ? lots.map(lotCard).join('') : '<div class="card empty">No lots match these filters. Try another grade or upazila.</div>') + '</div>' +
      '<aside class="card legend-card"><h3>What the grades mean</h3><div class="g">' + legend + '</div>' +
      '<p class="small muted mt-10">Grades come from photos of each lot. Buyers can ask for a refund if a lot does not match its grade.</p></aside></div></div>';
  }

  function buyerLot(id) {
    var l = LISTINGS.filter(function (x) { return x.id === id; })[0];
    if (!l) return notFound();
    var q = state.lotQty[id] || Math.min(l.kg, 300);
    function row(label, v) {
      return '<div class="report-row"><span>' + label + '</span><div class="bar"><span style="width:' + Math.min(100, v * 4) + '%"></span></div><span class="num">' + v + '%</span></div>';
    }
    return '<div class="wrap">' +
      '<p><a href="#/buyer">← All lots</a></p>' +
      '<div class="page-head"><div><p class="eyebrow">Lot #' + l.id + ' · sample</p><h1>Grade ' + l.grade + ' tomatoes · ' + fmt(l.kg) + ' kg</h1>' +
      '<p class="muted">' + l.place + ', Chandpur · listed by agent ' + l.agent + ' for ' + l.farmers + ' farmers · ready ' + l.ready.toLowerCase() + '</p></div></div>' +
      '<div class="detail"><section class="card stack" aria-label="AI quality report">' +
      '<div class="lot"><div class="pic" style="height:180px;border-radius:12px">' + tomatoesSVG(l.grade) + '</div></div>' +
      '<div class="row between"><h2 style="font-size:20px">AI quality report</h2><span class="sample-tag">sample output</span></div>' +
      '<div class="facts"><div class="fact"><div class="small muted">Grade</div><div class="v">' + l.grade + '</div></div>' +
      '<div class="fact"><div class="small muted">Ripeness</div><div class="v">' + l.ripeness + '</div></div>' +
      '<div class="fact"><div class="small muted">AI confidence</div><div class="v">' + l.confidence + '%</div></div></div>' +
      '<div class="stack" style="gap:8px">' + row('Surface marks', l.marks) + row('Cracks', l.cracks) + row('Soft spots', l.soft) + '</div>' +
      '<p class="small muted">' + l.photos + ' photos analysed. Grade ' + l.grade + ' means: ' + GRADE[l.grade].rule.toLowerCase() + '. Usual buyers: ' + GRADE[l.grade].buyers.toLowerCase() + '.</p>' +
      '</section>' +
      '<section class="card order-box stack" aria-label="Order">' +
      '<div><div class="price num" style="font-family:var(--display);font-size:30px;font-weight:700">' + tk(l.price) + ' <small class="muted" style="font-size:15px">/kg</small></div><div class="muted">' + fmt(l.kg) + ' kg available</div></div>' +
      '<div class="field"><label for="lotqty">Quantity (kg)</label><input id="lotqty" type="number" min="50" step="50" max="' + l.kg + '" value="' + q + '" inputmode="numeric"></div>' +
      '<div><div class="line"><span>Subtotal</span><span id="sub"></span></div><div class="line"><span>Service fee (4%)</span><span id="fee"></span></div>' +
      '<div class="line total"><span>Total</span><span id="tot"></span></div></div>' +
      '<button id="place-order" class="btn" type="button">Place order</button>' +
      '<div id="confirm" class="confirm" hidden><strong>Order AB-0143 placed (sample)</strong><p class="small">Agent ' + l.agent + ' will confirm within 2 hours. Farmers are paid by bKash after weighing.</p><p class="small mt-10"><a href="#/buyer/orders">Track my orders →</a></p></div>' +
      '<p class="small muted">In the pilot, buyers arrange transport from the collection point. Farmers pay no fees.</p>' +
      '</section></div></div>';
  }

  function buyerOrders() {
    var first = BUYER_ORDERS[0];
    var lot1 = LISTINGS.filter(function (x) { return x.id === first.lot; })[0];
    var tl = STEPS.map(function (s, i) {
      var cls = i < first.done ? 'done' : (i === first.done ? 'now' : '');
      var when = i < first.done ? ['12 Mar, 9:10', '12 Mar, 9:45', '12 Mar, 13:20'][i] || '' : (i === first.done ? 'In progress' : '');
      return '<li class="' + cls + '"><span class="dot">' + (i < first.done ? ICON.check : '') + '</span><span>' + s + '</span><span class="when">' + when + '</span></li>';
    }).join('');
    var rows = BUYER_ORDERS.map(function (o) {
      var l = LISTINGS.filter(function (x) { return x.id === o.lot; })[0];
      var total = o.kg * l.price * 1.04;
      var status = o.done >= STEPS.length ? '<span class="status paid">Complete</span>' : '<span class="status move">' + STEPS[o.done] + '</span>';
      return '<tr><td>' + o.id + '</td><td>' + o.date + '</td><td><span class="grade ' + l.grade + '">' + l.grade + '</span> ' + l.place + '</td><td class="n">' + fmt(o.kg) + ' kg</td><td class="n">' + tk(l.price) + '</td><td class="n">' + tk(Math.round(total)) + '</td><td>' + status + '</td></tr>';
    }).join('');
    return '<div class="wrap">' +
      '<div class="page-head"><div><p class="eyebrow">Buyer · sample orders for a Dhaka wholesaler</p><h1>My orders</h1></div><a class="btn ghost" href="#/buyer">Back to lots</a></div>' +
      '<div class="detail"><section class="card"><div class="row between"><h2 style="font-size:20px">' + first.id + ' · Grade ' + lot1.grade + ', ' + fmt(first.kg) + ' kg</h2><span class="status move">On the way</span></div>' +
      '<ol class="timeline mt-10">' + tl + '</ol></section>' +
      '<section class="card stack"><h2 style="font-size:20px">Why buyers come back</h2>' +
      '<p class="muted">Each lot is graded before it is sent, so a buyer who orders Grade A gets Grade A. If a lot does not match its grade, the buyer is refunded and the photos settle the dispute.</p>' +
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
      '<div class="card kpi"><p class="eyebrow">Daily price alerts</p><div class="v">300</div><p class="small muted">farmers getting a forecast every day</p><span class="pill sdg">2.c</span></div>' +
      '</div>' +
      '<section class="card section"><h2 style="font-size:20px;margin-bottom:14px">Where the money goes today</h2><div class="ladder">' +
      ladder('Chandpur farm price', 3, 5, 'var(--tomato)', 'Apr 2025 glut') +
      ladder('AgroBridge farmer price', 15, 15, 'var(--leaf)', 'pilot target') +
      ladder('Chandpur city markets', 15, 20, 'var(--sun)', 'Apr 2025') +
      ladder('Dhaka kitchen markets', 40, 80, 'var(--muted)', 'Jan 2026') +
      '</div><p class="sources mt-10">Sources: <a href="' + SRC.unb + '" target="_blank" rel="noopener">UNB, 2 Apr 2025</a> · <a href="' + SRC.fe + '" target="_blank" rel="noopener">Financial Express, 11 Apr 2025</a> · <a href="' + SRC.bdnews + '" target="_blank" rel="noopener">bdnews24, 24 Jan 2026</a> · <a href="' + SRC.study + '" target="_blank" rel="noopener">Khatun &amp; Rahman, BJAR 2020</a></p></section>' +
      '<section class="section"><div class="sdg-list">' +
      '<div class="card"><span class="sdg-badge">2.3</span><h3 class="mt-10">Smallholder income</h3><p class="muted">Price per kg farmers get against the local market price that day, and extra income per farmer, split by women and men.</p></div>' +
      '<div class="card"><span class="sdg-badge">2.c</span><h3 class="mt-10">Market information</h3><p class="muted">Farmers getting daily price forecasts, and how close each forecast came to the real price.</p></div>' +
      '<div class="card"><span class="sdg-badge">12.3</span><h3 class="mt-10">Less food lost</h3><p class="muted">Tomatoes sold instead of wasted, and farm losses measured by agents at the start and end of each season.</p></div>' +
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
      $('#analyze').addEventListener('click', analyze);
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
      $('#place').addEventListener('change', function (e) { state.place = e.target.value; render(false); });
      $('#sort').addEventListener('change', function (e) { state.sort = e.target.value; render(false); });
    }
    if (a === 'buyer' && b === 'lot') {
      var id = Number(parts[2]);
      var l = LISTINGS.filter(function (x) { return x.id === id; })[0];
      if (!l) return;
      updateTotals(l.price);
      $('#lotqty').addEventListener('input', function (e) {
        state.lotQty[id] = parseInt(e.target.value, 10) || 0;
        updateTotals(l.price);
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
    else if (a === 'farmer' && b === 'new') html = farmerNew();
    else if (a === 'farmer' && b === 'result') html = farmerResult();
    else if (a === 'farmer' && b === 'orders') html = farmerOrders();
    else if (a === 'agent' && !b) html = agentHome();
    else if (a === 'buyer' && !b) html = buyerMarket();
    else if (a === 'buyer' && b === 'lot') html = buyerLot(Number(p[2]));
    else if (a === 'buyer' && b === 'orders') html = buyerOrders();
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
