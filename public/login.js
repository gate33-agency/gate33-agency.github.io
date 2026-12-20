// Sign-in page for edit mode (served as a file so the site security policy needs no inline scripts).
(function () {
  var T = {
    ar: { title: 'لوحة التحكم', sub: 'تعديل الأسعار وآراء العملاء والمشاريع مباشرةً على الموقع، مع تحديثه خلال دقيقة.', email: 'البريد الإلكتروني', password: 'كلمة المرور', show: 'إظهار كلمة المرور', hide: 'إخفاء كلمة المرور', go: 'تسجيل الدخول', wait: 'جارٍ تسجيل الدخول…',
      open: 'فتح الموقع في وضع التعديل', out: 'تسجيل الخروج', help: 'لاستعادة كلمة المرور، يُرجى التواصل مع مسؤول الموقع.', bad: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.', locked: 'تجاوزت المحاولات الحد المسموح. يُرجى المحاولة بعد عشر دقائق.',
      net: 'لا يوجد اتصال. يُرجى المحاولة مجدداً.', off: 'لوحة التحكم غير متاحة حالياً.', expired: 'انتهت الجلسة. يُرجى تسجيل الدخول مجدداً.', bye: 'تم تسجيل الخروج.', ok: 'تم تسجيل الدخول. جارٍ فتح الموقع…', fill: 'يُرجى إدخال البريد الإلكتروني وكلمة المرور.' },
    en: { title: 'Dashboard', sub: 'Edit prices, client testimonials and projects directly on the site, with updates live within a minute.', email: 'Email', password: 'Password', show: 'Show password', hide: 'Hide password', go: 'Sign in', wait: 'Signing in…',
      open: 'Open the site in edit mode', out: 'Sign out', help: 'To reset your password, contact the site administrator.', bad: 'The email address or password is incorrect.', locked: 'Too many attempts. Try again in ten minutes.',
      net: 'No connection. Please try again.', off: 'The dashboard is not available yet.', expired: 'Your session has ended. Please sign in again.', bye: 'You have signed out.', ok: 'Signed in. Opening the site…', fill: 'Please enter your email address and password.' },
  };
  var q = new URLSearchParams(location.search), lang = q.get('lang') === 'en' ? 'en' : 'ar';
  var main = document.querySelector('main'), API = main.getAttribute('data-api'), msg = document.querySelector('.msg'), form = document.querySelector('form'), go = document.querySelector('.go');
  var say = function (k, kind) { msg.textContent = k ? T[lang][k] : ''; msg.className = 'msg' + (kind ? ' is-' + kind : ''); msg.dataset.k = k || ''; };
  var next = function () { var n = q.get('next') || ''; return /^\/(ar|en)\/[\w\-\/]*$/.test(n) ? n : '/' + lang + '/'; };
  function apply() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = T[lang].title + ' · Gate33';
    document.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = T[lang][e.getAttribute('data-t')]; });
    document.querySelector('[data-lang]').textContent = lang === 'ar' ? 'English' : 'العربية';
    document.querySelector('[data-open]').setAttribute('href', next());
    if (msg.dataset.k) say(msg.dataset.k, msg.className.replace('msg', '').replace(' is-', '').trim());
  }
  var eye = document.querySelector('[data-eye]'), pwi = document.getElementById('password');
  var eyeLabel = function () { eye.setAttribute('aria-label', T[lang][pwi.type === 'password' ? 'show' : 'hide']); };
  eye.addEventListener('click', function () { var show = pwi.type === 'password'; pwi.type = show ? 'text' : 'password'; eye.setAttribute('aria-pressed', show ? 'true' : 'false'); eyeLabel(); pwi.focus(); });
  document.querySelector('[data-lang]').addEventListener('click', function () { setTimeout(eyeLabel); });
  document.querySelector('[data-lang]').addEventListener('click', function () { lang = lang === 'ar' ? 'en' : 'ar'; apply(); });
  var s = null; try { s = JSON.parse(localStorage.getItem('g33cms') || 'null'); } catch (e) {}
  if (s && s.exp > Date.now()) document.body.classList.add('is-in');
  document.querySelector('[data-out]').addEventListener('click', function () { try { localStorage.removeItem('g33cms'); } catch (e) {} document.body.classList.remove('is-in'); say('bye', 'ok'); });
  if (q.get('expired')) say('expired', 'bad'); else if (q.get('out')) say('bye', 'ok');
  if (!API) { say('off'); go.disabled = true; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!API) return;
    var email = form.email.value.trim(), password = form.password.value;
    if (!email || !password) { say('fill', 'bad'); return; }
    go.disabled = true; go.textContent = T[lang].wait; say('');
    fetch(API + '/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: email, password: password }) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); })
      .then(function (r) {
        if (r.token) {
          try { localStorage.setItem('g33cms', JSON.stringify({ token: r.token, exp: r.exp, name: r.name, email: r.email })); } catch (e) {}
          say('ok', 'ok'); location.href = next(); return;
        }
        go.disabled = false; go.textContent = T[lang].go; form.password.value = '';
        say(r.status === 429 ? 'locked' : 'bad', 'bad');
      })
      .catch(function () { go.disabled = false; go.textContent = T[lang].go; say('net', 'bad'); });
  });
  apply();
})();
