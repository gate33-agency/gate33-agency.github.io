// Makes the USERS value for the dashboard Worker, in the browser only (same format as cms-worker/hash-password.mjs).
(function () {
  var f = document.getElementById('f'), err = document.getElementById('err');
  var b64 = function (u) { var s = ''; u.forEach(function (x) { s += String.fromCharCode(x); }); return btoa(s); };
  f.addEventListener('submit', async function (ev) {
    ev.preventDefault(); err.textContent = '';
    var p = document.getElementById('p').value, p2 = document.getElementById('p2').value;
    if (p.length < 10) { err.textContent = 'Use at least 10 characters.'; return; }
    if (p !== p2) { err.textContent = 'The two passwords do not match.'; return; }
    var salt = crypto.getRandomValues(new Uint8Array(16));
    var key = await crypto.subtle.importKey('raw', new TextEncoder().encode(p), 'PBKDF2', false, ['deriveBits']);
    var bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: 100000 }, key, 256));
    var users = [{ email: document.getElementById('e').value.trim().toLowerCase(), name: document.getElementById('n').value.trim(), hash: 'pbkdf2$100000$' + b64(salt) + '$' + b64(bits) }];
    document.getElementById('p').value = document.getElementById('p2').value = '';
    document.querySelectorAll('.pw input').forEach(function (i) { i.type = 'password'; });
    document.getElementById('v').value = JSON.stringify(users);
    document.getElementById('out').hidden = false;
  });
  document.getElementById('c').addEventListener('click', function () { var v = document.getElementById('v'); v.select(); navigator.clipboard && navigator.clipboard.writeText(v.value); this.textContent = 'Copied'; });
  document.querySelectorAll('.eye').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = b.previousElementSibling, show = i.type === 'password';
      i.type = show ? 'text' : 'password';
      b.setAttribute('aria-pressed', show ? 'true' : 'false');
      b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      i.focus();
    });
  });
})();
