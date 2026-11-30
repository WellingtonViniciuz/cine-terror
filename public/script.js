const gradeTitulos = document.getElementById('gradeTitulos');
const campoBusca = document.getElementById('campoBusca');
const botoesFiltro = document.querySelectorAll('.btn-filtro');
const modalCadastro = document.getElementById('modalCadastro');
const btnAbrirModal = document.getElementById('btnAbrirModal');
const btnFecharModal = document.getElementById('btnFecharModal');
const formCadastro = document.getElementById('formCadastro');

const IMAGEM_PADRAO = 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&w=600&q=80';

let tipoAtual = '';

async function carregarTitulos() {
  const params = new URLSearchParams();
  if (tipoAtual) params.append('tipo', tipoAtual);
  if (campoBusca.value.trim()) params.append('busca', campoBusca.value.trim());

  const resposta = await fetch(`/api/titulos?${params.toString()}`);
  const titulos = await resposta.json();
  renderizarTitulos(titulos);
}

function renderizarTitulos(titulos) {
  gradeTitulos.innerHTML = '';

  if (!titulos.length) {
    const aviso = document.createElement('p');
    aviso.className = 'vazio';
    aviso.textContent = 'Nenhum título encontrado.';
    gradeTitulos.appendChild(aviso);
    return;
  }

  titulos.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'card';

    const img = document.createElement('img');
    img.className = 'card-capa';
    img.src = item.capa || IMAGEM_PADRAO;
    img.alt = item.nome;
    img.onerror = () => {
      img.src = IMAGEM_PADRAO;
    };

    const corpo = document.createElement('div');
    corpo.className = 'card-corpo';

    const meta = document.createElement('div');
    meta.className = 'card-meta';

    const badge = document.createElement('span');
    badge.className = `badge ${item.tipo === 'Filme' ? 'filme' : 'serie'}`;
    badge.textContent = `${item.tipo} • ${item.ano}`;

    const nota = document.createElement('span');
    nota.className = 'nota';
    nota.textContent = `★ ${Number(item.nota).toFixed(1)}`;

    meta.append(badge, nota);

    const h3 = document.createElement('h3');
    h3.textContent = item.nome;

    const sinopse = document.createElement('p');
    sinopse.textContent = item.sinopse;

    const btnExcluir = document.createElement('button');
    btnExcluir.className = 'btn-excluir';
    btnExcluir.textContent = 'Remover';
    btnExcluir.addEventListener('click', () => excluirTitulo(item._id));

    corpo.append(meta, h3, sinopse, btnExcluir);
    card.append(img, corpo);
    gradeTitulos.appendChild(card);
  });
}

async function excluirTitulo(id) {
  await fetch(`/api/titulos/${id}`, { method: 'DELETE' });
  carregarTitulos();
}

formCadastro.addEventListener('submit', async (e) => {
  e.preventDefault();

  const novoTitulo = {
    nome: document.getElementById('nome').value.trim(),
    tipo: document.getElementById('tipo').value,
    ano: document.getElementById('ano').value,
    nota: document.getElementById('nota').value,
    capa: document.getElementById('capa').value.trim(),
    sinopse: document.getElementById('sinopse').value.trim()
  };

  const resposta = await fetch('/api/titulos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(novoTitulo)
  });

  if (resposta.ok) {
    formCadastro.reset();
    modalCadastro.classList.add('oculto');
    carregarTitulos();
  }
});

botoesFiltro.forEach((btn) => {
  btn.addEventListener('click', () => {
    botoesFiltro.forEach((b) => b.classList.remove('ativo'));
    btn.classList.add('ativo');
    tipoAtual = btn.dataset.tipo;
    carregarTitulos();
  });
});

campoBusca.addEventListener('input', carregarTitulos);

btnAbrirModal.addEventListener('click', () => {
  modalCadastro.classList.remove('oculto');
});

btnFecharModal.addEventListener('click', () => {
  modalCadastro.classList.add('oculto');
});

modalCadastro.addEventListener('click', (e) => {
  if (e.target === modalCadastro) {
    modalCadastro.classList.add('oculto');
  }
});

carregarTitulos();