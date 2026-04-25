/* ═══════════════════════════════════════════════════════════════
   ArenaCash Protótipo — script.js
   Navegação, validação e interações das 3 telas
   ═══════════════════════════════════════════════════════════════ */

// ── Dados dos produtos ──────────────────────────────────────────
const PRODUCTS = {
  cdb: {
    type: 'CDB',
    bank: 'Banco Inter',
    rate: '12,0%',
    tags: '112% CDI',
    term: '12 meses',
    maturity: 'abr/2027',
    guarantee: 'FGC até R$ 250.000',
    rent: '112% CDI · 12,0% a.a.',
    // rendimento líquido (IR 20% sobre 12%): 0.12 * 0.8 = 0.096
    netRate: 0.096,
    ctaLabel: 'Investir em CDB',
  },
  lci: {
    type: 'LCI',
    bank: 'BTG Pactual',
    rate: '10,2%',
    tags: '95% CDI',
    term: '12 meses',
    maturity: 'abr/2027',
    guarantee: 'FGC até R$ 250.000',
    rent: '95% CDI · 10,2% a.a. (isento IR)',
    // LCI é isento de IR
    netRate: 0.102,
    ctaLabel: 'Investir em LCI',
  },
  tesouro: {
    type: 'Tesouro',
    bank: 'Tesouro Selic 2029',
    rate: '10,8%',
    tags: 'SELIC + 0,05%',
    term: 'Vence 2029',
    maturity: '2029',
    guarantee: 'Garantia do Tesouro Nacional',
    rent: 'SELIC + 0,05% · 10,8% a.a.',
    // IR 20% sobre 10.8%: 0.108 * 0.8
    netRate: 0.0864,
    ctaLabel: 'Investir em Tesouro',
  },
};

// ── Estado global ───────────────────────────────────────────────
const state = {
  screen: 1,
  profile: 'conservador',
  value: 500,
  product: 'cdb',
};

// ── Analytics ───────────────────────────────────────────────────
// Timestamps de entrada por tela (para calcular time_on_screen_s)
const _screenEnteredAt = {};

function track(eventName, props = {}) {
  const payload = {
    event: eventName,
    timestamp: new Date().toISOString(),
    properties: {
      user_id: 'demo_user',
      ...props,
    },
  };
  console.log(
    '%c[ArenaCash · Analytics]%c ' + eventName,
    'color:#E8304A;font-weight:bold;font-family:monospace',
    'color:inherit;font-family:monospace',
    payload.properties
  );
}

function _timeOnScreen(screenNum) {
  const entered = _screenEnteredAt[screenNum];
  if (!entered) return undefined;
  return Math.round((Date.now() - entered) / 1000);
}

function _markScreenEntry(screenNum) {
  _screenEnteredAt[screenNum] = Date.now();
}

// ── Init ────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('app-mode');
  showScreen(1, 'none');
  bindEvents();
  updateClock();
  setInterval(updateClock, 30000);

  // risk_profile_screen: primeira visualização ao carregar o protótipo
  _markScreenEntry(1);
  track('risk_profile_screen', {
    entry_point: 'nav_investir',
    account_age_days: 0,
  });
});

function bindEvents() {
  // Tela 1: seleção de perfil
  document.querySelectorAll('.profile-card').forEach(card => {
    card.addEventListener('click', () => selectProfile(card));
  });

  // Tela 1: input de valor
  const input = document.getElementById('valor-input');
  input.addEventListener('focus', onValueFocus);
  input.addEventListener('input', onValueInput);
  input.addEventListener('blur', onValueBlur);

  // Tela 1: CTA
  document.getElementById('btn-ver-sugestoes').addEventListener('click', handleScreen1Submit);

  // Tela 2: voltar
  document.getElementById('btn-back-s2').addEventListener('click', () => {
    track('recommendation_back_click', {
      risk_level: state.profile,
      amount_brl: state.value,
      time_on_screen_s: _timeOnScreen(2),
    });
    goTo(1, 'back');
  });

  // Tela 2: seleção de produto (todos os cards) — tracking feito aqui (clique do usuário)
  document.querySelectorAll('[data-product]').forEach((card, index) => {
    card.addEventListener('click', () => {
      const productKey = card.dataset.product;
      track('product_card_click', {
        asset_id: productKey,
        asset_type: PRODUCTS[productKey].type,
        asset_name: PRODUCTS[productKey].bank,
        position_in_list: index + 1,
        is_recommended: productKey === 'cdb',
      });
      selectProduct(productKey);
    });
  });

  // Tela 2: CTA
  document.getElementById('btn-investir').addEventListener('click', handleScreen2Submit);

  // Tela 3: voltar (app bar)
  document.getElementById('btn-back-s3').addEventListener('click', () => {
    track('confirmation_back_click', {
      asset_id: state.product,
      amount_brl: state.value,
      time_on_screen_s: _timeOnScreen(3),
    });
    goTo(2, 'back');
  });

  // Tela 3: voltar e editar (botão secundário)
  document.getElementById('btn-voltar-s3').addEventListener('click', () => {
    track('investment_edit_click', {
      asset_id: state.product,
      amount_brl: state.value,
      time_on_screen_s: _timeOnScreen(3),
    });
    goTo(2, 'back');
  });

  // Tela 3: confirmar
  document.getElementById('btn-confirmar').addEventListener('click', handleConfirm);

  // Modal: nova aplicação
  document.getElementById('btn-nova-aplicacao').addEventListener('click', () => {
    track('nova_aplicacao_click', {
      previous_asset_id: state.product,
      previous_amount_brl: state.value,
    });
    resetFlow();
  });

  // Modal: ver carteira
  document.getElementById('btn-modal-fechar').addEventListener('click', () => {
    track('ver_carteira_click', {
      amount_brl: state.value,
    });
    closeModal();
  });

  // Modal: clique fora (dismiss)
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) {
      // modal_dismiss_click: não está no mapeamento mas é clique relevante
      // seguindo padrão {objeto}_{ação} do guia
      track('modal_dismiss_click', {
        asset_id: state.product,
        amount_brl: state.value,
      });
      closeModal();
    }
  });

  // Bottom nav: todas as abas nas 3 telas
  document.querySelectorAll('.bottom-nav .nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const tabName = tab.querySelector('span')?.textContent?.toLowerCase() || 'unknown';
      track('bottom_nav_click', {
        tab_name: tabName,
        from_screen: `screen_${state.screen}`,
      });
    });
  });
}

// ── Navegação ───────────────────────────────────────────────────
function showScreen(n, direction) {
  const sections = document.querySelectorAll('.screen-section');

  sections.forEach(s => {
    const sn = parseInt(s.dataset.screen);
    const frame = s.querySelector('.phone-frame');

    if (sn === n) {
      s.classList.add('active');
      if (direction !== 'none') {
        frame.classList.add(direction === 'forward' ? 'slide-in-right' : 'slide-in-left');
        frame.addEventListener('animationend', () => {
          frame.classList.remove('slide-in-right', 'slide-in-left');
        }, { once: true });
      }
      const content = s.querySelector('.screen-content');
      if (content) content.scrollTop = 0;
    } else {
      s.classList.remove('active');
    }
  });

  state.screen = n;
}

function goTo(n, direction) {
  showScreen(n, direction || (n > state.screen ? 'forward' : 'back'));
}

// ── Tela 1: Perfil ──────────────────────────────────────────────
function selectProfile(card) {
  const previousSelection = state.profile;
  document.querySelectorAll('.profile-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  state.profile = card.dataset.profile;

  track('risk_profile_selected', {
    risk_level: state.profile,
    previous_selection: previousSelection,
  });
}

// ── Tela 1: Input de valor ──────────────────────────────────────
function onValueFocus(e) {
  const raw = state.value > 0 ? String(Math.round(state.value * 100)) : '';
  e.target.value = raw;
  e.target.select();
  clearValueError();
}

function onValueInput(e) {
  e.target.value = e.target.value.replace(/\D/g, '');
}

function onValueBlur(e) {
  const cents = parseInt(e.target.value || '0', 10);
  state.value = cents / 100;
  e.target.value = state.value > 0
    ? state.value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '';
  clearValueError();

  // Só dispara o evento se o usuário realmente digitou um valor
  if (state.value > 0) {
    track('investment_amount_entered', {
      amount_brl: state.value,
      risk_level: state.profile,
    });
  }
}

// ── Tela 1: Validação e avanço ──────────────────────────────────
function handleScreen1Submit() {
  if (!state.profile) {
    shakeEl(document.querySelector('.profile-cards'));
    return;
  }

  if (state.value < 100) {
    setValueError('Valor mínimo: R$ 100,00');
    shakeEl(document.getElementById('valor-wrap'));
    track('amount_validation_error', {
      amount_brl: state.value,
      error_type: 'below_minimum',
      risk_level: state.profile,
    });
    return;
  }

  if (state.value > 2480) {
    setValueError('Valor maior que o saldo disponível');
    shakeEl(document.getElementById('valor-wrap'));
    track('amount_validation_error', {
      amount_brl: state.value,
      error_type: 'above_balance',
      risk_level: state.profile,
    });
    return;
  }

  track('risk_profile_submitted', {
    risk_level: state.profile,
    amount_brl: state.value,
    step_number: 1,
  });

  updateScreen2();
  goTo(2, 'forward');

  // recommendation_screen: disparado ao chegar na tela 2
  _markScreenEntry(2);
  track('recommendation_screen', {
    risk_level: state.profile,
    amount_brl: state.value,
    assets_shown: Object.keys(PRODUCTS).length,
    recommended_asset_id: 'cdb',
  });
}

function setValueError(msg) {
  const hint = document.getElementById('valor-error-hint');
  hint.textContent = msg;
  hint.classList.add('field-error-text');
  document.getElementById('valor-wrap').classList.add('input-error');
}

function clearValueError() {
  const hint = document.getElementById('valor-error-hint');
  hint.textContent = 'Mínimo R$ 100,00';
  hint.classList.remove('field-error-text');
  document.getElementById('valor-wrap').classList.remove('input-error');
}

function shakeEl(el) {
  if (!el) return;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
  el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
}

// ── Tela 2: Atualiza com dados da tela 1 ───────────────────────
function updateScreen2() {
  const profileLabel = capitalize(state.profile);
  const valueLabel = formatBRL(state.value);

  document.getElementById('chip-text').textContent = `${profileLabel} · ${valueLabel}`;

  // Chamada programática — sem tracking (usuário não clicou)
  selectProduct('cdb');
}

// ── Tela 2: Seleção de produto (lógica pura, sem tracking) ──────
function selectProduct(key) {
  state.product = key;
  const product = PRODUCTS[key];

  document.querySelectorAll('[data-product]').forEach(card => {
    const isSelected = card.dataset.product === key;
    card.classList.toggle('featured', isSelected);
    card.classList.toggle('product-alt-selected', false);
  });

  if (key !== 'cdb') {
    document.querySelector(`[data-product="${key}"]`).classList.add('product-alt-selected');
  }

  const estimativa = state.value * (1 + product.netRate);
  document.getElementById('proj-aplicado').textContent = formatBRL(state.value);
  document.getElementById('proj-estimativa').textContent = formatBRL(estimativa);
  document.getElementById('btn-investir').textContent = product.ctaLabel;
}

// ── Tela 2: Avanço para tela 3 ─────────────────────────────────
function handleScreen2Submit() {
  const p = PRODUCTS[state.product];

  track('investir_click', {
    asset_id: state.product,
    asset_type: p.type,
    asset_name: p.bank,
    amount_brl: state.value,
    risk_level: state.profile,
    is_recommended_product: state.product === 'cdb',
  });

  updateScreen3();
  goTo(3, 'forward');

  // investment_confirm_screen: disparado ao chegar na tela 3
  _markScreenEntry(3);
  const rendimento = state.value * p.netRate;
  track('investment_confirm_screen', {
    asset_id: state.product,
    asset_type: p.type,
    amount_brl: state.value,
    risk_level: state.profile,
    estimated_return_brl: parseFloat(rendimento.toFixed(2)),
  });
}

// ── Tela 3: Atualiza resumo com dados do estado ─────────────────
function updateScreen3() {
  const p = PRODUCTS[state.product];
  const rendimento = state.value * p.netRate;
  const final = state.value + rendimento;

  document.getElementById('summary-type').textContent = p.type;
  document.getElementById('summary-bank').textContent = p.bank;
  document.getElementById('summary-valor').textContent = formatBRL(state.value);
  document.getElementById('summary-rent').textContent = p.rent;
  document.getElementById('summary-venc').textContent = `${p.term} · ${p.maturity}`;
  document.getElementById('summary-gar').textContent = p.guarantee;
  document.getElementById('summary-rendimento').textContent = `+ ${formatBRL(rendimento)}`;
  document.getElementById('summary-final').textContent = formatBRL(final);
  document.getElementById('btn-confirmar').textContent = `Confirmar ${formatBRL(state.value)}`;
}

// ── Confirmação → modal de sucesso ─────────────────────────────
function handleConfirm() {
  const p = PRODUCTS[state.product];
  const rendimento = state.value * p.netRate;
  const final = state.value + rendimento;

  track('investment_confirmed', {
    asset_id: state.product,
    asset_type: p.type,
    asset_name: p.bank,
    amount_brl: state.value,
    risk_level: state.profile,
    estimated_return_brl: parseFloat(rendimento.toFixed(2)),
    has_used_guide: true,
  });

  document.getElementById('modal-product').textContent = `${p.type} · ${p.bank}`;
  document.getElementById('modal-valor').textContent = formatBRL(state.value);
  document.getElementById('modal-estimativa').textContent = formatBRL(final);

  const btn = document.getElementById('btn-confirmar');
  btn.classList.add('btn-loading');
  setTimeout(() => {
    btn.classList.remove('btn-loading');
    openModal();
  }, 600);
}

// ── Modal ───────────────────────────────────────────────────────
function openModal() {
  document.getElementById('modal-overlay').classList.add('visible');

  const p = PRODUCTS[state.product];
  const rendimento = state.value * p.netRate;
  track('investment_success_screen', {
    asset_id: state.product,
    asset_type: p.type,
    amount_brl: state.value,
    estimated_return_brl: parseFloat(rendimento.toFixed(2)),
    investment_success: true,
  });
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('visible');
}

function resetFlow() {
  closeModal();

  state.profile = 'conservador';
  state.value = 500;
  state.product = 'cdb';

  document.querySelectorAll('.profile-card').forEach(c => {
    c.classList.toggle('selected', c.dataset.profile === 'conservador');
  });
  const input = document.getElementById('valor-input');
  input.value = '500,00';
  clearValueError();

  selectProduct('cdb');
  goTo(1, 'none');

  // risk_profile_screen: nova sessão do wizard após reset
  _markScreenEntry(1);
  track('risk_profile_screen', {
    entry_point: 'modal_nova_aplicacao',
    account_age_days: 0,
  });
}

// ── Relógio na status bar ───────────────────────────────────────
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const timeStr = `${h}:${m}`;
  document.querySelectorAll('.status-bar .time').forEach(el => {
    el.textContent = timeStr;
  });
}

// ── Helpers ─────────────────────────────────────────────────────
function formatBRL(n) {
  return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
