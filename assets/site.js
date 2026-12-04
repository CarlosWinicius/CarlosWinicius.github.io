// Wita — tema claro/escuro, menu móvel e palco interativo do hero
(function () {
  var root = document.documentElement;
  var themeBtn = document.querySelector('[data-theme-toggle]');
  if (themeBtn) {
    var sync = function () {
      var dark = root.getAttribute('data-theme') === 'dark';
      themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', dark ? 'Usar tema claro' : 'Usar tema escuro');
    };
    sync();
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('wita-theme', next); } catch (e) {}
      sync();
    });
  }

  var navBtn = document.querySelector('[data-nav-toggle]');
  var nav = document.getElementById('site-nav');
  if (navBtn && nav) {
    var close = function () {
      nav.classList.remove('is-open');
      navBtn.setAttribute('aria-expanded', 'false');
    };
    navBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      navBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  var year = document.querySelectorAll('[data-year]');
  for (var i = 0; i < year.length; i++) year[i].textContent = new Date().getFullYear();

  // Palco interativo do hero (3 abas + 3 contatos clicáveis)
  var stage = document.querySelector('[data-hero-stage]');
  if (stage) {
    var tabs = stage.querySelectorAll('[data-stage-tab]');
    var panels = stage.querySelectorAll('[data-stage-panel]');
    var setTab = function (key) {
      for (var t = 0; t < tabs.length; t++) {
        var active = tabs[t].getAttribute('data-stage-tab') === key;
        tabs[t].classList.toggle('is-active', active);
        tabs[t].setAttribute('aria-selected', active ? 'true' : 'false');
        tabs[t].setAttribute('tabindex', active ? '0' : '-1');
      }
      for (var p = 0; p < panels.length; p++) {
        panels[p].hidden = panels[p].getAttribute('data-stage-panel') !== key;
      }
    };
    for (var t = 0; t < tabs.length; t++) {
      tabs[t].addEventListener('click', function () {
        setTab(this.getAttribute('data-stage-tab'));
      });
    }

    var contacts = [
      {
        name: 'Marina Costa',
        meta: 'Pós-venda · Etapa: Em atendimento',
        action: 'Assumir conversa',
        intent: 'Remarcar horário',
        data: 'Após 15h',
        reason: 'Solicitou equipe',
        msgIn: 'Preciso alterar o horário de amanhã para depois das 15h.',
        inTime: '09:12',
        msgOut: 'Olá! Sou a assistente virtual. Já anotei sua preferência e encaminhei à equipe.',
        outTime: 'Assistente virtual · 09:13'
      },
      {
        name: 'Rafael Nunes',
        meta: 'Comercial · Etapa: Triagem',
        action: 'Ver no Quadro',
        intent: 'Cotação para equipe',
        data: '6 atendentes no mesmo número',
        reason: 'Em triagem pela IA',
        msgIn: 'Vocês atendem equipe com 6 pessoas no mesmo número?',
        inTime: '09:06',
        msgOut: 'Sim! Todos atendem no mesmo número pela API oficial, com histórico unificado.',
        outTime: 'Assistente virtual · 09:08'
      },
      {
        name: 'Carla Mendes',
        meta: 'Agenda · Etapa: Retorno agendado',
        action: 'Lembrete 24h ativo',
        intent: 'Confirmar consulta',
        data: 'Quinta às 14h',
        reason: 'Retorno agendado',
        msgIn: 'Pode confirmar minha consulta de quinta às 14h?',
        inTime: '08:43',
        msgOut: 'Confirmado! Deixei agendado no Quadro com lembrete automático 24h antes.',
        outTime: 'Equipe · 08:45'
      }
    ];

    var contactBtns = stage.querySelectorAll('[data-stage-contact]');
    var bindText = function (sel, val) {
      var node = stage.querySelector(sel);
      if (node) node.textContent = val;
    };
    for (var c = 0; c < contactBtns.length; c++) {
      contactBtns[c].addEventListener('click', function () {
        var idx = parseInt(this.getAttribute('data-stage-contact'), 10);
        var item = contacts[idx];
        if (!item) return;
        for (var j = 0; j < contactBtns.length; j++) {
          var isCur = j === idx;
          contactBtns[j].classList.toggle('is-active', isCur);
          contactBtns[j].setAttribute('aria-selected', isCur ? 'true' : 'false');
        }
        bindText('[data-c-name]', item.name);
        bindText('[data-c-meta]', item.meta);
        bindText('[data-c-action]', item.action);
        bindText('[data-c-intent]', item.intent);
        bindText('[data-c-data]', item.data);
        bindText('[data-c-reason]', item.reason);
        bindText('[data-c-in]', item.msgIn);
        bindText('[data-c-in-time]', item.inTime);
        bindText('[data-c-out]', item.msgOut);
        bindText('[data-c-out-time]', item.outTime);
      });
    }
  }

  // Mantém o botão flutuante discreto enquanto o CTA principal do hero estiver visível
  var hero = document.querySelector('.hero');
  if (hero && 'IntersectionObserver' in window) {
    var syncFab = function (heroVisible) {
      var fab = document.querySelector('.wc-fab');
      if (fab) fab.classList.toggle('is-hidden-hero', heroVisible);
    };
    var io = new IntersectionObserver(function (entries) {
      if (entries[0]) syncFab(entries[0].isIntersecting);
    }, { threshold: 0.25 });
    io.observe(hero);
  }
})();
