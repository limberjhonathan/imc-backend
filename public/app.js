(() => {
  const form = document.getElementById('imc-form');
  const button = document.getElementById('submit');
  const resultado = document.getElementById('resultado');
  const linhas = document.querySelectorAll('tr[data-classificacao]');

  const parseDecimal = (valor) => Number(String(valor).replace(',', '.'));
  const formatar = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function destacar(classificacao) {
    linhas.forEach((tr) => tr.classList.toggle('ativa', tr.dataset.classificacao === classificacao));
  }

  function mostrarErro(mensagens) {
    destacar(null);
    resultado.className = 'erro';
    resultado.replaceChildren(...mensagens.map((m) => {
      const p = document.createElement('div');
      p.textContent = m;
      return p;
    }));
    resultado.hidden = false;
  }

  function mostrarResultado({ imc, classificacao }) {
    const titulo = document.createElement('div');
    titulo.textContent = 'Seu IMC é';

    const valor = document.createElement('div');
    valor.className = 'valor';
    valor.textContent = `${formatar(imc)} kg/m²`;

    const classe = document.createElement('div');
    classe.append('Classificação: ');
    const forte = document.createElement('strong');
    forte.textContent = classificacao;
    classe.append(forte);

    resultado.className = 'ok';
    resultado.replaceChildren(titulo, valor, classe);
    resultado.hidden = false;
    destacar(classificacao);
  }

  async function calcular(peso, altura) {
    const resposta = await fetch('/api/imc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ peso, altura }),
    });
    const corpo = await resposta.json();
    if (!resposta.ok) {
      const mensagens = Array.isArray(corpo.message) ? corpo.message : [corpo.message || 'Erro ao calcular.'];
      throw new Error(mensagens.join('\n'));
    }
    return corpo;
  }

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const peso = parseDecimal(form.peso.value);
    const altura = parseDecimal(form.altura.value);

    button.disabled = true;
    try {
      mostrarResultado(await calcular(peso, altura));
    } catch (erro) {
      const msg = erro instanceof TypeError ? 'Não foi possível falar com o servidor.' : erro.message;
      mostrarErro(msg.split('\n'));
    } finally {
      button.disabled = false;
    }
  });
})();
