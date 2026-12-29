// The early access form. The words come from the page, so both languages share this file.
const form = document.getElementById('early');
const done = document.getElementById('done');
const status = document.getElementById('status');
const button = form.querySelector('button');
const words = form.dataset;
const field = (name) => form.elements.namedItem(name);
const local = ['localhost', '127.0.0.1'].includes(location.hostname);

const kind = () => form.elements.kind.value;
const showKind = () => {
  const shop = kind() === 'shop';
  for (const el of form.querySelectorAll('[data-for]')) {
    el.hidden = el.dataset.for !== (shop ? 'shop' : 'customer');
    for (const input of el.querySelectorAll('input, select')) input.disabled = el.hidden;
  }
  document.getElementById('name-label').textContent = shop ? words.owner : words.you;
};
const setError = (name, message) => {
  const box = document.getElementById(`${name}-err`);
  if (!box) return false;
  box.textContent = message;
  if (message) field(name).setAttribute('aria-invalid', 'true');
  else field(name).removeAttribute('aria-invalid');
  return true;
};
const showErrors = (names) => {
  const known = names.filter((n) => setError(n, document.getElementById(`${n}-err`)?.dataset.msg ?? ''));
  if (known.length > 0) field(known[0]).focus();
  else status.textContent = words.failed;
};

if (location.hash === '#shop') form.elements.kind.value = 'shop';
showKind();
form.addEventListener('change', (e) => { if (e.target.name === 'kind') showKind(); });
form.addEventListener('input', (e) => { if (e.target.name) setError(e.target.name, ''); });
addEventListener('hashchange', () => { if (location.hash === '#shop') { form.elements.kind.value = 'shop'; showKind(); } });

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  status.textContent = '';
  const data = Object.fromEntries(new FormData(form));
  data.consent = field('consent').checked;
  data.lang = document.documentElement.lang === 'ta' ? 'ta' : 'en';
  const missing = [...form.querySelectorAll('[required]:enabled')].filter((i) => (i.type === 'checkbox' ? !i.checked : i.value.trim() === '')).map((i) => i.name);
  if (missing.length > 0) return showErrors(missing);
  const label = button.textContent;
  button.disabled = true;
  button.textContent = words.sending;
  try {
    const res = await fetch(local ? 'http://localhost:8787/join' : words.api, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
    if (res.ok) {
      form.hidden = true;
      done.hidden = false;
      done.focus();
    } else if (res.status === 400) showErrors((await res.json()).fields);
    else status.textContent = res.status === 429 ? words.slow : words.failed;
  } catch {
    status.textContent = words.failed;
  }
  button.disabled = false;
  button.textContent = label;
});
