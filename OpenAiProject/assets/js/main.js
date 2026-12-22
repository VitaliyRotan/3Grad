/**
 * ТройкаГрад — минимальный JS без зависимостей.
 * Функции: мобильное меню, табы, фильтры людей, аккордеон, выбор роли, форма mailto.
 */
(function () {
  'use strict';

  var header = document.querySelector('.site-header');

  /* -------------------- Header scroll -------------------- */
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 10) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* -------------------- Mobile nav -------------------- */
  var toggle = document.querySelector('.nav-toggle');
  var mobileNav = document.getElementById('mobile-nav');

  function openNav() {
    if (!toggle || !mobileNav) return;
    toggle.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Закрыть меню');
    mobileNav.classList.add('is-open');
    document.body.classList.add('nav-open');
  }

  function closeNav() {
    if (!toggle || !mobileNav) return;
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Открыть меню');
    mobileNav.classList.remove('is-open');
    document.body.classList.remove('nav-open');
  }

  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      var isOpen = toggle.classList.contains('is-open');
      if (isOpen) closeNav(); else openNav();
    });

    mobileNav.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (link) closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.classList.contains('is-open')) {
        closeNav();
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1120) closeNav();
    });
  }

  /* -------------------- Generic tabs -------------------- */
  function initTabs(root) {
    var buttons = Array.prototype.slice.call(root.querySelectorAll('[data-tab-target]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-tab-panel]'));
    if (!buttons.length || !panels.length) return;

    function activate(targetId, focusBtn) {
      buttons.forEach(function (btn) {
        var isActive = btn.getAttribute('data-tab-target') === targetId;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        btn.setAttribute('tabindex', isActive ? '0' : '-1');
        if (isActive && focusBtn) btn.focus();
      });
      panels.forEach(function (panel) {
        var isActive = panel.getAttribute('data-tab-panel') === targetId;
        panel.classList.toggle('is-active', isActive);
        if (isActive) {
          panel.removeAttribute('hidden');
        } else {
          panel.setAttribute('hidden', '');
        }
      });
    }

    buttons.forEach(function (btn, index) {
      btn.addEventListener('click', function () {
        activate(btn.getAttribute('data-tab-target'), false);
      });

      btn.addEventListener('keydown', function (e) {
        var newIndex = index;
        if (e.key === 'ArrowRight') newIndex = (index + 1) % buttons.length;
        else if (e.key === 'ArrowLeft') newIndex = (index - 1 + buttons.length) % buttons.length;
        else if (e.key === 'Home') newIndex = 0;
        else if (e.key === 'End') newIndex = buttons.length - 1;
        else return;
        e.preventDefault();
        activate(buttons[newIndex].getAttribute('data-tab-target'), true);
      });
    });

    // initial: hash target, first active, or first button
    var hash = (window.location.hash || '').replace('#', '');
    var hashBtn = buttons.filter(function (b) { return b.getAttribute('data-tab-target') === hash; })[0];
    var preset = buttons.filter(function (b) { return b.classList.contains('is-active'); })[0];
    activate((hashBtn || preset || buttons[0]).getAttribute('data-tab-target'), false);

    // react to hash changes (e.g. team.html#partners)
    window.addEventListener('hashchange', function () {
      var h = (window.location.hash || '').replace('#', '');
      var btn = buttons.filter(function (b) { return b.getAttribute('data-tab-target') === h; })[0];
      if (btn) activate(btn.getAttribute('data-tab-target'), false);
    });
  }

  document.querySelectorAll('[data-tabs]').forEach(initTabs);

  /* -------------------- Team filters -------------------- */
  document.querySelectorAll('[data-filter-group]').forEach(function (group) {
    var buttons = Array.prototype.slice.call(group.querySelectorAll('[data-filter]'));
    var scope = document.querySelector(group.getAttribute('data-filter-scope')) || document;
    var items = Array.prototype.slice.call(scope.querySelectorAll('[data-role]'));
    if (!buttons.length || !items.length) return;

    function apply(filter) {
      buttons.forEach(function (btn) {
        var isActive = btn.getAttribute('data-filter') === filter;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      items.forEach(function (item) {
        var roles = (item.getAttribute('data-role') || '').split(/\s+/);
        var show = filter === 'all' || roles.indexOf(filter) !== -1;
        item.classList.toggle('is-hidden', !show);
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        apply(btn.getAttribute('data-filter'));
      });
    });

    apply('all');
  });

  /* -------------------- Accordion -------------------- */
  document.querySelectorAll('[data-accordion]').forEach(function (acc) {
    var triggers = Array.prototype.slice.call(acc.querySelectorAll('.accordion-trigger'));
    var allowMultiple = acc.getAttribute('data-accordion') === 'multiple';

    triggers.forEach(function (trigger) {
      var content = document.getElementById(trigger.getAttribute('aria-controls'));
      if (!content) return;

      // set initial state
      var expanded = trigger.getAttribute('aria-expanded') === 'true';
      if (expanded) content.removeAttribute('hidden');
      else content.setAttribute('hidden', '');

      trigger.addEventListener('click', function () {
        var isExpanded = trigger.getAttribute('aria-expanded') === 'true';

        if (!allowMultiple) {
          triggers.forEach(function (other) {
            if (other === trigger) return;
            var otherContent = document.getElementById(other.getAttribute('aria-controls'));
            other.setAttribute('aria-expanded', 'false');
            if (otherContent) otherContent.setAttribute('hidden', '');
          });
        }

        trigger.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
        if (isExpanded) {
          content.setAttribute('hidden', '');
        } else {
          content.removeAttribute('hidden');
        }
      });
    });
  });

  /* -------------------- Role selector + join form -------------------- */
  var roleCards = Array.prototype.slice.call(document.querySelectorAll('[data-role-select]'));
  var roleInput = document.getElementById('role-input');
  var roleLabel = document.getElementById('selected-role-label');

  function selectRole(value, label) {
    roleCards.forEach(function (card) {
      var selected = card.getAttribute('data-role-select') === value;
      card.classList.toggle('is-selected', selected);
      card.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
    if (roleInput) roleInput.value = value;
    if (roleLabel) roleLabel.textContent = label;
  }

  roleCards.forEach(function (card) {
    card.addEventListener('click', function () {
      selectRole(card.getAttribute('data-role-select'), card.getAttribute('data-role-label') || card.getAttribute('data-role-select'));
    });
  });

  // Preset from URL ?role=
  if (roleCards.length) {
    var params;
    try { params = new URLSearchParams(window.location.search); } catch (e) { params = null; }
    var presetRole = params ? params.get('role') : null;
    var presetCard = null;
    if (presetRole) {
      presetCard = roleCards.filter(function (c) { return c.getAttribute('data-role-select') === presetRole; })[0];
    }
    if (presetCard) {
      selectRole(presetCard.getAttribute('data-role-select'), presetCard.getAttribute('data-role-label'));
      // scroll into view gently if anchor points to form area
      if (window.location.hash === '#join-form') {
        var form = document.getElementById('join-form');
        if (form) setTimeout(function () { form.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 100);
      }
    } else {
      // default: first
      var first = roleCards[0];
      selectRole(first.getAttribute('data-role-select'), first.getAttribute('data-role-label'));
    }
  }

  /* -------------------- Mailto form -------------------- */
  var joinForm = document.getElementById('join-form');
  if (joinForm) {
    joinForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('field-name') || {}).value || '';
      var email = (document.getElementById('field-email') || {}).value || '';
      var role = (document.getElementById('role-input') || {}).value || 'Не указана';
      var topic = (document.getElementById('field-topic') || {}).value || 'Обращение с сайта';
      var message = (document.getElementById('field-message') || {}).value || '';

      var subject = 'Обращение с сайта ТройкаГрад: ' + topic;
      var body = [
        'Имя: ' + name.trim(),
        'Email: ' + email.trim(),
        'Роль: ' + role,
        'Тема: ' + topic,
        '',
        'Сообщение:',
        message.trim(),
        '',
        '—',
        'Отправлено со страницы: ' + window.location.href
      ].join('\n');

      var mailto = 'mailto:troykagrad@bogdarnya.ru'
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(body);

      var status = document.getElementById('form-status');
      if (status) {
        status.textContent = 'Открываем почтовый клиент для отправки обращения…';
      }

      window.location.href = mailto;
    });
  }

  /* -------------------- Question form (news page) -------------------- */
  var questionForm = document.getElementById('question-form');
  if (questionForm) {
    questionForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('q-name') || {}).value || '';
      var contact = (document.getElementById('q-contact') || {}).value || '';
      var question = (document.getElementById('q-message') || {}).value || '';

      var subject = 'Вопрос для встречи / вебинара — ТройкаГрад';
      var body = [
        'Имя: ' + name.trim(),
        'Контакт: ' + contact.trim(),
        '',
        'Вопрос:',
        question.trim(),
        '',
        '—',
        'Отправлено со страницы: ' + window.location.href
      ].join('\n');

      var mailto = 'mailto:troykagrad@bogdarnya.ru'
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(body);

      var status = document.getElementById('question-status');
      if (status) status.textContent = 'Открываем почтовый клиент для отправки вопроса…';
      window.location.href = mailto;
    });
  }
})();
