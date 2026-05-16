(function () {
  const KEY = 'controle-unico-v1';

  const form = document.getElementById('registro-form');
  const dataInput = document.getElementById('data');
  const tipoInput = document.getElementById('tipo');
  const categoriaInput = document.getElementById('categoria');
  const descricaoInput = document.getElementById('descricao');
  const quantidadeInput = document.getElementById('quantidade');
  const valorInput = document.getElementById('valor');
  const responsavelInput = document.getElementById('responsavel');
  const setorInput = document.getElementById('setor');
  const statusInput = document.getElementById('status');
  const observacoesInput = document.getElementById('observacoes');

  const filtroTipo = document.getElementById('filtro-tipo');
  const filtroStatus = document.getElementById('filtro-status');
  const filtroBusca = document.getElementById('filtro-busca');

  const tabelaRegistros = document.getElementById('tabela-registros');
  const resumo = document.getElementById('resumo');

  const limparBtn = document.getElementById('limpar');
  const exportarBtn = document.getElementById('exportar-csv');
  const apagarTudoBtn = document.getElementById('apagar-tudo');

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function parseMoneyBR(input) {
    const normalized = String(input || '')
      .trim()
      .replace(/\s/g, '')
      .replace(/\./g, '')
      .replace(',', '.');
    const value = Number.parseFloat(normalized);
    return Number.isFinite(value) ? value : 0;
  }

  function formatMoneyBR(value) {
    return Number(value || 0).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function normalizeText(text) {
    return String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  function csvEscape(value) {
    const text = String(value ?? '');
    if (/[",\n]/.test(text)) {
      return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
  }

  function generateId(data) {
    const max = data.reduce((acc, item) => {
      const n = Number(String(item.id || '').replace(/^R/, ''));
      return Number.isFinite(n) ? Math.max(acc, n) : acc;
    }, 0);
    return `R${String(max + 1).padStart(3, '0')}`;
  }

  function renderSummary(data) {
    const total = data.length;
    const entradas = data.filter((x) => x.tipo === 'Entrada').length;
    const saidas = data.filter((x) => x.tipo === 'Saída').length;
    const feitos = data.filter((x) => x.tipo === 'Feito').length;
    const valorTotal = data.reduce((acc, x) => acc + Number(x.valor || 0), 0);

    resumo.innerHTML = [
      `<span class="badge">Total: ${total}</span>`,
      `<span class="badge">Entradas: ${entradas}</span>`,
      `<span class="badge">Saídas: ${saidas}</span>`,
      `<span class="badge">Feitos: ${feitos}</span>`,
      `<span class="badge">Valor: R$ ${formatMoneyBR(valorTotal)}</span>`
    ].join('');
  }

  function renderTable() {
    const data = load();
    const tipo = filtroTipo.value;
    const status = filtroStatus.value;
    const busca = normalizeText(filtroBusca.value);

    const filtered = data.filter((item) => {
      if (tipo !== 'Todos' && item.tipo !== tipo) return false;
      if (status !== 'Todos' && item.status !== status) return false;
      if (!busca) return true;

      const haystack = normalizeText([
        item.categoria,
        item.descricao,
        item.responsavel,
        item.setor,
        item.observacoes
      ].join(' '));
      return haystack.includes(busca);
    });

    tabelaRegistros.innerHTML = '';

    filtered
      .sort((a, b) => String(b.data).localeCompare(String(a.data)))
      .forEach((item) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${item.data || ''}</td>
          <td>${item.tipo || ''}</td>
          <td>${item.categoria || ''}</td>
          <td>${item.descricao || ''}</td>
          <td>${item.quantidade ?? ''}</td>
          <td>R$ ${formatMoneyBR(item.valor)}</td>
          <td>${item.responsavel || ''}</td>
          <td>${item.setor || ''}</td>
          <td>${item.status || ''}</td>
          <td><button class="inline-action" data-remove="${item.id}">Remover</button></td>
        `;
        tabelaRegistros.appendChild(tr);
      });

    renderSummary(filtered);
  }

  function resetForm() {
    form.reset();
    dataInput.value = new Date().toISOString().slice(0, 10);
    valorInput.value = '0,00';
    quantidadeInput.value = '1';
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = load();

    const registro = {
      id: generateId(data),
      data: dataInput.value,
      tipo: tipoInput.value,
      categoria: categoriaInput.value.trim(),
      descricao: descricaoInput.value.trim(),
      quantidade: Number(quantidadeInput.value || 0),
      valor: parseMoneyBR(valorInput.value),
      responsavel: responsavelInput.value.trim(),
      setor: setorInput.value.trim(),
      status: statusInput.value,
      observacoes: observacoesInput.value.trim()
    };

    data.push(registro);
    save(data);
    resetForm();
    renderTable();
  });

  limparBtn.addEventListener('click', resetForm);

  tabelaRegistros.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;

    const id = button.getAttribute('data-remove');
    const data = load();
    const updated = data.filter((item) => item.id !== id);
    save(updated);
    renderTable();
  });

  [filtroTipo, filtroStatus, filtroBusca].forEach((element) => {
    element.addEventListener('input', renderTable);
    element.addEventListener('change', renderTable);
  });

  exportarBtn.addEventListener('click', () => {
    const data = load();
    const headers = ['id', 'data', 'tipo', 'categoria', 'descricao', 'quantidade', 'valor', 'responsavel', 'setor', 'status', 'observacoes'];
    const lines = [headers.join(',')];

    data.forEach((item) => {
      const row = headers.map((h) => csvEscape(item[h]));
      lines.push(row.join(','));
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'controle_geral_exportado.csv';
    link.click();
    URL.revokeObjectURL(url);
  });

  apagarTudoBtn.addEventListener('click', () => {
    const ok = window.confirm('Deseja apagar todos os registros?');
    if (!ok) return;
    save([]);
    renderTable();
  });

  valorInput.addEventListener('blur', () => {
    valorInput.value = formatMoneyBR(parseMoneyBR(valorInput.value));
  });

  resetForm();
  renderTable();
})();
