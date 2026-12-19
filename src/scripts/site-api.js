// Talks to the site API Worker (site-api/): forms → email, Ask Gate → AI. Its address comes from <html data-site-api>;
// while it is empty every caller keeps its preview behaviour. Spam check: Cloudflare Turnstile (data-ts-key), rendered
// only on pages with a form and only once the API is set; plus a hidden "website" field that people never fill in.
const d = document.documentElement;
export const API = d.dataset.siteApi || '';
const KEY = d.dataset.tsKey || '';

let tsReady = null;
function loadTurnstile() {
  if (!KEY) return Promise.resolve(null);
  if (tsReady) return tsReady;
  tsReady = new Promise((resolve) => {
    window.g33TsLoaded = () => resolve(window.turnstile);
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=g33TsLoaded';
    s.async = true; s.onerror = () => resolve(null);
    document.head.appendChild(s);
  });
  return tsReady;
}
const widgets = new WeakMap();
// Renders the (mostly invisible) Turnstile check inside the form's [data-ts] box.
export async function prepare(form) {
  if (!API || !KEY || widgets.has(form)) return;
  const box = form.querySelector('[data-ts]'); if (!box) return;
  widgets.set(form, null);
  const ts = await loadTurnstile(); if (!ts) return;
  widgets.set(form, ts.render(box, { sitekey: KEY, appearance: 'interaction-only', language: d.lang === 'ar' ? 'ar' : 'en', theme: 'dark' }));
}
async function token(form) {
  if (!KEY) return '';
  await prepare(form);
  const id = widgets.get(form); const ts = window.turnstile;
  if (id == null || !ts) return '';
  for (let i = 0; i < 40; i++) { const t = ts.getResponse(id); if (t) return t; await new Promise((r) => setTimeout(r, 250)); }
  return '';
}
// fields: [[label, value], …] exactly as the visitor sees them. Resolves true when the team has the email.
export async function sendForm(kind, form, who, fields) {
  if (!API) return false;
  const hp = form.querySelector('[name="website"]');
  const body = { form: kind, lang: d.lang === 'ar' ? 'ar' : 'en', page: location.pathname, name: who.name || '', email: who.email || '', phone: who.phone || '', fields, hp: hp ? hp.value : '', ts: await token(form) };
  try {
    const r = await fetch(`${API}/form`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const id = widgets.get(form); if (id != null && window.turnstile) window.turnstile.reset(id);
    return r.ok;
  } catch (e) { return false; }
}
// Every labelled field of a form with a value, as [label, value] pairs (radio/checkbox groups joined, hidden parts skipped).
export function answers(form, skip = []) {
  const out = []; const seen = new Set();
  form.querySelectorAll('input, select, textarea').forEach((el) => {
    if (!el.name || skip.includes(el.name) || el.name === 'website' || el.type === 'hidden' || seen.has(el.name)) return;
    if (el.closest('[hidden]')) return;
    let label = '', value = '';
    if (el.type === 'radio' || el.type === 'checkbox') {
      seen.add(el.name);
      const group = [...form.querySelectorAll(`[name="${CSS.escape(el.name)}"]`)];
      value = group.filter((g) => g.checked).map((g) => g.value).join(', ');
      const fs = el.closest('fieldset'); label = fs ? fs.querySelector('legend')?.textContent : el.closest('label')?.textContent;
      if (group.length === 1 && el.type === 'checkbox') value = el.checked ? (d.lang === 'ar' ? 'نعم' : 'Yes') : '';
    } else {
      value = el.tagName === 'SELECT' ? (el.value ? el.options[el.selectedIndex].text : '') : el.value;
      const l = el.closest('label') || form.querySelector(`label[for="${el.id}"]`);
      label = l ? (l.querySelector('.field__row')?.textContent || l.childNodes[0]?.textContent || l.textContent) : el.name;
    }
    label = (label || el.name).replace(/\s+/g, ' ').trim(); value = String(value || '').trim();
    if (value) out.push([label.slice(0, 80), value]);
  });
  return out;
}
// Ask Gate: messages = [{role:'user'|'assistant', content}]. Resolves {text, card} or null (then the built-in replies answer).
export async function askAI(messages) {
  if (!API) return null;
  try {
    const r = await fetch(`${API}/ask`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lang: d.lang === 'ar' ? 'ar' : 'en', messages }) });
    if (!r.ok) return null;
    const j = await r.json(); return j && j.text ? j : null;
  } catch (e) { return null; }
}
