/* =====================================================
   FUNÇÕES COMPARTILHADAS (carregadas em todas as páginas)
   ===================================================== */

/* Caminhos entre as páginas. Cada página fica em sua própria pasta,
   então, de dentro de uma página, subimos um nível ("../") e entramos na pasta da outra. */
const ROTAS = {
  catalogo: '../catalogo/catalogo.html',
  detalhes: '../detalhes/detalhes.html',
  clubes:   '../clubes/clubes.html',
  entrar:   '../criarconta/criarconta.html',
  painel:   '../painel/painel.html',
  admin:    '../admin/admin.html'
};

const dadosIniciais = {
  livros: [
    { id: 1, titulo: 'Dom Casmurro', autor: 'Machado de Assis', preco: 34.9, categoria: 'Clássicos', paginas: 256, sinopse: 'Bentinho narra o amor por Capitu e a dúvida que consome sua vida.' },
    { id: 2, titulo: 'Memórias Póstumas de Brás Cubas', autor: 'Machado de Assis', preco: 36.9, categoria: 'Clássicos', paginas: 240, sinopse: 'Um defunto autor conta sua vida com ironia e humor ácido.' },
    { id: 3, titulo: 'O Cortiço', autor: 'Aluísio Azevedo', preco: 29.9, categoria: 'Clássicos', paginas: 288, sinopse: 'A vida dos moradores de um cortiço no Rio de Janeiro.' },
    { id: 4, titulo: 'Vidas Secas', autor: 'Graciliano Ramos', preco: 31.5, categoria: 'Modernismo', paginas: 176, sinopse: 'Uma família de retirantes enfrenta a seca no sertão.' },
    { id: 5, titulo: 'Capitães da Areia', autor: 'Jorge Amado', preco: 39.9, categoria: 'Modernismo', paginas: 280, sinopse: 'Meninos de rua em Salvador criam sua própria irmandade.' },
    { id: 6, titulo: 'A Hora da Estrela', autor: 'Clarice Lispector', preco: 32.9, categoria: 'Modernismo', paginas: 88, sinopse: 'A história de Macabéa, uma datilógrafa no Rio de Janeiro.' },
    { id: 7, titulo: '1984', autor: 'George Orwell', preco: 42.9, categoria: 'Ficção', paginas: 416, sinopse: 'Em um Estado totalitário, Winston desafia o Grande Irmão.' },
    { id: 8, titulo: 'O Pequeno Príncipe', autor: 'Antoine de Saint-Exupéry', preco: 27.9, categoria: 'Infantil', paginas: 96, sinopse: 'Um piloto encontra no deserto um príncipe de outro planeta.' },
    { id: 9, titulo: 'Orgulho e Preconceito', autor: 'Jane Austen', preco: 37.9, categoria: 'Clássicos', paginas: 424, sinopse: 'Elizabeth Bennet e o enigmático Sr. Darcy.' },
    { id: 10, titulo: 'Duna', autor: 'Frank Herbert', preco: 69.9, categoria: 'Ficção', paginas: 688, sinopse: 'Paul Atreides e a disputa pela especiaria em Arrakis.' }
  ],
  usuarios: [
    { email: 'admin@scriptorium.com', senha: 'admin123', nome: 'Administrador', tipo: 'admin' }
  ],
  clubes: [
    { id: 1, nome: 'Ordem de Machado de Assis', descricao: 'Encontros mensais para discutir os clássicos brasileiros.', dono: 'admin@scriptorium.com', membros: [] },
    { id: 2, nome: 'Cavaleiros da Ficção Científica', descricao: 'De Asimov a Herbert: um livro por mês.', dono: 'admin@scriptorium.com', membros: [] }
  ],
  sebo: [],
  carrinho: [],
  estantes: [],
  avaliacoes: [],
  pedidos: [],
  logado: null,
  livroSelecionadoId: 1
};

function normalizarCarrinho() {
  if (!Array.isArray(dados.carrinho)) dados.carrinho = [];
  dados.carrinho = dados.carrinho.map(item => {
    if (typeof item === 'number') item = { origem: 'livro', id: item };
    return { origem: item.origem, id: Number(item.id), quantidade: Math.max(1, Number(item.quantidade) || 1) };
  }).filter(itemExiste);
}

function clonar(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function carregarDados() {
  try {
    const texto = localStorage.getItem('livraria');
    if (texto) {
      const parsed = JSON.parse(texto);
      return {
        ...clonar(dadosIniciais),
        ...parsed,
        livros: Array.isArray(parsed.livros) ? parsed.livros : clonar(dadosIniciais.livros),
        usuarios: Array.isArray(parsed.usuarios) ? parsed.usuarios : clonar(dadosIniciais.usuarios),
        clubes: Array.isArray(parsed.clubes) ? parsed.clubes : clonar(dadosIniciais.clubes),
        sebo: Array.isArray(parsed.sebo) ? parsed.sebo : [],
        carrinho: Array.isArray(parsed.carrinho) ? parsed.carrinho : [],
        estantes: Array.isArray(parsed.estantes) ? parsed.estantes : [],
        avaliacoes: Array.isArray(parsed.avaliacoes) ? parsed.avaliacoes : [],
        pedidos: Array.isArray(parsed.pedidos) ? parsed.pedidos : []
      };
    }
  } catch (erro) {
    console.warn('Erro ao ler localStorage:', erro);
  }
  return clonar(dadosIniciais);
}

let dados = carregarDados();

function salvar() {
  try {
    localStorage.setItem('livraria', JSON.stringify(dados));
  } catch (erro) {
    console.warn('Erro ao salvar no localStorage:', erro);
  }
}

const pegar = (id) => document.getElementById(id);

function seguro(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function dinheiro(valor) {
  const num = Number(valor) || 0;
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function avisar(mensagem) {
  const aviso = pegar('aviso');
  if (!aviso) return;
  aviso.textContent = mensagem;
  aviso.classList.add('visivel');
  clearTimeout(avisar._timer);
  avisar._timer = setTimeout(() => {
    aviso.classList.remove('visivel');
  }, 2200);
}

function usuarioAtual() {
  if (!dados.logado) return null;
  return dados.usuarios.find(u => u.email === dados.logado) || null;
}

function exigirLogin(destino = ROTAS.entrar) {
  if (usuarioAtual()) return true;
  avisar('Entre na sua conta primeiro');
  setTimeout(() => {
    window.location.href = destino;
  }, 500);
  return false;
}

function acharLivro(id) {
  return dados.livros.find(l => Number(l.id) === Number(id)) || null;
}

function precoDoLivro(livro) {
  if (!livro) return 0;
  const u = usuarioAtual();
  const base = Number(livro.preco) || 0;
  return (u && u.tipo === 'empresa') ? base * 0.85 : base;
}

function mediaDoLivro(id) {
  const avaliacoesDoLivro = dados.avaliacoes.filter(a => Number(a.livro) === Number(id));
  if (!avaliacoesDoLivro.length) return 0;
  const soma = avaliacoesDoLivro.reduce((acc, a) => acc + (Number(a.nota) || 0), 0);
  return soma / avaliacoesDoLivro.length;
}

function desenharEstrelas(nota) {
  const cheias = Math.max(0, Math.min(5, Math.round(Number(nota) || 0)));
  return '★'.repeat(cheias) + '☆'.repeat(5 - cheias);
}

function atualizarMenu() {
  const logado = usuarioAtual();
  const carrinhoValido = dados.carrinho.filter(itemExiste);

  const qtdEl = pegar('qtd-carrinho');
  if (qtdEl) {
    qtdEl.textContent = carrinhoValido.reduce((total, item) => total + Math.max(1, Number(item.quantidade) || 1), 0);
  }

  const btnEntrar = pegar('botao-entrar');
  const btnSair = pegar('botao-sair');
  const btnConta = pegar('botao-conta');
  const btnTema = pegar('botao-tema');

  if (btnEntrar) btnEntrar.hidden = !!logado;
  if (btnSair) btnSair.hidden = !logado;

  if (btnConta) {
    btnConta.hidden = !logado;
    if (logado) {
      if (logado.tipo === 'admin') {
        btnConta.textContent = 'Painel admin';
        btnConta.href = ROTAS.admin;
      } else {
        btnConta.textContent = 'Minha conta';
        btnConta.href = ROTAS.painel;
      }
    }
  }

  if (btnTema) {
    btnTema.textContent = document.body.classList.contains('escuro') ? '☀ Modo claro' : '☾ Modo escuro';
  }
}

function acharItem(c) {
  if (!c) return null;
  if (c.origem === 'livro') return acharLivro(c.id);
  if (c.origem === 'sebo') {
    return dados.sebo.find(s => Number(s.id) === Number(c.id) && !s.vendido && s.tipo === 'vender') || null;
  }
  return null;
}

const itemExiste = (c) => !!acharItem(c);

function precoDoItem(c) {
  const item = acharItem(c);
  if (!item) return 0;
  return c.origem === 'livro' ? precoDoLivro(item) : (Number(item.preco) || 0);
}

function adicionarAoCarrinho(origem, id) {
  const candidato = { origem, id: Number(id) };
  if (!itemExiste(candidato)) {
    avisar('Item indisponível no momento');
    return;
  }
  const existente = dados.carrinho.find(c => c.origem === origem && Number(c.id) === Number(id));
  if (existente) existente.quantidade = Math.max(1, (Number(existente.quantidade) || 1) + 1);
  else dados.carrinho.push({ origem, id: Number(id), quantidade: 1 });
  salvar();
  atualizarMenu();
  avisar('Adicionado ao carrinho');
}

function mudarEstante(idLivro, estante) {
  if (!exigirLogin()) {
    desenharDetalhe();
    return;
  }
  dados.estantes = dados.estantes.filter(e => !(e.email === dados.logado && Number(e.livro) === Number(idLivro)));
  if (estante) {
    dados.estantes.push({ email: dados.logado, livro: Number(idLivro), estante });
  }
  salvar();
  avisar(estante ? 'Estante atualizada' : 'Removido da estante');
  if (pegar('lista-estante')) desenharEstantes();
  else desenharDetalhe();
}

function sair() {
  dados.logado = null;
  salvar();
  atualizarMenu();
  window.location.href = ROTAS.catalogo;
}

function trocarTema() {
  document.body.classList.toggle('escuro');
  try {
    localStorage.setItem('tema', document.body.classList.contains('escuro') ? 'escuro' : 'claro');
  } catch (erro) { /* ignora */ }
  atualizarMenu();
}

function alternarMenuMobile() {
  const nav = document.querySelector('nav');
  if (!nav) return;
  nav.classList.toggle('menu-aberto');
  const botao = nav.querySelector('.menu-toggle');
  if (botao) botao.setAttribute('aria-expanded', nav.classList.contains('menu-aberto') ? 'true' : 'false');
}

/* ========== INICIALIZAÇÃO COMUM A TODAS AS PÁGINAS ========== */

document.addEventListener('DOMContentLoaded', () => {
  try {
    if (localStorage.getItem('tema') === 'escuro') {
      document.body.classList.add('escuro');
    }
  } catch (erro) { /* ignora */ }

  atualizarMenu();
  normalizarCarrinho();

  const nav = document.querySelector('nav');
  if (nav && !nav.querySelector('.menu-toggle')) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'menu-toggle';
    botao.setAttribute('aria-label', 'Abrir menu');
    botao.setAttribute('aria-expanded', 'false');
    botao.textContent = '☰';
    botao.onclick = alternarMenuMobile;
    nav.prepend(botao);
  }
});
