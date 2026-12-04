/* Chat da Wita no site: conversa com o assistente (RAG + IA) hospedado no Render. */
(function () {
  var API = window.WITA_API || 'https://wita.onrender.com';
  var KEY = 'wita-visitante';
  var visitor;
  try { visitor = localStorage.getItem(KEY); } catch (e) {}
  if (!visitor) {
    visitor = 'v' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    try { localStorage.setItem(KEY, visitor); } catch (e) {}
  }

  var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

  var fab = el('button', 'wc-fab');
  fab.type = 'button';
  fab.setAttribute('aria-label', 'Abrir chat com o assistente da Wita');
  fab.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span>Testar assistente</span>';

  var box = el('section', 'wc-box');
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Chat com o assistente virtual da Wita');
  var head = el('header', 'wc-head');
  var title = el('div', 'wc-title');
  title.appendChild(el('strong', '', 'Assistente virtual Wita'));
  title.appendChild(el('small', '', 'Responde com base nos documentos da empresa'));
  var close = el('button', 'wc-close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', 'Fechar chat');
  var fresh = el('button', 'wc-new', 'Nova conversa');
  fresh.type = 'button';
  head.appendChild(title); head.appendChild(fresh); head.appendChild(close);
  var log = el('div', 'wc-log');
  log.setAttribute('aria-live', 'polite');
  var chips = el('div', 'wc-chips');
  ['Como funciona o atendimento no WhatsApp?', 'Quando a conversa passa para a equipe?', 'Como o assistente consulta os documentos?'].forEach(function (q) {
    var b = el('button', 'wc-chip', q); b.type = 'button'; b.onclick = function () { send(q); }; chips.appendChild(b);
  });
  var form = el('form', 'wc-form');
  var input = el('input'); input.type = 'text'; input.maxLength = 1000; input.placeholder = 'Escreva sua pergunta'; input.setAttribute('aria-label', 'Sua mensagem');
  var go = el('button', '', 'Enviar'); go.type = 'submit';
  form.appendChild(input); form.appendChild(go);
  var note = el('p', 'wc-note', 'Demonstração com documentos fictícios. Não envie dados pessoais.');
  box.appendChild(head); box.appendChild(log); box.appendChild(chips); box.appendChild(form); box.appendChild(note);
  document.body.appendChild(fab); document.body.appendChild(box);

  var seen = {}, waiting = false, timer = null;

  function bubble(who, text) {
    var b = el('div', 'wc-msg wc-' + who);
    b.textContent = text;
    log.appendChild(b); log.scrollTop = log.scrollHeight;
    return b;
  }
  function typing(on, text) {
    var t = log.querySelector('.wc-typing');
    if (!on) { if (t) t.remove(); return; }
    if (!t) { t = el('div', 'wc-msg wc-assistente wc-typing'); log.appendChild(t); }
    t.textContent = text || 'Digitando…';
    log.scrollTop = log.scrollHeight;
  }

  function poll(silent) {
    fetch(API + '/api/publico/widget/mensagens?visitante=' + encodeURIComponent(visitor))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        (d.mensagens || []).forEach(function (m) {
          if (seen[m.id]) return;
          seen[m.id] = 1;
          if (silent || m.de === 'visitante') return;
          typing(false); bubble(m.de, m.texto); waiting = false;
        });
        if (waiting && !silent) timer = setTimeout(poll, 1500);
      })
      .catch(function () { if (waiting) timer = setTimeout(poll, 3000); });
  }

  function history() {
    fetch(API + '/api/publico/widget/mensagens?visitante=' + encodeURIComponent(visitor))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var ms = d.mensagens || [];
        ms.forEach(function (m) { seen[m.id] = 1; bubble(m.de, m.texto); });
        if (ms.length) chips.hidden = true;
      })
      .catch(function () {});
  }

  function fallback() {
    var b = bubble('assistente', 'Não consegui falar com o servidor agora. Veja a demonstração gravada do assistente:');
    var a = el('a', 'wc-link', 'Abrir a demonstração');
    a.href = 'https://www.wita.com.br/wita/'; a.target = '_blank'; a.rel = 'noopener';
    b.appendChild(document.createElement('br')); b.appendChild(a);
  }

  function send(text) {
    text = (text || '').trim();
    if (!text || waiting) return;
    chips.hidden = true;
    var mine = bubble('visitante', text);
    waiting = true;
    typing(true, 'Consultando os documentos…');
    var slow = setTimeout(function () { if (waiting) typing(true, 'Acordando o servidor (pode levar até 1 minuto na primeira vez)…'); }, 6000);
    var giveUp = setTimeout(function () { if (waiting) { waiting = false; typing(false); bubble('assistente', 'Demorei mais do que o normal. Tente novamente.'); } }, 90000);
    fetch(API + '/api/publico/widget/mensagem', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ visitante: visitor, texto: text }) })
      .then(function (r) {
        if (r.status === 429) throw new Error('Muitas mensagens em pouco tempo. Aguarde um instante.');
        if (!r.ok) throw new Error('Não consegui enviar agora. Tente de novo em instantes.');
        clearTimeout(timer); poll(false);
      })
      .catch(function (e) { clearTimeout(slow); clearTimeout(giveUp); waiting = false; typing(false); mine.classList.add('wc-erro'); if (e instanceof TypeError) fallback(); else bubble('assistente', e.message || 'Falha de conexão.'); });
  }

  function open() {
    box.hidden = false; fab.hidden = true; input.focus();
    if (!log.childNodes.length) {
      bubble('assistente', 'Olá! Sou a assistente virtual da Wita. Posso responder dúvidas com base nos documentos de demonstração e citar a fonte de cada resposta. Como posso ajudar?');
      fetch(API + '/api/publico/marca').catch(function () {}); // acorda o servidor
      history();
    }
  }
  fresh.onclick = function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    visitor = 'v' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    try { localStorage.setItem(KEY, visitor); } catch (e) {}
    seen = {}; waiting = false; clearTimeout(timer); log.textContent = ''; chips.hidden = false;
    bubble('assistente', 'Conversa reiniciada. Como posso ajudar?'); input.focus();
  };
  function shut() { box.hidden = true; fab.hidden = false; fab.focus(); }
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  fab.onclick = open;
  close.onclick = shut;
  form.onsubmit = function (e) { e.preventDefault(); var v = input.value; input.value = ''; send(v); };
  fetch(API + '/health', { mode: 'no-cors' }).catch(function () {}); // acorda o servidor (plano grátis dorme)
  document.querySelectorAll('[data-abrir-chat]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); open(); }); });
})();
