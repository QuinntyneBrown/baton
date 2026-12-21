/* ds.js — behaviour for the design-system docs. No dependencies.
   - theme toggle (persisted; ?theme= forces), `t` shortcut
   - [data-token] cells show the resolved value for the current theme
   - [data-contrast="--fg|--bg"] shows the live WCAG ratio and pass/fail
   - .ds-copy buttons copy a token name or value
   - .ds-motion-demo buttons replay a transition
   - current-page highlighting in the sidebar */
(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);

  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function theme() {
    if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') return root.dataset.theme;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function apply(next, persist) {
    root.dataset.theme = next;
    if (persist) store('ds-theme', next);
    document.querySelectorAll('.ds-theme-toggle').forEach(function (b) {
      b.setAttribute('aria-pressed', next === 'dark');
      b.textContent = next === 'dark' ? '☀ Light' : '☾ Dark';
    });
    refresh();
  }

  function resolve(name, scope) {
    var value = getComputedStyle(scope || root).getPropertyValue(name).trim();
    return value;
  }

  function parseColor(text) {
    var probe = document.createElement('span');
    probe.style.color = text;
    document.body.appendChild(probe);
    var rgb = getComputedStyle(probe).color;
    probe.remove();
    var m = rgb.match(/[\d.]+/g);
    if (!m) return null;
    return { r: +m[0], g: +m[1], b: +m[2], a: m.length > 3 ? +m[3] : 1 };
  }
  function luminance(c) {
    function ch(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
  }
  function composite(fg, bg) {
    return { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 };
  }
  function ratio(fgText, bgText) {
    var fg = parseColor(fgText), bg = parseColor(bgText);
    if (!fg || !bg) return null;
    if (bg.a < 1) bg = composite(bg, { r: 255, g: 255, b: 255, a: 1 });
    fg = composite(fg, bg);
    var l1 = luminance(fg), l2 = luminance(bg);
    var light = Math.max(l1, l2), dark = Math.min(l1, l2);
    return (light + 0.05) / (dark + 0.05);
  }

  function refresh() {
    document.querySelectorAll('[data-token]').forEach(function (el) {
      var scope = el.closest('[data-theme]') || root;
      var value = resolve(el.getAttribute('data-token'), scope);
      if (el.hasAttribute('data-swatch')) { el.style.setProperty('--swatch', value); el.setAttribute('title', value); }
      else el.textContent = value || '(unset)';
    });
    document.querySelectorAll('[data-contrast]').forEach(function (el) {
      var parts = el.getAttribute('data-contrast').split('|');
      var scope = el.closest('[data-theme]') || root;
      var fg = resolve(parts[0], scope), bg = resolve(parts[1], scope);
      var min = parseFloat(el.getAttribute('data-min') || '4.5');
      var r = ratio(fg, bg);
      if (r === null) { el.textContent = 'n/a'; return; }
      el.textContent = r.toFixed(2) + ':1';
      el.setAttribute('data-pass', r >= min ? 'true' : 'false');
      el.setAttribute('title', (r >= min ? 'Passes' : 'Fails') + ' the ' + min + ':1 minimum');
      var pair = el.closest('.ds-pair');
      if (pair) { pair.style.setProperty('--pair-fg', fg); pair.style.setProperty('--pair-bg', bg); }
    });
  }

  var requested = params.get('theme');
  apply(requested === 'dark' || requested === 'light' ? requested : (read('ds-theme') || theme()), false);

  document.addEventListener('click', function (event) {
    var toggle = event.target.closest('.ds-theme-toggle');
    if (toggle) { apply(theme() === 'dark' ? 'light' : 'dark', true); return; }
    var copy = event.target.closest('.ds-copy');
    if (copy) {
      var text = copy.getAttribute('data-copy') || copy.previousElementSibling && copy.previousElementSibling.textContent || '';
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(text.trim()).catch(() => {copy.textContent = 'Select text to copy';});
      var original = copy.textContent; copy.textContent = 'Copied';
      setTimeout(function () { copy.textContent = original; }, 1200);
      return;
    }
    var run = event.target.closest('[data-motion-run]');
    if (run) {
      var demo = run.closest('.ds-motion-demo');
      demo.dataset.run = 'false';
      requestAnimationFrame(function () { requestAnimationFrame(function () { demo.dataset.run = 'true'; }); });
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 't' && !event.target.closest('[role=menu]') && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.matches('input, textarea, select')) apply(theme() === 'dark' ? 'light' : 'dark', true);
  });

  // On narrow screens collapse nav groups except the one holding the current page.
  if (matchMedia('(max-width: 63.99rem)').matches) {
    document.querySelectorAll('.ds-nav details').forEach(function (d) { d.open = false; });
  }
  var here = location.pathname.split('/').pop();
  document.querySelectorAll('.ds-nav a[href]').forEach(function (a) {
    var target = a.getAttribute('href').split('/').pop().split('#')[0];
    if (target && new URL(a.href).pathname === location.pathname) {
      a.setAttribute('aria-current', 'page');
      var group = a.closest('details'); if (group && matchMedia('(min-width:64rem)').matches) group.open = true;
    }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh); else refresh();
})();
/* Local interactions for specimens. No product requests are sent. */
document.querySelectorAll('input[data-state=mixed]').forEach(el => el.indeterminate = true);
document.addEventListener('submit', event => {
  event.preventDefault();
  const submit = event.target.querySelector('[type=submit]');
  const field = event.target.querySelector('input');
  if (!field.value.startsWith('https://')) {
    field.setAttribute('aria-invalid','true');
    field.focus();
    submit.textContent = 'Use an https:// address';
    return;
  }
  field.removeAttribute('aria-invalid');
  submit.textContent = 'Connected';
});
function toggleMenu(trigger, open) {
  const menu = document.getElementById(trigger.getAttribute('aria-controls'));
  trigger.setAttribute('aria-expanded', String(open));
  menu.hidden = !open;
  if (open) menu.querySelector('button:enabled').focus();
  else trigger.focus();
}
document.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  const parent = button.parentElement;
  const next = key => String(button.getAttribute(key) !== 'true');
  if (button.matches('[data-modal]')) {
    const panel = parent.querySelector('.kit-dialog');
    const modal = document.createElement('dialog');
    modal.className = panel.className;
    modal.innerHTML = panel.innerHTML;
    modal.querySelector('.dialog__title').removeAttribute('id');
    modal.setAttribute('aria-label', panel.querySelector('.dialog__title').textContent);
    document.body.append(modal);
    modal.addEventListener('close', () => modal.remove());
    modal.showModal();
  } else if (button.closest('dialog')) button.closest('dialog').close();
  else if (button.matches('[data-dismiss]')) button.closest('.toast,.notice').hidden = true;
  else if (button.matches('[data-reveal]')) {
    const input = parent.querySelector('input');
    input.type = input.type === 'password' ? 'text' : 'password';
    button.textContent = input.type === 'password' ? 'Show token' : 'Hide token';
  } else if (button.matches('[aria-haspopup=menu]')) toggleMenu(button,next('aria-expanded')==='true');
  else if (button.matches('[role=menuitemcheckbox]')) button.setAttribute('aria-checked',next('aria-checked'));
  else if (button.matches('[role=switch]')) button.setAttribute('aria-checked',next('aria-checked'));
  else if (button.matches('[role=tab]')) {
    parent.querySelectorAll('[role=tab]').forEach(tab => {
      tab.setAttribute('aria-selected',String(tab===button));
      tab.tabIndex = tab===button ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = tab!==button;
    });
  } else if (button.matches('[aria-pressed]:not(.ds-theme-toggle)')) {
    const pressed = next('aria-pressed');
    parent.querySelectorAll('[aria-pressed]').forEach(peer => peer.setAttribute('aria-pressed','false'));
    button.setAttribute('aria-pressed',parent.matches('[role=group]') ? 'true' : pressed);
  } else if (parent.matches('.stepper')) {
    const out = parent.querySelector('output');
    out.value = Math.max(1,Math.min(60,+out.value + (button.textContent==='+' ? 1 : -1)));
    parent.firstElementChild.disabled = out.value==='1';
    parent.lastElementChild.disabled = out.value==='60';
  } else if (button.matches('[data-code]')) {
    try {
      await navigator.clipboard.writeText(button.previousElementSibling.textContent);
      button.nextElementSibling.textContent = 'Copied';
    } catch { button.nextElementSibling.textContent = 'Select and copy the code above.'; }
  }
});
document.addEventListener('keydown', event => {
  const el = event.target;
  if (event.key==='Escape') el.closest('.help-tip')?.classList.add('dismissed');
  const menu = el.closest('.kit-menu');
  const tabs = el.closest('[role=tablist]');
  if (!menu && !tabs) return;
  if (menu && event.key==='Escape') return toggleMenu(menu.previousElementSibling,false);
  const items = Array.from((menu || tabs).querySelectorAll('button:enabled'));
  const i = items.indexOf(el);
  const dest = {ArrowLeft:i-1,ArrowUp:i-1,ArrowRight:i+1,ArrowDown:i+1,Home:0,End:items.length-1}[event.key];
  const item = dest===undefined ? (menu && event.key.length===1 && items.find(x => x.textContent.toLowerCase().startsWith(event.key.toLowerCase()))) : items[(dest+items.length)%items.length];
  if (item) { event.preventDefault(); item.focus(); if (tabs) item.click(); }
});
document.querySelectorAll('.help-tip').forEach(el => el.addEventListener('focusout',()=>el.classList.remove('dismissed')));
document.querySelectorAll('input[type="search"]').forEach(input => {
  if (!location.pathname.endsWith('/patterns/tables.html')) return;
  const scope = input.closest('.sample');
  input.addEventListener('input', () => {
    scope.querySelectorAll('tbody tr').forEach(row => {
      row.hidden = !row.textContent.toLowerCase().includes(input.value.toLowerCase());
    });
  });
});
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const sample = button.closest('.sample,.ds-themes > div');
  if (!sample) return;
  if (button.matches('[role=menuitem]')) toggleMenu(button.closest('.kit-menu').previousElementSibling,false);
  if (button.matches('.tag button')) button.closest('.tag').remove();
  if (button.matches('[aria-expanded]:not([aria-haspopup])')) {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded',String(open));
    const region = document.getElementById(button.getAttribute('aria-controls'));
    if (region) region.hidden = !open;
    const details = sample.querySelector('details');
    if (details) details.open = open;
  }
  if (button.closest('th[aria-sort]')) {
    const th = button.closest('th');
    const ascending = th.getAttribute('aria-sort') !== 'ascending';
    th.setAttribute('aria-sort',ascending ? 'ascending' : 'descending');
    button.textContent = ascending ? 'Job ↑' : 'Job ↓';
  }
  if (button.textContent === 'Clear filters') {
    const empty = button.closest('.empty');
    empty.replaceChildren(document.createTextNode('Review the draft · Running'));
    empty.setAttribute('role','status');
  }
});
