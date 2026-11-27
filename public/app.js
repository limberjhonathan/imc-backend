(() => {
  'use strict';

  const API_URL = '/api/imc';
  const REQUEST_TIMEOUT_MS = 8000;

  // Escala visual do medidor (apenas apresentação; o cálculo é feito na API)
  const GAUGE_MIN = 10;
  const GAUGE_MAX = 40;

  const MESSAGES = {
    Magreza: 'Seu IMC está abaixo da faixa considerada saudável.',
    Normal: 'Seu IMC está dentro da faixa considerada saudável.',
    Sobrepeso: 'Seu IMC está um pouco acima da faixa considerada saudável.',
    Obesidade: 'Seu IMC está acima da faixa considerada saudável.',
  };

  // Validação no cliente só para dar feedback imediato. A regra de verdade está na API.
  const FIELDS = {
    peso: {
      validate: (v) => {
        if (v === null) return 'Informe o seu peso.';
        if (v <= 0) return 'O peso deve ser maior que zero.';
        if (v > 700) return 'Confira o peso: o máximo aceito é 700 kg.';
        return null;
      },
    },
    altura: {
      validate: (v) => {
        if (v === null) return 'Informe a sua altura.';
        if (v <= 0) return 'A altura deve ser maior que zero.';
        if (v > 3) return 'Informe a altura em metros, por exemplo 1,75.';
        return null;
      },
    },
  };

  const $ = (sel) => document.querySelector(sel);
  const form = $('#imc-form');
  const button = $('#submit');
  const buttonLabel = button.querySelector('.button__label');
  const formError = $('#form-error');
  const result = $('#resultado');
  const resultImc = $('#result-imc');
  const resultBadge = $('#result-badge');
  const resultMessage = $('#result-message');
  const gaugeMarker = $('#gauge-marker');
  const referenceRows = document.querySelectorAll('.reference tr[data-classificacao]');

  const numberFormat = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  /** Aceita "1,75", "1.75" e " 70 ". Retorna null se vazio ou inválido. */
  function parseDecimal(raw) {
    const text = String(raw).trim().replace(/\s/g, '').replace(',', '.');
    if (text === '') return null;
    if (!/^-?\d+(\.\d+)?$/.test(text)) return NaN;
    return Number(text);
  }

  function fieldElements(name) {
    const wrapper = form.querySelector(`[data-field="${name}"]`);
    return { wrapper, input: wrapper.querySelector('input'), error: wrapper.querySelector('.field__error') };
  }

  function setFieldError(name, message) {
    const { wrapper, input, error } = fieldElements(name);
    wrapper.classList.toggle('is-invalid', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    error.textContent = message || '';
  }

  function validateField(name) {
    const value = parseDecimal(fieldElements(name).input.value);
    const message = Number.isNaN(value) ? 'Digite apenas números.' : FIELDS[name].validate(value);
    setFieldError(name, message);
    return { value, valid: !message };
  }

  function setLoading(loading) {
    button.setAttribute('aria-busy', String(loading));
    button.disabled = loading;
    buttonLabel.textContent = loading ? 'Calculando…' : 'Calcular IMC';
  }

  function showFormError(message) {
    formError.textContent = message;
    formError.hidden = !message;
  }

  function gaugePosition(imc) {
    const clamped = Math.min(Math.max(imc, GAUGE_MIN), GAUGE_MAX);
    return ((clamped - GAUGE_MIN) / (GAUGE_MAX - GAUGE_MIN)) * 100;
  }

  function renderResult({ imc, classificacao }) {
    result.dataset.classificacao = classificacao;
    resultImc.textContent = numberFormat.format(imc);
    resultBadge.textContent = classificacao;
    resultMessage.textContent = MESSAGES[classificacao] || '';

    referenceRows.forEach((row) => {
      row.classList.toggle('is-active', row.dataset.classificacao === classificacao);
    });

    const wasHidden = result.hidden;
    result.hidden = false;
    // Deixa o marcador partir do início para animar até a posição final
    if (wasHidden) gaugeMarker.style.setProperty('--pos', '0%');
    requestAnimationFrame(() => {
      gaugeMarker.style.setProperty('--pos', `${gaugePosition(imc)}%`);
    });

    if (window.matchMedia('(max-width: 720px)').matches) {
      result.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /** Associa as mensagens de validação da API (ex.: "peso deve ser...") ao campo certo. */
  function applyServerErrors(messages) {
    const general = [];
    messages.forEach((msg) => {
      const field = Object.keys(FIELDS).find((name) => msg.toLowerCase().startsWith(name));
      if (field) {
        setFieldError(field, msg.charAt(0).toUpperCase() + msg.slice(1) + '.');
      } else {
        general.push(msg);
      }
    });
    showFormError(general.join(' '));
  }

  async function requestImc(peso, altura) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ peso, altura }),
        signal: controller.signal,
      });
      const body = await response.json().catch(() => ({}));
      return { ok: response.ok, status: response.status, body };
    } finally {
      clearTimeout(timer);
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    showFormError('');

    const peso = validateField('peso');
    const altura = validateField('altura');
    if (!peso.valid || !altura.valid) {
      fieldElements(!peso.valid ? 'peso' : 'altura').input.focus();
      return;
    }

    setLoading(true);
    try {
      const { ok, status, body } = await requestImc(peso.value, altura.value);
      if (ok) {
        renderResult(body);
      } else if (status === 400 && body.message) {
        applyServerErrors([].concat(body.message));
      } else {
        showFormError('Não foi possível calcular agora. Tente novamente em instantes.');
      }
    } catch (error) {
      showFormError(
        error.name === 'AbortError'
          ? 'O servidor demorou para responder. Tente novamente.'
          : 'Sem conexão com o servidor. Verifique se a API está rodando.',
      );
    } finally {
      setLoading(false);
    }
  });

  // Valida ao sair do campo e limpa o erro assim que o usuário corrige
  Object.keys(FIELDS).forEach((name) => {
    const { input, wrapper } = fieldElements(name);
    input.addEventListener('blur', () => {
      if (input.value.trim() !== '') validateField(name);
    });
    input.addEventListener('input', () => {
      if (wrapper.classList.contains('is-invalid')) validateField(name);
    });
  });
})();
