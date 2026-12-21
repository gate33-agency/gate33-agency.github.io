// Gate33 edit mode. Loaded only after signing in at /login/ (BaseLayout checks for the session first), never for visitors.
// Elements marked data-cms="<file>:<path>" become editable: a click opens the item's form in a side panel, every change
// shows on the page at once, unsaved changes are kept while moving between pages, and "Save and publish" sends them to
// the edit API (cms-worker), which commits them to the repo; the site then rebuilds and goes live in about a minute.
(function () {
  'use strict';
  var API = window.G33_CMS_API, KEY = 'g33cms', DRAFT = 'g33cms-draft';
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  var auth = store.get(KEY);
  if (!API || !auth || !auth.token || !(auth.exp > Date.now())) { store.del(KEY); return; }

  var AR = document.documentElement.lang === 'ar';
  var L = function (ar, en) { return AR ? ar : en; };
  var ILS = document.documentElement.dataset.cur === 'ILS';

  // ---------- names and forms ----------
  var SVC = {
    'ai-search-visibility': ['الظهور في البحث بالذكاء الاصطناعي', 'AI Search Visibility'],
    'branding-creative-design': ['الهوية والتصميم الإبداعي', 'Branding + Creative Design'],
    'creative-production': ['الإنتاج الإبداعي', 'Creative Production'],
    'web-apps-business-systems': ['المواقع والتطبيقات وأنظمة الأعمال', 'Web, Apps + Business Systems'],
    'digital-marketing-growth': ['التسويق الرقمي والنمو', 'Digital Marketing + Growth'],
    'product-development-sourcing': ['تطوير المنتجات والتوريد', 'Product Development + Sourcing'],
    'events-brand-experiences': ['الفعاليات وتجارب العلامة', 'Events + Brand Experiences'],
  };
  var PAGE = Object.assign({ home: ['الصفحة الرئيسية', 'Home'] }, SVC);
  var CAMP = {
    'content-strategy': ['المحتوى والاستراتيجية', 'Content + Strategy'], 'monthly-production': ['الإنتاج الشهري', 'Monthly Production'], 'full-launch': ['الانطلاقة الشاملة', 'Full Launch'],
  };
  var nm = function (pair, fallback) { return pair ? L(pair[0], pair[1]) : fallback; };
  var MONEY = /^[0-9]{1,3}(,[0-9]{3})*$/;
  // A pair of fields in both languages, the page's language first.
  function bi(base, ar, en, o) {
    var a = Object.assign({ k: base + '_ar', l: ar, dir: 'rtl' }, o || {}), e = Object.assign({ k: base + '_en', l: en, dir: 'ltr' }, o || {});
    return AR ? [a, e] : [e, a];
  }
  function form(file, path, obj) {
    var p0 = path[0];
    if (file === 'pricing' && p0 === 'campaigns') return {
      title: L('حملة: ', 'Campaign: ') + nm(CAMP[obj.id], obj.id),
      note: L('الأسعار بالشيكل شهرياً، غير شاملة ضريبة القيمة المضافة.', 'Prices are in shekels a month, excl. VAT.'),
      fields: [{ k: 'price_jan', l: L('سعر يناير 2027 (العرض التأسيسي)', 'January 2027 price (founding offer)'), type: 'money1' }, { k: 'price', l: L('السعر الشهري المعتاد', 'Regular monthly price'), type: 'money1' }],
    };
    if (file === 'pricing' && p0 === 'offer') return {
      title: L('العرض التأسيسي', 'Founding offer'),
      note: L('عند الوصول إلى 0 يختفي العرض وأسعار يناير بعد النشر. وينتهي العرض تلقائياً بعد 31 يناير 2027.', 'At 0 the offer and the January prices disappear after publishing. The offer also ends by itself after 31 January 2027.'),
      fields: [{ k: 'remaining', l: L('الأماكن المتبقية', 'Places left'), type: 'int' }, { k: 'total', l: L('إجمالي الأماكن', 'Total places'), type: 'int' }],
    };
    if (file === 'pricing' && p0 === 'addons') return {
      title: L('الإضافات والخصومات', 'Add-ons and discounts'),
      fields: [
        { k: 'discount', l: L('خصم أي إضافة لحملة قائمة (%)', 'Discount on any add-on to an active campaign (%)'), type: 'int' },
        { k: 'visit', l: L('زيارة المحل أو الشركة (شيكل لكل زيارة)', 'Shop or company visit (ILS per visit)'), type: 'int' },
        { k: 'referral', l: L('خصم الإحالة (%)', 'Referral discount (%)'), type: 'int' },
        { k: 'cap', l: L('أقصى مجموع للخصومات (%)', 'Maximum total discount (%)'), type: 'int' },
      ],
    };
    if (file === 'pricing' && p0 === 'service_from') return {
      title: L('سعر البداية: ', 'Starting price: ') + nm(SVC[obj.service], obj.service),
      fields: [{ k: 'amount', l: L('يبدأ من (درهم)', 'From (AED)'), type: 'price' }, { k: 'amount_ils', l: L('يبدأ من (شيكل)', 'From (ILS)'), type: 'money' }]
        .concat(bi('unit', 'الوحدة — عربي (مثلاً: / شهرياً)', 'Unit — English (e.g. / month)'), bi('note', 'ملاحظة — عربي', 'Note — English')),
    };
    if (file === 'pricing' && p0 === 'timelines') return {
      title: L('المدد في الأسئلة والنماذج', 'Timelines in FAQs and forms'),
      fields: [].concat(bi('logo', 'الشعار', 'Logo'), bi('identity', 'الهوية البصرية', 'Visual identity'), bi('film', 'الفيلم', 'Film'), bi('website', 'الموقع', 'Website'),
        bi('store', 'المتجر الإلكتروني', 'Online store'), bi('campaign', 'الحملة', 'Campaign'), bi('audit', 'تدقيق الظهور', 'AI visibility audit'), bi('reply', 'مدة الرد', 'Reply time'), bi('revisions', 'جولات التعديل', 'Revision rounds')),
    };
    if (file === 'pricing' && (p0 === 'budget_ranges' || p0 === 'ad_budget_ranges')) return {
      title: p0 === 'budget_ranges' ? L('خيارات ميزانية المشروع في النماذج', 'Project budget options (forms)') : L('خيارات ميزانية الإعلانات في النماذج', 'Ad budget options (forms)'),
      note: L('خيار واحد في كل سطر.', 'One option per line.'),
      fields: (AR ? [['aed_ar', 'بالدرهم — عربي', 'rtl'], ['aed_en', 'بالدرهم — English', 'ltr'], ['ils_ar', 'بالشيكل — عربي', 'rtl'], ['ils_en', 'بالشيكل — English', 'ltr']]
        : [['aed_en', 'AED — English', 'ltr'], ['aed_ar', 'AED — Arabic', 'rtl'], ['ils_en', 'ILS — English', 'ltr'], ['ils_ar', 'ILS — Arabic', 'rtl']]).map(function (x) { return { k: x[0], l: x[1], dir: x[2], type: 'lines' }; }),
    };
    if (file === 'testimonials') return {
      title: L('رأي العميل — ', 'Testimonial — ') + nm(PAGE[obj.page], obj.page),
      fields: [{ k: 'sample', l: L('مخفي عن الزوار (نموذج تجريبي). يُلغى التحديد لإظهار الرأي بعد كتابة رأي عميل حقيقي واسمه.', 'Hidden from visitors (sample). Untick to show it once a real client quote and name are in.'), type: 'bool' }]
        .concat(bi('quote', 'الرأي — عربي', 'Quote — English', { type: 'area' }), bi('name', 'اسم العميل — عربي', 'Client name — English'), bi('role', 'المنصب، الشركة — عربي', 'Role, Company — English')),
    };
    if (file === 'cases') return {
      title: L('مشروع: ', 'Project: ') + (AR ? obj.client_ar || obj.client_en : obj.client_en || obj.client_ar),
      note: L('عند ترك الحقل فارغاً، تبقى القيمة الواردة في صفحة المشروع كما هي.', 'When a field is left empty, the value on the project page stays as it is.'),
      fields: [].concat(bi('client', 'العميل — عربي', 'Client — English'), bi('sector', 'القطاع — عربي', 'Sector — English'), bi('market', 'السوق — عربي', 'Market — English'), [{ k: 'year', l: L('السنة', 'Year'), type: 'year', dir: 'ltr' }]),
    };
    if (file === 'contact') return {
      title: L('بيانات التواصل', 'Contact details'),
      fields: [
        { k: 'email', l: L('البريد الإلكتروني', 'Email'), dir: 'ltr', type: 'email' },
        { k: 'phone_display', l: L('رقم الهاتف كما يظهر', 'Phone (as shown)'), dir: 'ltr' },
        { k: 'phone_tel', l: L('رقم الاتصال (أرقام فقط مع +)', 'Phone for calling (digits, with +)'), dir: 'ltr', type: 'tel' },
        { k: 'whatsapp_url', l: L('رابط واتساب', 'WhatsApp link'), dir: 'ltr', type: 'url' },
        { k: 'instagram_handle', l: L('حساب إنستغرام', 'Instagram handle'), dir: 'ltr' },
        { k: 'instagram_url', l: L('رابط إنستغرام', 'Instagram link'), dir: 'ltr', type: 'url' },
      ].concat(bi('markets', 'الأسواق — عربي', 'Markets — English'), bi('hours', 'المواعيد — عربي', 'Hours — English')),
    };
    return null;
  }
  var RULE = {
    price: function (v) { return v === 'quote' || MONEY.test(v); }, money: function (v) { return v === '' || MONEY.test(v); }, money1: function (v) { return MONEY.test(v); },
    int: function (v) { return /^[0-9]{1,4}$/.test(v); }, year: function (v) { return /^([0-9]{4})?$/.test(v); },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }, tel: function (v) { return /^\+?[0-9]{6,15}$/.test(v); },
    url: function (v) { return /^https:\/\/\S+$/.test(v); },
    lines: function (v) { return v.length >= 1 && v.length <= 12; },
  };
  var HINT = {
    price: L('رقم بصيغة 4,500', 'A number such as 4,500'), money1: L('رقم بصيغة 2,800', 'A number such as 2,800'), money: L('رقم بصيغة 3,700، أو حقل فارغ', 'A number such as 3,700, or empty'),
    int: L('أرقام فقط', 'Numbers only'), year: L('أربعة أرقام، مثل 2025', 'Four digits, such as 2025'), email: L('بريد إلكتروني صحيح', 'A valid email'),
    tel: L('أرقام فقط، ويمكن أن يبدأ بـ +', 'Digits only; may start with +'), url: L('رابط يبدأ بـ https://', 'A link starting with https://'), lines: L('من خيار واحد إلى 12 خياراً', 'Between 1 and 12 options'),
  };
  var GROUPS = function () {
    var d = state.data.files, g = [];
    g.push({ t: L('الحملات والعرض التأسيسي', 'Campaigns and founding offer'), items: [['pricing', ['offer']]].concat(d.pricing.campaigns.map(function (p, i) { return ['pricing', ['campaigns', i]]; })).concat([['pricing', ['addons']]]) });
    g.push({ t: L('أسعار البداية للخدمات', 'Service starting prices'), items: d.pricing.service_from.map(function (f, i) { return ['pricing', ['service_from', i]]; }) });
    g.push({ t: L('المدد', 'Timelines'), items: [['pricing', ['timelines']]] });
    g.push({ t: L('خيارات الميزانية في النماذج', 'Budget options in forms'), items: [['pricing', ['budget_ranges']], ['pricing', ['ad_budget_ranges']]] });
    g.push({ t: L('آراء العملاء', 'Client testimonials'), items: d.testimonials.items.map(function (x, i) { return ['testimonials', ['items', i]]; }) });
    g.push({ t: L('المشاريع', 'Projects'), items: d.cases.items.map(function (x, i) { return ['cases', ['items', i]]; }) });
    g.push({ t: L('التواصل', 'Contact'), items: [['contact', []]] });
    return g;
  };

  // ---------- data ----------
  var state = { data: null, orig: null, shown: {}, open: null, preview: false, saving: false };
  var clone = function (x) { return JSON.parse(JSON.stringify(x)); };
  var at = function (root, path) { return path.reduce(function (o, k) { return o == null ? o : o[k]; }, root); };
  var keyOf = function (file, path) { return file + ':' + path.join('.'); };
  function parseKey(k) { var i = k.indexOf(':'), p = k.slice(i + 1); return [k.slice(0, i), p ? p.split('.').map(function (s) { return /^\d+$/.test(s) ? +s : s; }) : []]; }
  function changedFiles() {
    var out = {};
    Object.keys(state.data.files).forEach(function (f) { if (JSON.stringify(state.data.files[f]) !== JSON.stringify(state.orig.files[f])) out[f] = state.data.files[f]; });
    return out;
  }
  function siteChanges() {
    var a = state.data.files.site, b = state.orig.files.site, n = 0;
    if (!a || !b) return 0;
    ['en', 'ar'].forEach(function (l) {
      var x = a.text[l] || {}, y = b.text[l] || {};
      Object.keys(x).forEach(function (k) { if (x[k] !== y[k]) n++; });
      Object.keys(y).forEach(function (k) { if (!(k in x)) n++; });
    });
    Object.keys(a.images).forEach(function (k) { if (JSON.stringify(a.images[k]) !== JSON.stringify(b.images[k])) n++; });
    Object.keys(b.images).forEach(function (k) { if (!(k in a.images)) n++; });
    a.hidden.forEach(function (k) { if (b.hidden.indexOf(k) < 0) n++; });
    b.hidden.forEach(function (k) { if (a.hidden.indexOf(k) < 0) n++; });
    ['en', 'ar'].forEach(function (l) {
      var x = (a.hideText || {})[l] || [], y = (b.hideText || {})[l] || [];
      x.forEach(function (k) { if (y.indexOf(k) < 0) n++; }); y.forEach(function (k) { if (x.indexOf(k) < 0) n++; });
    });
    ['theme', 'bg', 'order'].forEach(function (f) {
      var x = a[f] || {}, y = b[f] || {};
      Object.keys(x).forEach(function (k) { if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) n++; });
      Object.keys(y).forEach(function (k) { if (!(k in x)) n++; });
    });
    if ((a.header || '') !== (b.header || '')) n++;
    if ((a.heroMedia || '') !== (b.heroMedia || '')) n++;
    return n;
  }
  function countChanges() {
    var n = siteChanges();
    (function walk(a, b) {
      if (Array.isArray(a) && a.every(function (x) { return typeof x === 'string'; })) { if (JSON.stringify(a) !== JSON.stringify(b)) n++; return; }
      if (a && typeof a === 'object') { Object.keys(a).forEach(function (k) { walk(a[k], b && b[k]); }); return; }
      if (a !== b) n++;
    })(Object.assign({}, state.data.files, { site: 0 }), Object.assign({}, state.orig.files, { site: 0 }));
    return n;
  }
  function api(path, body) {
    return fetch(API + path, { method: body ? 'POST' : 'GET', headers: Object.assign({ authorization: 'Bearer ' + auth.token }, body ? { 'content-type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; }); });
  }

  // ---------- live preview on the page ----------
  var GAP = '\u2063—\u2063'; // stands in for an emptied value, so it can be found again
  function replaceIn(root, from, to) {
    if (!from || from === to) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) if (n.nodeValue.indexOf(from) > -1) n.nodeValue = n.nodeValue.split(from).join(to);
    [root].concat([].slice.call(root.querySelectorAll('[data-ils],[data-count],[href]'))).forEach(function (el) {
      ['data-ils', 'data-count', 'href'].forEach(function (a) { var v = el.getAttribute(a); if (v && v.indexOf(from) > -1) el.setAttribute(a, v.split(from).join(to)); });
    });
  }
  var QUOTE_LABEL = L('حسب نطاق المشروع', 'Quoted per project');
  function shownText(field, v) { if (v === 'quote') return QUOTE_LABEL; return v === '' ? GAP : v; }
  function preview(file, path, field) {
    var key = keyOf(file, path), obj = at(state.data.files[file], path);
    var els = [].slice.call(document.querySelectorAll('[data-cms="' + key + '"]'));
    if (!els.length) return;
    if (file === 'testimonials') return previewQuote(els, obj);
    var v = obj[field];
    if (Array.isArray(v)) return;
    var sk = key + '|' + field, before = sk in state.shown ? state.shown[sk] : shownText(field, at(state.orig.files[file], path)[field]);
    var now = shownText(field, String(v));
    if (before === GAP && at(state.orig.files[file], path)[field] === '') return; // nothing on the page to replace yet
    els.forEach(function (el) { replaceIn(el, before, now); });
    state.shown[sk] = now;
  }
  function previewQuote(els, q) {
    els.forEach(function (el) {
      var t = el.querySelector('.quote__text p'); if (t) t.textContent = AR ? q.quote_ar : q.quote_en;
      var by = el.querySelector('.quote__by');
      if (by) {
        var name = AR ? (q.name_ar || q.name_en) : q.name_en, role = AR ? q.role_ar : q.role_en;
        by.textContent = q.name_en || q.name_ar ? [name, role].filter(Boolean).join(' · ') : L('اسم العميل · المنصب، الشركة', 'Client name · Role, Company');
      }
      var m = el.querySelector('.sample-mark'); if (m) m.style.display = q.sample ? '' : 'none';
    });
  }
  function previewAll() {
    Object.keys(state.data.files).forEach(function (f) { walkFile(f); });
    function walkFile(f) {
      (function walk(a, b, path) {
        if (Array.isArray(a)) { if (!a.every(function (x) { return typeof x === 'string'; })) a.forEach(function (x, i) { walk(x, b && b[i], path.concat(i)); }); return; }
        Object.keys(a).forEach(function (k) {
          var v = a[k];
          if (v && typeof v === 'object' && !(Array.isArray(v) && v.every(function (x) { return typeof x === 'string'; }))) walk(v, b && b[k], path.concat(k));
          else if (JSON.stringify(v) !== JSON.stringify(b && b[k])) preview(f, path, k);
        });
      })(state.data.files[f], state.orig.files[f], []);
    }
  }

  // ---------- free edits: any text block, any photo, any section (site.json) ----------
  var LANG = AR ? 'ar' : 'en', OTHER = AR ? 'en' : 'ar', uploads = {}, PAIRS = { en: {}, ar: {} };
  var NORM = function (t) { return String(t).replace(/[\u00A0\u2009\u202F]/g, ' ').replace(/\u00AD|[\u2066-\u2069\u200B-\u200D\u2063]/g, '').replace(/\s+/g, ' ').trim(); };
  var site = function () { return state.data.files.site; };
  function draftFiles() {
    var f = changedFiles();
    if (f.site && Object.keys(uploads).length) {
      f.site = clone(f.site);
      Object.keys(f.site.images).forEach(function (k) { var b = f.site.images[k].base; if (Object.keys(uploads).some(function (p) { return p.indexOf('public/images/' + b + '-') === 0; })) { if (state.orig.files.site.images[k]) f.site.images[k] = state.orig.files.site.images[k]; else delete f.site.images[k]; } });
    }
    return f;
  }
  function initFree() {
    if (!site()) return;
    [state.data.files.site, state.orig.files.site].forEach(function (x) {
      if (!x.hideText) x.hideText = { en: [], ar: [] }; ['en', 'ar'].forEach(function (l) { if (!x.hideText[l]) x.hideText[l] = []; });
      if (!x.theme) x.theme = {}; if (!x.bg) x.bg = {}; if (!x.order) x.order = {}; if (x.header == null) x.header = ''; if (x.heroMedia == null) x.heroMedia = '';
    });
    applyTheme();
    fetch('/edit/pairs.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.en) PAIRS = j; }).catch(function () {});
    // Keys come from the page as it was built: scripts may later split headings into words.
    fetch(location.pathname, { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var built = doc.querySelectorAll('[data-t]'), live = document.querySelectorAll('[data-t]'), same = built.length === live.length;
      live.forEach(function (el, i) { var src = same ? built[i] : el; el.setAttribute('data-tk', src.getAttribute('data-ot') || NORM(src.textContent)); });
      previewFree();
    }).catch(function () { document.querySelectorAll('[data-t]').forEach(function (el) { el.setAttribute('data-tk', el.getAttribute('data-ot') || NORM(el.textContent)); }); previewFree(); });
    document.querySelectorAll('[data-off]').forEach(function (x) { x.removeAttribute('data-off'); });
    var BG = [['', L('الخلفية الأصلية', 'Original background')], ['lavender', L('خلفية فاتحة', 'Light background')], ['white', L('خلفية بيضاء', 'White background')], ['soft', L('خلفية بنفسجية فاتحة', 'Soft purple background')]];
    document.querySelectorAll('[data-sec]').forEach(function (sec, i) {
      if (getComputedStyle(sec).position === 'static') sec.classList.add('g33e-rel');
      var id = sec.getAttribute('data-sec'), first = sec.parentNode.tagName === 'MAIN' && sec === sec.parentNode.querySelector(':scope > [data-sec]');
      var t = document.createElement('div'); t.className = 'g33e-sectools'; t.setAttribute('role', 'group'); t.setAttribute('aria-label', L('أدوات القسم', 'Section tools')); t.dir = AR ? 'rtl' : 'ltr';
      var isHero = sec.hasAttribute('data-hero');
      t.innerHTML = (isHero ? '<select class="g33e-tool g33e-bgsel" data-g33e-hero aria-label="' + L('خلفية الواجهة', 'Hero background') + '"><option value="">' + L('الخلفية: فيديو', 'Background: video') + '</option><option value="image">' + L('الخلفية: صورة', 'Background: photo') + '</option></select>' +
        '<button type="button" class="g33e-tool" data-g33e-heroimg>' + L('تغيير صورة الخلفية', 'Change the photo') + '</button>' : '') + (first ? '' : '<button type="button" class="g33e-tool" data-g33e-move="-1" aria-label="' + L('نقل القسم لأعلى', 'Move section up') + '">↑</button><button type="button" class="g33e-tool" data-g33e-move="1" aria-label="' + L('نقل القسم لأسفل', 'Move section down') + '">↓</button>') +
        (isHero ? '' : '<select class="g33e-tool g33e-bgsel" data-g33e-bg aria-label="' + L('خلفية القسم', 'Section background') + '">' + BG.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select>') +
        '<button type="button" class="g33e-tool g33e-secbtn" data-g33e-sec="' + esc(id) + '"></button>';
      var bs = t.querySelector('[data-g33e-bg]'); if (bs) bs.value = site().bg[id] || '';
      var hs = t.querySelector('[data-g33e-hero]'); if (hs) hs.value = site().heroMedia || '';
      sec.appendChild(t);
    });
    applyHero();
    document.addEventListener('change', function (e) {
      var hsel = e.target.closest && e.target.closest('[data-g33e-hero]');
      if (hsel) { site().heroMedia = hsel.value; applyHero(); refresh(); return; }
      var sel = e.target.closest && e.target.closest('[data-g33e-bg]'); if (!sel) return;
      var sec = sel.closest('[data-sec]'), id = sec.getAttribute('data-sec');
      if (sel.value) site().bg[id] = sel.value; else delete site().bg[id];
      if (sel.value) sec.setAttribute('data-bg', sel.value); else sec.removeAttribute('data-bg');
      refresh();
    });
    applyHidden(); applyHiddenText();
  }
  // Some page scripts rebuild a heading after its intro animation, which drops data-tk: the key is then worked out again.
  function keyOfEl(el) {
    var k = el.getAttribute('data-tk') || el.getAttribute('data-ot');
    if (!k) {
      var t = NORM(el.textContent), map = site().text[LANG] || {};
      k = Object.keys(map).filter(function (x) { return NORM(map[x]) === t; })[0] || t;
    }
    el.setAttribute('data-tk', k);
    return k;
  }
  function textEls(key) { return [].filter.call(document.querySelectorAll('[data-t]'), function (x) { return keyOfEl(x) === key; }); }
  function previewFree() {
    var map = site().text[LANG] || {};
    document.querySelectorAll('[data-t]').forEach(function (el) {
      var k = keyOfEl(el), want = Object.prototype.hasOwnProperty.call(map, k) ? map[k] : k;
      if (NORM(el.textContent) !== NORM(want)) el.textContent = want;
    });
  }
  function applyHidden() {
    var off = site().hidden;
    document.querySelectorAll('[data-sec]').forEach(function (sec) {
      var is = off.indexOf(sec.getAttribute('data-sec')) > -1, b = sec.querySelector(':scope > .g33e-sectools .g33e-secbtn');
      sec.classList.toggle('g33e-off', is);
      if (b) { b.textContent = is ? L('مخفي عن الزوار · إظهار القسم', 'Hidden from visitors · Show section') : L('إخفاء القسم', 'Hide section'); b.setAttribute('aria-pressed', is ? 'true' : 'false'); }
    });
  }
  function moveSection(sec, dir) {
    var sibs = [].filter.call(sec.parentNode.children, function (x) { return x.hasAttribute('data-sec'); }), i = sibs.indexOf(sec), j = i + dir;
    var firstLocked = sec.parentNode.tagName === 'MAIN';
    if (j < (firstLocked ? 1 : 0) || j >= sibs.length) return;
    if (dir < 0) sec.parentNode.insertBefore(sec, sibs[j]); else sec.parentNode.insertBefore(sec, sibs[j].nextSibling);
    var route = sec.getAttribute('data-sec').split(':')[0], ids = [].map.call(document.querySelectorAll('[data-sec]'), function (x) { return x.getAttribute('data-sec'); });
    var natural = ids.slice().sort(function (a, b) { return +a.split(':')[1] - +b.split(':')[1]; });
    if (ids.join() === natural.join()) delete site().order[route]; else site().order[route] = ids;
    window.scrollTo({ top: Math.max(0, sec.getBoundingClientRect().top + scrollY - (innerWidth <= 760 ? 110 : 140)), behavior: 'smooth' });
    refresh();
  }
  // Hero film or photo: the photo is the film's poster, already under the film.
  function applyHero() {
    var v = document.querySelector('[data-hero-video]'), tg = document.querySelector('[data-hero-toggle]'), img = site().heroMedia === 'image';
    if (v) { v.classList.toggle('g33e-gone', img); if (img) v.pause(); else v.play().catch(function () {}); }
    if (tg) tg.classList.toggle('g33e-gone', img);
  }
  function applyHiddenText() {
    var list = site().hideText[LANG];
    document.querySelectorAll('[data-t]').forEach(function (el) { el.classList.toggle('g33e-toff', list.indexOf(keyOfEl(el)) > -1); });
  }
  function toggleSection(id) {
    var off = site().hidden, i = off.indexOf(id);
    if (i > -1) off.splice(i, 1); else off.push(id);
    applyHidden(); refresh();
  }
  function markActive(els) { document.querySelectorAll('.g33e-active').forEach(function (x) { x.classList.remove('g33e-active'); }); els.forEach(function (x) { x.classList.add('g33e-active'); }); }
  // Keep the item in sight next to the panel (phones: the panel covers the lower part of the screen).
  function keepInView(el) {
    if (!el) return;
    var r = el.getBoundingClientRect();
    if (innerWidth <= 760) { if (r.top < 70 || r.bottom > innerHeight * 0.36) window.scrollTo({ top: Math.max(0, r.top + scrollY - 90), behavior: 'smooth' }); }
    else if (r.top < 0 || r.bottom > innerHeight) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function otherKey(key) { return PAIRS[LANG] && PAIRS[LANG][key]; }
  function openText(el) {
    var key = keyOfEl(el), map = site().text[LANG], cur = Object.prototype.hasOwnProperty.call(map, key) ? map[key] : key, els = textEls(key);
    var ok2 = otherKey(key), map2 = site().text[OTHER], cur2 = ok2 ? (Object.prototype.hasOwnProperty.call(map2, ok2) ? map2[ok2] : ok2) : null;
    state.open = { kind: 'text', key: key, key2: ok2 };
    markActive(els);
    var rich = el.tagName !== 'A' && el.querySelector('a,strong,em,b,i,br');
    var rows = function (t) { return Math.min(10, Math.max(2, Math.ceil(t.length / 38))); };
    var f1 = '<div class="g33e-field"><label for="g33e-free">' + L('النص العربي (هذه الصفحة)', 'English text (this page)') + '</label><textarea id="g33e-free" data-free dir="' + (AR ? 'rtl' : 'ltr') + '" rows="' + rows(cur) + '">' + esc(cur) + '</textarea>' +
      '<small class="g33e-hint" data-hint="free">' + L('لا يمكن ترك النص فارغاً؛ للإخفاء استخدم الخيار أدناه.', 'The text cannot be empty; to hide it, use the option below.') + '</small></div>';
    var f2 = ok2 ? '<div class="g33e-field"><label for="g33e-free2">' + L('النص الإنجليزي (الصفحة الإنجليزية)', 'Arabic text (the Arabic page)') + '</label><textarea id="g33e-free2" data-free2 dir="' + (AR ? 'ltr' : 'rtl') + '" rows="' + rows(cur2) + '">' + esc(cur2) + '</textarea>' +
      '<small class="g33e-hint g33e-warn" data-hint="free2"></small></div>'
      : '<p class="g33e-note">' + L('لم يُعثر على النص المقابل في الصفحة الإنجليزية؛ عدّله من هناك.', 'The matching text on the Arabic page was not found; edit it there.') + '</p>';
    var h = head(L('تعديل نص', 'Edit text'), false) + '<div class="g33e-body">' + f1 + f2 +
      '<label class="g33e-switch"><input type="checkbox" data-free-hide' + (site().hideText[LANG].indexOf(key) > -1 ? ' checked' : '') + '><span class="g33e-sw" aria-hidden="true"></span><span>' + L('إخفاء هذا النص عن الزوار باللغتين', 'Hide this text from visitors in both languages') + '</span></label>' +
      (rich ? '<p class="g33e-note">' + L('هذا النص فيه رابط أو تنسيق، وسيصبح نصاً عادياً بعد التعديل.', 'This text has a link or formatting inside; it becomes plain text after editing.') + '</p>' : '') +
      '<p class="g33e-foot">' + (els.length > 1 ? L('يظهر هذا النص في ' + els.length + ' أماكن في هذه الصفحة، ويتغيّر في كل مكان يظهر فيه في الموقع. ', 'This text appears ' + els.length + ' times on this page and changes everywhere it appears on the site. ') : L('يتغيّر هذا النص في كل مكان يظهر فيه في الموقع. ', 'This text changes everywhere it appears on the site. ')) + L('تظهر تعديلات هذه الصفحة فور كتابتها.', 'Changes on this page show as you type.') + '</p>' +
      (cur !== key || (ok2 && cur2 !== ok2) ? '<button type="button" class="g33e-btn g33e-btn--full" data-g33e-revert>' + L('إرجاع النصين الأصليين', 'Restore both original texts') + '</button>' : '') + '</div>';
    openPanel(h); keepInView(el); warnPair();
  }
  // Remind when only one language was changed.
  function warnPair() {
    var w = panel.querySelector('[data-hint=free2]'); if (!w || !state.open || state.open.kind !== 'text') return;
    var k = state.open.key, k2 = state.open.key2;
    var c1 = Object.prototype.hasOwnProperty.call(site().text[LANG], k), c2 = Object.prototype.hasOwnProperty.call(site().text[OTHER], k2);
    w.textContent = c1 && !c2 ? L('عدّلت النص العربي فقط؛ راجع النص الإنجليزي ليطابقه.', 'Only the English text was changed; check the Arabic text so they match.')
      : !c1 && c2 ? L('عدّلت النص الإنجليزي فقط؛ راجع النص العربي ليطابقه.', 'Only the Arabic text was changed; check the English text so they match.') : '';
  }
  function setText2(inp) {
    var k2 = state.open.key2, v = inp.value.replace(/\r/g, ''), ok = NORM(v).length > 0 && v.length <= 3000, map = site().text[OTHER];
    inp.closest('.g33e-field').classList.toggle('is-bad', !ok);
    if (ok) { if (NORM(v) === k2) delete map[k2]; else map[k2] = v.trim(); }
    warnPair(); refresh();
  }
  function setText(inp) {
    var key = state.open.key, v = inp.value.replace(/\r/g, ''), ok = NORM(v).length > 0 && v.length <= 3000, map = site().text[LANG];
    inp.closest('.g33e-field').classList.toggle('is-bad', !ok);
    if (ok) {
      if (NORM(v) === key) delete map[key]; else map[key] = v.trim();
      textEls(key).forEach(function (x) { x.textContent = ok ? v.trim() : key; });
    }
    warnPair(); refresh();
  }
  function revertFree() {
    if (state.open.kind === 'theme') { site().theme = {}; applyTheme(); refresh(); openTheme(); return; }
    if (state.open.kind === 'text') { delete site().text[LANG][state.open.key]; if (state.open.key2) delete site().text[OTHER][state.open.key2]; textEls(state.open.key).forEach(function (x) { x.textContent = state.open.key; }); var el = textEls(state.open.key)[0]; refresh(); if (el) openText(el); return; }
    if (state.open.kind === 'image') {
      var b = state.open.base, ov = site().images[b];
      if (ov) Object.keys(uploads).forEach(function (p) { if (p.indexOf('public/images/' + ov.base + '-') === 0) delete uploads[p]; });
      delete site().images[b];
      imgEls(b).forEach(function (im) { if (im.dataset.g33eSrc) { im.src = im.dataset.g33eSrc; im.srcset = im.dataset.g33eSrcset; } });
      refresh(); openImage(imgEls(b)[0]);
    }
  }
  var TOK = [['lavender', '#f0edf4', L('لون الخلفية الرئيسي', 'Main background')], ['ink', '#0f0f0f', L('لون النصوص والأجزاء الداكنة', 'Text and dark parts')], ['purple', '#7477b8', L('اللون البنفسجي (الأزرار واللمسات)', 'Purple (buttons and accents)')], ['yellow', '#efc04b', L('اللون الأصفر (التنبيهات واللمسات)', 'Yellow (highlights)')]];
  var hex2 = function (h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }); };
  var lum = function (h) { var c = hex2(h); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  var contrast = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  var tok = function (k) { var t = site().theme; return t[k] || TOK.filter(function (x) { return x[0] === k; })[0][1]; };
  function applyTheme() {
    var r = document.documentElement;
    TOK.forEach(function (x) { if (site().theme[x[0]]) r.style.setProperty('--' + x[0], site().theme[x[0]]); else r.style.removeProperty('--' + x[0]); });
    if (site().theme.ink) r.style.setProperty('--line', site().theme.ink); else r.style.removeProperty('--line');
    var hd = document.querySelector('[data-header]'); if (hd) { if (site().header) hd.setAttribute('data-hdr', site().header); else hd.removeAttribute('data-hdr'); }
  }
  function themeOk() { return contrast(tok('ink'), tok('lavender')) >= 4.5 && contrast(tok('ink'), '#ffffff') >= 4.5 && contrast('#ffffff', tok('purple')) >= 3; }
  function openTheme() {
    state.open = { kind: 'theme' }; markActive([]);
    var h = head(L('ألوان الموقع وشكل الهيدر', 'Site colours and header'), true) + '<div class="g33e-body">' +
      '<p class="g33e-note">' + L('تتغيّر الألوان في الموقع كله وباللغتين. يتحقق النظام من وضوح النصوص، ولا يسمح بالحفظ إذا صعبت قراءتها.', 'Colours change across the whole site, in both languages. Readability is checked, and saving is blocked if text becomes hard to read.') + '</p>';
    TOK.forEach(function (x) {
      h += '<div class="g33e-field g33e-color"><label for="g33e-c-' + x[0] + '">' + esc(x[2]) + '</label><span class="g33e-crow"><input type="color" id="g33e-c-' + x[0] + '" data-theme="' + x[0] + '" value="' + tok(x[0]) + '"><input type="text" dir="ltr" maxlength="7" data-theme="' + x[0] + '" data-hex value="' + tok(x[0]) + '" aria-label="' + esc(x[2]) + ' (hex)"></span></div>';
    });
    h += '<small class="g33e-hint" data-hint="theme"></small>' +
      '<button type="button" class="g33e-btn g33e-btn--full" data-g33e-revert>' + L('إرجاع ألوان الهوية الأصلية', 'Restore the original brand colours') + '</button>' +
      '<h3 class="g33e-gt">' + L('شكل الهيدر (على الكمبيوتر)', 'Header layout (desktop)') + '</h3>' +
      [['', L('القائمة في المنتصف', 'Menu in the middle')], ['end', L('القائمة بجانب زر اللغة', 'Menu next to the language button')], ['start', L('القائمة بجانب الشعار', 'Menu next to the logo')]].map(function (o) {
        return '<label class="g33e-radio"><input type="radio" name="g33e-hdr" data-theme="header" value="' + o[0] + '"' + ((site().header || '') === o[0] ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>';
      }).join('') + '<p class="g33e-foot">' + L('الشعار يبقى على اليسار باللغتين.', 'The logo stays on the left in both languages.') + '</p></div>';
    openPanel(h); checkTheme();
  }
  function checkTheme() {
    var hint = panel.querySelector('[data-hint=theme]'), ok = themeOk();
    panel.querySelectorAll('.g33e-color').forEach(function (f) { f.classList.toggle('is-bad', !ok); });
    if (hint) hint.textContent = ok ? '' : (contrast('#ffffff', tok('purple')) < 3 ? L('اللون البنفسجي فاتح جداً، والكتابة البيضاء على الأزرار لن تُقرأ؛ اختر درجة أغمق.', 'The purple is too light for the white text on buttons; pick a darker shade.') : L('لون النصوص قريب جداً من لون الخلفية؛ اختر لوناً أغمق للنصوص أو أفتح للخلفية.', 'The text colour is too close to the background; pick a darker text colour or a lighter background.'));
  }
  function setTheme(el) {
    var k = el.getAttribute('data-theme');
    if (k === 'header') { site().header = el.value; applyTheme(); refresh(); return; }
    var v = el.value.trim().toLowerCase(); if (v && v[0] !== '#') v = '#' + v;
    if (!/^#[0-9a-f]{6}$/.test(v)) return;
    var def = TOK.filter(function (x) { return x[0] === k; })[0][1];
    if (v === def) delete site().theme[k]; else site().theme[k] = v;
    panel.querySelectorAll('[data-theme="' + k + '"]').forEach(function (x) { if (x !== el) x.value = v; });
    applyTheme(); checkTheme(); refresh();
  }
  function imgEls(base) { return [].filter.call(document.querySelectorAll('img[data-img]'), function (x) { return x.getAttribute('data-img') === base; }); }
  function openImage(im) {
    var base = im.getAttribute('data-img'), ov = site().images[base], els = imgEls(base);
    state.open = { kind: 'image', base: base };
    markActive(els);
    var h = head(L('تغيير صورة', 'Change image'), false) + '<div class="g33e-body">' +
      '<div class="g33e-imgprev"><img alt="" src="' + esc(im.currentSrc || im.src) + '"></div>' +
      '<label class="g33e-btn g33e-btn--p g33e-btn--full g33e-file">' + L('اختيار صورة جديدة', 'Choose a new image') + '<input type="file" accept="image/*" data-free></label>' +
      '<p class="g33e-note">' + L('تُصغَّر الصورة وتُضغط تلقائياً قبل الرفع. الأفضل صورة عرضها 1600 بكسل على الأقل وبنفس اتجاه الصورة الحالية (أفقية أو طولية)، ويجب الحفظ قبل الانتقال إلى صفحة أخرى.', 'The image is resized and compressed before upload. Best: at least 1600 px wide, in the same orientation as the current one; save before moving to another page.') + '</p>' +
      '<p class="g33e-foot" data-g33e-imgstate>' + (els.length > 1 ? L('تظهر هذه الصورة في ' + els.length + ' أماكن في هذه الصفحة، وتتغيّر في كل مكان تظهر فيه. ', 'This image appears ' + els.length + ' times on this page and changes everywhere it appears. ') : L('تتغيّر الصورة في كل مكان تظهر فيه في الموقع.', 'The image changes everywhere it appears on the site.')) + '</p>' +
      (ov ? '<button type="button" class="g33e-btn g33e-btn--full" data-g33e-revert>' + L('إرجاع الصورة الأصلية', 'Restore the original image') + '</button>' : '') + '</div>';
    openPanel(h); keepInView(im);
  }
  // WebP when the browser can encode it (Chrome, Edge, Firefox); JPEG otherwise (Safari on Mac, iPhone and iPad).
  var IMG_WEBP = (function () { try { var c = document.createElement('canvas'); c.width = c.height = 1; return c.toDataURL('image/webp').indexOf('data:image/webp') === 0; } catch (e) { return false; } })();
  function pickImage(inp) {
    var file = inp.files && inp.files[0], base = state.open.base, info = panel.querySelector('[data-g33e-imgstate]');
    if (!file) return;
    if (!/^image\//.test(file.type) || file.size > 40e6) { info.textContent = L('يُرجى اختيار ملف صورة.', 'Please choose an image file.'); return; }
    info.textContent = L('جارٍ تجهيز الصورة…', 'Preparing the image…');
    var url = URL.createObjectURL(file), pic = new Image();
    pic.onload = function () {
      var W = pic.naturalWidth, H = pic.naturalHeight, widths = [480, 800, 1200, 1600].filter(function (w) { return w <= W; });
      if (!widths.length) widths = [W];
      var slug = base.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(-50) + '-' + Date.now().toString(36), done = 0, out = {}, big, failed = false;
      var ext = IMG_WEBP ? 'webp' : 'jpg', mime = IMG_WEBP ? 'image/webp' : 'image/jpeg';
      widths.forEach(function (w) {
        var c = document.createElement('canvas'); c.width = w; c.height = Math.round(H * w / W);
        var x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
        if (!IMG_WEBP) { x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); } // JPEG has no transparency
        x.drawImage(pic, 0, 0, c.width, c.height);
        c.toBlob(function (blob) {
          if (failed) return;
          if (!blob || blob.type !== mime) { failed = true; info.textContent = L('تعذّر تجهيز الصورة في هذا المتصفح. يُرجى المحاولة بصورة أخرى أو من متصفح آخر.', 'The image could not be prepared in this browser. Please try another image or another browser.'); return; }
          if (w === widths[widths.length - 1]) big = blob;
          var rd = new FileReader();
          rd.onload = function () {
            out['public/images/uploads/' + slug + '-' + w + '.' + ext] = String(rd.result).split(',')[1];
            if (++done < widths.length) return;
            var ov = site().images[base];
            if (ov) Object.keys(uploads).forEach(function (p) { if (p.indexOf('public/images/' + ov.base + '-') === 0) delete uploads[p]; });
            Object.keys(out).forEach(function (p) { uploads[p] = out[p]; });
            site().images[base] = { base: 'uploads/' + slug, widths: widths, w: W, h: H };
            if (ext === 'jpg') site().images[base].ext = 'jpg';
            var src = URL.createObjectURL(big);
            imgEls(base).forEach(function (im) { if (!im.dataset.g33eSrc) { im.dataset.g33eSrc = im.src; im.dataset.g33eSrcset = im.srcset; } im.srcset = ''; im.src = src; });
            var pv = panel.querySelector('.g33e-imgprev img'); if (pv) pv.src = src;
            info.textContent = L('جاهزة. اضغط «حفظ ونشر» لرفعها.', 'Ready. Press "Save and publish" to upload it.');
            URL.revokeObjectURL(url); refresh();
          };
          rd.readAsDataURL(blob);
        }, mime, IMG_WEBP ? 0.82 : 0.85);
      });
    };
    pic.onerror = function () { info.textContent = L('تعذّر فتح الصورة.', 'The image could not be opened.'); };
    pic.src = url;
  }

  // ---------- interface ----------
  var BLK = '<svg viewBox="0 0 220.8 214.2" aria-hidden="true"><path d="M90.7 214.2H0v-88L130.1 0h90.7v88z"/></svg>';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var bar, panel, statusEl, saveBtn, undoBtn, viewBtn;
  function build() {
    document.documentElement.classList.add('g33-edit');
    bar = document.createElement('div');
    bar.className = 'g33e-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', L('وضع التعديل', 'Edit mode')); bar.dir = AR ? 'rtl' : 'ltr';
    bar.innerHTML = '<span class="g33e-mk">' + BLK + '</span><b class="g33e-title">' + L('وضع التعديل', 'Edit mode') + '</b><span class="g33e-status" aria-live="polite"></span><span class="g33e-sp"></span>' +
      '<button type="button" class="g33e-btn" data-a="all">' + L('كل البيانات', 'All data') + '</button>' +
      '<a class="g33e-btn g33e-lang" data-a="lang" href="#">' + L('English', 'العربية') + '</a>' +
      '<button type="button" class="g33e-btn" data-a="view">' + L('معاينة كزائر', 'View as visitor') + '</button>' +
      '<button type="button" class="g33e-btn" data-a="undo">' + L('تراجع', 'Undo') + '</button>' +
      '<button type="button" class="g33e-btn g33e-btn--p" data-a="save">' + L('حفظ ونشر', 'Save and publish') + '</button>';
    document.body.appendChild(bar);
    statusEl = bar.querySelector('.g33e-status'); saveBtn = bar.querySelector('[data-a=save]'); undoBtn = bar.querySelector('[data-a=undo]'); viewBtn = bar.querySelector('[data-a=view]');
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'lang') { e.preventDefault(); var sw = document.querySelector('.lang-switch'); location.href = sw ? sw.getAttribute('href') : (AR ? '/en/' : '/ar/'); return; }
      if (a === 'all') openIndex();
      if (a === 'view') toggleView();
      if (a === 'undo') undo(b);
      if (a === 'save') save();
    });
    panel = document.createElement('aside');
    panel.className = 'g33e-panel'; panel.dir = AR ? 'rtl' : 'ltr'; panel.setAttribute('data-lenis-prevent', ''); panel.setAttribute('aria-hidden', 'true');
    document.body.appendChild(panel);
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-g33e-go],[data-g33e-close],[data-g33e-back],[data-g33e-logout],[data-g33e-quote],[data-g33e-revert],[data-g33e-theme]'); if (!b) return;
      if (b.hasAttribute('data-g33e-theme')) return openTheme();
      if (b.hasAttribute('data-g33e-close')) closePanel();
      if (b.hasAttribute('data-g33e-back')) openIndex();
      if (b.hasAttribute('data-g33e-go')) { var p = parseKey(b.getAttribute('data-g33e-go')); openItem(p[0], p[1]); }
      if (b.hasAttribute('data-g33e-logout')) { store.del(KEY); location.href = '/login/?out=1'; }
      if (b.hasAttribute('data-g33e-quote')) toggleQuote(b);
      if (b.hasAttribute('data-g33e-revert')) revertFree();
    });
    panel.addEventListener('input', onInput);
    panel.addEventListener('change', onInput);
    document.addEventListener('click', function (e) {
      if (state.preview || !state.data || !e.target.closest) return;
      if (e.target.closest('.g33e-panel,.g33e-bar')) return;
      if (e.target.closest('[data-g33e-heroimg]')) { e.preventDefault(); e.stopPropagation(); var pi = document.querySelector('[data-hero] img[data-img]'); if (pi) openImage(pi); return; }
      var mv = e.target.closest('[data-g33e-move]');
      if (mv) { e.preventDefault(); e.stopPropagation(); moveSection(mv.closest('[data-sec]'), +mv.getAttribute('data-g33e-move')); return; }
      if (e.target.closest('.g33e-sectools')) return; // the background list works by itself
      var sb = e.target.closest('[data-g33e-sec]');
      if (sb) { e.preventDefault(); e.stopPropagation(); toggleSection(sb.getAttribute('data-g33e-sec')); return; }
      var free = !!state.data.files.site;
      var tx = free && e.target.closest('[data-t]');
      if (tx) { e.preventDefault(); e.stopPropagation(); openText(tx); return; }
      // A photo may sit under a card's link layer: look through the layers at the pointer.
      var im = free && (e.target.closest('img[data-img]') || (document.elementsFromPoint ? document.elementsFromPoint(e.clientX, e.clientY) : []).filter(function (x) { return x.matches && x.matches('img[data-img]'); })[0]);
      if (im) { e.preventDefault(); e.stopPropagation(); openImage(im); return; }
      var el = e.target.closest('[data-cms]');
      if (el) { e.preventDefault(); e.stopPropagation(); var p = parseKey(el.getAttribute('data-cms')); openItem(p[0], p[1], e.target); }
    }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('is-open')) closePanel(); });
    // Keep Ask Gate above the bar (the bar wraps to two rows on phones).
    var lift = function () { var r = bar.getBoundingClientRect(); document.documentElement.style.setProperty('--g33e-lift', Math.round(innerHeight - r.top + 20) + 'px'); };
    lift(); addEventListener('resize', lift);
    window.addEventListener('beforeunload', function (e) {
      if (state.data && countChanges()) store.set(DRAFT, { head: state.data.head, files: draftFiles() });
      if (Object.keys(uploads).length && !state.saving) { e.preventDefault(); e.returnValue = ''; } // new photos live only on this page until saved
    });
  }
  // Texts changed in one language while the matching text in the other language was left as it was.
  function oneSided() {
    var sd = state.data.files.site, so = state.orig.files.site; if (!sd || !so || typeof PAIRS === 'undefined') return 0;
    var n = 0;
    ['en', 'ar'].forEach(function (l) {
      var o = l === 'en' ? 'ar' : 'en';
      Object.keys(sd.text[l]).forEach(function (k) {
        if (sd.text[l][k] === so.text[l][k]) return;
        var k2 = PAIRS[l] && PAIRS[l][k]; if (!k2) return;
        if (sd.text[o][k2] === so.text[o][k2]) n++;
      });
    });
    return n;
  }
  function setStatus(t, kind) { statusEl.textContent = t; statusEl.className = 'g33e-status' + (kind ? ' is-' + kind : ''); }
  function refresh() {
    var n = countChanges();
    var one = n ? oneSided() : 0;
    if (!state.saving) setStatus((n ? (AR ? (n === 1 ? 'تعديل واحد لم يُحفظ' : n === 2 ? 'تعديلان لم يُحفظا' : n + ' تعديلات لم تُحفظ') : n + (n === 1 ? ' unsaved change' : ' unsaved changes')) : L('لا توجد تعديلات غير محفوظة', 'No unsaved changes')) +
      (one ? L(' · ' + one + ' نص معدّل بلغة واحدة فقط', ' · ' + one + ' text(s) changed in one language only') : ''), one ? 'warn' : '');
    saveBtn.disabled = !n || state.saving || !!panel.querySelector('.is-bad') || (state.data.files.site && state.data.files.site.theme && !themeOk());
    undoBtn.disabled = !n || state.saving;
    if (n) store.set(DRAFT, { head: state.data.head, files: draftFiles() }); else store.del(DRAFT);
  }
  function openPanel(html) {
    panel.innerHTML = html; panel.classList.add('is-open'); panel.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('g33e-open');
    var f = panel.querySelector('input,textarea,button'); if (f) f.focus({ preventScroll: true });
  }
  function closePanel() {
    panel.classList.remove('is-open'); panel.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('g33e-open');
    document.querySelectorAll('.g33e-active').forEach(function (x) { x.classList.remove('g33e-active'); }); state.open = null;
  }
  var head = function (title, back) {
    return '<div class="g33e-ph">' + (back ? '<button type="button" class="g33e-icon" data-g33e-back aria-label="' + L('رجوع', 'Back') + '">' + (AR ? '→' : '←') + '</button>' : '<span class="g33e-mk">' + BLK + '</span>') +
      '<h2>' + esc(title) + '</h2><button type="button" class="g33e-icon" data-g33e-close aria-label="' + L('إغلاق', 'Close') + '">×</button></div>';
  };
  function openIndex() {
    var h = head(L('كل البيانات', 'All data')) + '<div class="g33e-body">';
    GROUPS().forEach(function (g) {
      h += '<h3 class="g33e-gt">' + esc(g.t) + '</h3><ul class="g33e-list">';
      g.items.forEach(function (it) {
        var obj = at(state.data.files[it[0]], it[1]), f = form(it[0], it[1], obj), k = keyOf(it[0], it[1]);
        var dirty = JSON.stringify(obj) !== JSON.stringify(at(state.orig.files[it[0]], it[1]));
        var flag = it[0] === 'testimonials' && obj.sample ? '<span class="g33e-flag">' + L('مخفي', 'Hidden') + '</span>' : '';
        h += '<li><button type="button" data-g33e-go="' + k + '"><span>' + esc(f.title) + '</span>' + flag + (dirty ? '<i class="g33e-dot" title="' + L('معدَّل', 'Edited') + '"></i>' : '') + '</button></li>';
      });
      h += '</ul>';
    });
    if (state.data.files.site) {
      var sd = state.data.files.site, nt = Object.keys(sd.text.ar).length + Object.keys(sd.text.en).length;
      h += '<h3 class="g33e-gt">' + L('النصوص والصور والأقسام', 'Texts, images and sections') + '</h3><p class="g33e-note">' +
        L('اضغط على أي نص أو صورة في الصفحة لتعديلها، واستخدم زر «إخفاء القسم» أعلى كل قسم. للانتقال بين الصفحات استخدم «معاينة كزائر».', 'Click any text or image on the page to edit it, and use "Hide section" at the top of each section. To move between pages, use "View as visitor".') +
        '</p><ul class="g33e-list"><li><button type="button" data-g33e-theme><span>' + L('ألوان الموقع وشكل الهيدر', 'Site colours and header') + '</span>' + (Object.keys(sd.theme || {}).length || sd.header ? '<i class="g33e-dot"></i>' : '') + '</button></li></ul>' +
        '<p class="g33e-foot">' + L('نصوص معدّلة: ', 'Edited texts: ') + nt + ' · ' + L('صور مستبدلة: ', 'Replaced images: ') + Object.keys(sd.images).length + ' · ' + L('أقسام مخفية: ', 'Hidden sections: ') + sd.hidden.length + '</p>';
    }
    h += '<p class="g33e-who">' + esc(auth.name || auth.email || '') + ' · <button type="button" class="g33e-link" data-g33e-logout>' + L('تسجيل الخروج', 'Sign out') + '</button></p></div>';
    openPanel(h);
  }
  function openItem(file, path, near) {
    var obj = at(state.data.files[file], path), f = form(file, path, obj); if (!f) return;
    state.open = { file: file, path: path, f: f };
    document.querySelectorAll('.g33e-active').forEach(function (x) { x.classList.remove('g33e-active'); });
    document.querySelectorAll('[data-cms="' + keyOf(file, path) + '"]').forEach(function (x) { x.classList.add('g33e-active'); });
    var h = head(f.title, true) + '<div class="g33e-body">' + (f.note ? '<p class="g33e-note">' + esc(f.note) + '</p>' : '');
    f.fields.forEach(function (fd) {
      var v = obj[fd.k], id = 'g33e-' + fd.k;
      if (fd.type === 'bool') {
        h += '<label class="g33e-switch"><input type="checkbox" data-k="' + fd.k + '"' + (v ? ' checked' : '') + '><span class="g33e-sw" aria-hidden="true"></span><span>' + esc(fd.l) + '</span></label>';
        return;
      }
      h += '<div class="g33e-field"><label for="' + id + '">' + esc(fd.l) + '</label>';
      if (fd.type === 'price') {
        var q = v === 'quote';
        h += '<input id="' + id + '" data-k="' + fd.k + '" dir="ltr" inputmode="numeric" value="' + esc(q ? '' : v) + '"' + (q ? ' disabled' : '') + '>' +
          '<label class="g33e-switch g33e-switch--sm"><input type="checkbox" data-g33e-quote="' + fd.k + '"' + (q ? ' checked' : '') + '><span class="g33e-sw" aria-hidden="true"></span><span>' + L('عرض «حسب نطاق المشروع» بدلاً من السعر', 'Show "Quoted per project" instead of a price') + '</span></label>';
      } else if (fd.type === 'area') {
        h += '<textarea id="' + id + '" data-k="' + fd.k + '" dir="' + fd.dir + '" rows="5">' + esc(v) + '</textarea>';
      } else if (fd.type === 'lines') {
        h += '<textarea id="' + id + '" data-k="' + fd.k + '" data-lines dir="' + fd.dir + '" rows="' + Math.max(3, v.length + 1) + '">' + esc(v.join('\n')) + '</textarea>';
      } else {
        h += '<input id="' + id + '" data-k="' + fd.k + '" dir="' + (fd.dir || (AR ? 'rtl' : 'ltr')) + '"' + (fd.type === 'money' || fd.type === 'int' || fd.type === 'year' ? ' inputmode="numeric"' : '') + ' value="' + esc(v) + '">';
      }
      h += '<small class="g33e-hint" data-hint="' + fd.k + '">' + (HINT[fd.type] ? esc(HINT[fd.type]) : '') + '</small></div>';
    });
    var any = document.querySelector('[data-cms="' + keyOf(file, path) + '"]');
    h += '<p class="g33e-foot">' + (any ? L('تظهر التعديلات على الصفحة فور كتابتها، ', 'Changes appear on the page as they are typed; ') : L('تظهر هذه البيانات في صفحات أخرى أو ضمن النصوص، ', 'this data appears on other pages or within text; ')) +
      L('وتكتمل بعض التفاصيل بعد النشر.', 'some details are completed after publishing.') + '</p></div>';
    openPanel(h);
    if (any) {
      var r = (near && near.getBoundingClientRect ? near : any).getBoundingClientRect(), phone = innerWidth <= 760;
      // Phones: the panel is a sheet over the lower part, so the item moves just under the header, where it stays in view.
      if (phone) { if (r.top < 70 || r.top > innerHeight * 0.36 - 40) window.scrollTo({ top: Math.max(0, r.top + scrollY - 80), behavior: 'smooth' }); }
      else if (r.top < 0 || r.bottom > innerHeight) any.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }
  function toggleQuote(cb) {
    var k = cb.getAttribute('data-g33e-quote'), inp = panel.querySelector('input[data-k="' + k + '"]');
    if (cb.checked) { inp.dataset.prev = inp.value; inp.value = ''; inp.disabled = true; set(k, 'quote', inp); }
    else { inp.disabled = false; inp.value = inp.dataset.prev || (at(state.orig.files[state.open.file], state.open.path)[k] !== 'quote' ? at(state.orig.files[state.open.file], state.open.path)[k] : ''); set(k, inp.value.trim(), inp); inp.focus(); }
  }
  function onInput(e) {
    var el = e.target;
    if (state.open && state.open.kind === 'text' && el.hasAttribute('data-free-hide')) {
      [[LANG, state.open.key], [OTHER, state.open.key2]].forEach(function (x) {
        if (!x[1]) return;
        var hl = site().hideText[x[0]], hi = hl.indexOf(x[1]);
        if (el.checked && hi < 0) hl.push(x[1]); if (!el.checked && hi > -1) hl.splice(hi, 1);
      });
      applyHiddenText(); refresh(); return;
    }
    if (state.open && state.open.kind === 'theme' && el.hasAttribute('data-theme')) return setTheme(el);
    if (state.open && state.open.kind === 'text' && el.hasAttribute('data-free2')) return setText2(el);
    if (state.open && state.open.kind === 'text' && el.hasAttribute('data-free')) return setText(el);
    if (state.open && state.open.kind === 'image' && el.hasAttribute('data-free') && e.type === 'change') return pickImage(el);
    if (!state.open || !el.hasAttribute('data-k')) return;
    var k = el.getAttribute('data-k'), v;
    if (el.type === 'checkbox') v = el.checked;
    else if (el.hasAttribute('data-lines')) v = el.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    else v = el.value.trim();
    set(k, v, el);
  }
  function set(k, v, el) {
    var o = at(state.data.files[state.open.file], state.open.path);
    var fd = state.open.f.fields.filter(function (x) { return x.k === k; })[0] || {};
    var ok = !RULE[fd.type] || RULE[fd.type](v);
    var wrap = el.closest('.g33e-field'); if (wrap) wrap.classList.toggle('is-bad', !ok);
    o[k] = v;
    if (ok) preview(state.open.file, state.open.path, k);
    refresh();
  }
  function toggleView() {
    state.preview = !state.preview;
    document.documentElement.classList.toggle('g33e-viewing', state.preview);
    viewBtn.textContent = state.preview ? L('العودة إلى التعديل', 'Back to editing') : L('معاينة كزائر', 'View as visitor');
    if (state.preview) closePanel();
  }
  var undoTimer;
  function undo(b) {
    if (!b.classList.contains('is-confirm')) {
      b.classList.add('is-confirm'); b.textContent = L('تأكيد التراجع', 'Confirm undo');
      clearTimeout(undoTimer); undoTimer = setTimeout(function () { b.classList.remove('is-confirm'); b.textContent = L('تراجع', 'Undo'); }, 3500);
      return;
    }
    store.del(DRAFT); location.reload();
  }
  function save() {
    var files = changedFiles(); if (!Object.keys(files).length && !Object.keys(uploads).length) return;
    if (panel.querySelector('.is-bad')) { setStatus(L('يوجد حقل بصيغة غير صحيحة', 'A field has an invalid format'), 'bad'); return; }
    state.saving = true; saveBtn.disabled = undoBtn.disabled = true; setStatus(L('جارٍ الحفظ…', 'Saving…'));
    var ups = Object.keys(uploads).map(function (p) { return { path: p, data: uploads[p] }; });
    api('/save', { base: state.data.head, files: files, uploads: ups }).then(function (r) {
      state.saving = false;
      if (r.status === 401) return signedOut();
      if (r.status === 409) { setStatus(L('عُدّلت البيانات من جهة أخرى. التعديلات محفوظة على هذا الجهاز؛ يُرجى تحديث الصفحة والمحاولة مجدداً.', 'The data was changed elsewhere. The edits are kept on this device; please reload the page and try again.'), 'bad'); store.set(DRAFT, { head: '', files: files }); refresh(); return; }
      if (r.status === 422) { setStatus(L('يوجد حقل بصيغة غير صحيحة', 'A field has an invalid format') + (r.problems ? ' (' + r.problems[0] + ')' : ''), 'bad'); refresh(); return; }
      if (!r.ok) { setStatus(L('تعذّر الحفظ حالياً. التعديلات ما زالت محفوظة على هذا الجهاز.', 'Saving is not possible right now. The edits are still kept on this device.'), 'bad'); refresh(); return; }
      state.orig = clone(state.data); state.data.head = r.commit; store.del(DRAFT); uploads = {};
      refresh(); saveBtn.disabled = true;
      setStatus(L('تم الحفظ. جارٍ تحديث الموقع (نحو دقيقة)…', 'Saved. Updating the site (about a minute)…'), 'busy');
      waitLive(r.commit, 0);
    }).catch(function () { state.saving = false; setStatus(L('لا يوجد اتصال. التعديلات ما زالت محفوظة على هذا الجهاز.', 'No connection. The edits are still kept on this device.'), 'bad'); refresh(); });
  }
  function waitLive(sha, n) {
    if (n > 40) { setStatus(L('تم الحفظ. يستغرق النشر وقتاً أطول من المعتاد، وسيظهر خلال دقائق.', 'Saved. Publishing is taking longer than usual and will appear within minutes.'), 'ok'); return; }
    setTimeout(function () {
      fetch('/cms-version.txt?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
        if (t.trim() === sha) setStatus(L('تم النشر ✓ الموقع محدَّث للزوار', 'Published ✓ The site is updated for visitors'), 'ok');
        else waitLive(sha, n + 1);
      }).catch(function () { waitLive(sha, n + 1); });
    }, n ? 8000 : 20000);
  }
  function signedOut() { store.del(KEY); location.href = '/login/?expired=1&next=' + encodeURIComponent(location.pathname); }

  // ---------- start ----------
  function start() {
    build(); setStatus(L('جارٍ التحميل…', 'Loading…'), 'busy'); saveBtn.disabled = undoBtn.disabled = true;
    api('/data').then(function (r) {
      if (r.status === 401) return signedOut();
      if (!r.files) { setStatus(L('تعذّر تحميل البيانات. يُرجى تحديث الصفحة.', 'The data could not be loaded. Please reload the page.'), 'bad'); return; }
      state.orig = { head: r.head, files: r.files }; state.data = clone(state.orig);
      var d = store.get(DRAFT);
      if (d && d.files) Object.keys(d.files).forEach(function (f) { if (state.data.files[f]) state.data.files[f] = d.files[f]; });
      previewAll(); initFree(); refresh();
    }).catch(function () { setStatus(L('تعذّر الاتصال بلوحة التحكم.', 'The dashboard cannot be reached.'), 'bad'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
