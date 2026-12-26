(() => {
  const API = 'https://script.google.com/macros/s/AKfycbxbK1mAH8Z6aM_xCFiPmszTtFhodnBHH7UadLYCB1Q1bUuwcBFBE87H_YbX0l8O4MNw/exec';
  const form = document.getElementById('comment-form');
  if (!form) return;
  const list = document.getElementById('comment-list');
  const status = document.getElementById('comment-status');
  const nameEl = form.elements.namedItem('name');
  const textEl = form.elements.namedItem('text');
  const hpEl = form.elements.namedItem('hp');
  const button = form.querySelector('button[type="submit"]');
  const rtf = new Intl.RelativeTimeFormat('ar-EG', { numeric: 'auto' });
  let skew = 0;

  const say = (msg, kind) => {
    status.textContent = msg;
    status.dataset.kind = kind || '';
  };

  const when = (iso) => {
    const t = Date.parse(iso);
    if (!t) return '';
    const diff = t - skew - Date.now();
    const abs = Math.abs(diff);
    if (abs < 60000) return 'دلوقتي';
    if (abs < 3600000) return rtf.format(Math.round(diff / 60000), 'minute');
    if (abs < 86400000) return rtf.format(Math.round(diff / 3600000), 'hour');
    if (abs < 604800000) return rtf.format(Math.round(diff / 86400000), 'day');
    return new Date(t - skew).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  };

  const render = (items) => {
    list.textContent = '';
    if (!items.length) {
      const empty = document.createElement('li');
      empty.className = 'comment-empty';
      empty.textContent = 'لسه مفيش تعليقات. ابدأ انت.';
      list.append(empty);
      return;
    }
    for (const item of items) {
      const row = document.createElement('li');
      row.className = item.p ? 'comment is-pinned' : 'comment';
      const head = document.createElement('p');
      head.className = 'comment-head';
      const who = document.createElement('strong');
      who.textContent = item.n;
      const time = document.createElement('time');
      time.textContent = when(item.t);
      if (item.t) time.dateTime = item.t;
      head.append(who);
      if (item.p) {
        const pin = document.createElement('span');
        pin.className = 'pin-label';
        pin.textContent = 'مثبت';
        head.append(pin);
      }
      head.append(time);
      const body = document.createElement('p');
      body.className = 'comment-body';
      body.textContent = item.c;
      row.append(head, body);
      list.append(row);
    }
  };

  const load = async () => {
    try {
      const response = await fetch(API + '?t=' + Date.now(), { mode: 'cors', cache: 'no-store' });
      const data = await response.json();
      if (!data.ok) throw new Error('bad response');
      if (data.now) {
        const measured = Date.parse(data.now) - Date.now();
        if (Number.isFinite(measured) && Math.abs(measured) > 30000) skew = measured;
      }
      render(Array.isArray(data.comments) ? data.comments : []);
    } catch (err) {
      list.textContent = '';
      const failed = document.createElement('li');
      failed.className = 'comment-empty';
      failed.textContent = 'مش عارف يحمّل التعليقات دلوقتي. اعمل تحديث للصفحة وجرّب تاني.';
      list.append(failed);
    }
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = nameEl.value.trim();
    const text = textEl.value.trim();
    if (!name || !text) {
      say('اكتب الاسم والتعليق قبل النشر.', 'err');
      (name ? textEl : nameEl).focus();
      return;
    }
    button.disabled = true;
    say('بيتم نشر التعليق…', '');
    try {
      const body = new URLSearchParams({ action: 'post', name, text, hp: hpEl.value });
      const response = await fetch(API, {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      const data = await response.json();
      if (!data.ok) throw new Error(data.error || 'failed');
      nameEl.value = '';
      textEl.value = '';
      await load();
      say('اتنشر تعليقك.', 'ok');
    } catch (err) {
      say('مش عارف ينشر التعليق دلوقتي. جرّب تاني بعد شوية.', 'err');
    } finally {
      button.disabled = false;
    }
  });

  load();
})();
