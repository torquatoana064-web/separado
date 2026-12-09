/* =====================================================
   PÁGINA: DETALHES DO LIVRO (também usado pelo catálogo, que tem a tela de detalhe embutida)
   ===================================================== */

let livroAberto = dados.livroSelecionadoId || 1;

function abrirLivro(id) {
  livroAberto = Number(id);
  dados.livroSelecionadoId = livroAberto;
  salvar();
  if (pegar('pagina-detalhe')) {
    mostrarPagina('detalhe');
  } else {
    window.location.href = ROTAS.detalhes + '?id=' + id;
  }
}

function desenharDetalhe() {
  const detalheEl = pegar('detalhe-livro');
  if (!detalheEl) return;

  const idUrl = new URLSearchParams(window.location.search).get('id');
  if (idUrl) livroAberto = Number(idUrl);

  const livro = acharLivro(livroAberto) || dados.livros[0];
  if (!livro) {
    detalheEl.innerHTML = '<p>Livro não encontrado.</p>';
    return;
  }
  livroAberto = livro.id;

  let estanteAtual = '';
  const estanteEncontrada = dados.estantes.find(e => e.email === dados.logado && Number(e.livro) === Number(livro.id));
  if (estanteEncontrada) estanteAtual = estanteEncontrada.estante;

  const nomes = { lendo: 'Lendo', quero: 'Quero ler', lido: 'Lido', abandonei: 'Abandonei' };
  let opcoes = '<option value="">Fora das estantes</option>';
  for (const chave in nomes) {
    const marcada = chave === estanteAtual ? ' selected' : '';
    opcoes += `<option value="${chave}"${marcada}>${nomes[chave]}</option>`;
  }

  const media = mediaDoLivro(livro.id);
  detalheEl.innerHTML =
    `<h2>${seguro(livro.titulo)}</h2>` +
    `<p class="suave">${seguro(livro.autor)} · ${Number(livro.paginas || 0)} páginas</p>` +
    `<span class="etiqueta">${seguro(livro.categoria)}</span> ` +
    `<span class="estrelas">${desenharEstrelas(media)}</span> ` +
    `<span class="suave">${media ? media.toFixed(1) : 'sem avaliações'}</span>` +
    `<p>${seguro(livro.sinopse)}</p>` +
    `<p class="preco">${dinheiro(precoDoLivro(livro))}</p>` +
    `<button type="button" class="botao" onclick="adicionarAoCarrinho('livro', ${livro.id})">Adicionar ao carrinho</button>` +
    `<label style="display:block; margin-top:12px;">Minha estante</label>` +
    `<select onchange="mudarEstante(${livro.id}, this.value)">${opcoes}</select>`;

  const listaAv = pegar('lista-avaliacoes');
  if (listaAv) {
    let resenhas = '';
    dados.avaliacoes.forEach(a => {
      if (Number(a.livro) === Number(livro.id)) {
        resenhas += `<div class="linha"><span><b>${seguro(a.nome)}</b> <span class="estrelas">${desenharEstrelas(a.nota)}</span><br>${seguro(a.texto)}</span></div>`;
      }
    });
    listaAv.innerHTML = resenhas || '<p class="suave">Seja o primeiro a avaliar.</p>';
  }
}

function enviarAvaliacao(evento) {
  evento.preventDefault();
  if (!exigirLogin()) return;
  const u = usuarioAtual();
  const alvoLivro = Number(livroAberto || dados.livroSelecionadoId || 1);
  const texto = (pegar('texto-avaliacao')?.value || '').trim();
  const nota = Number(pegar('nota')?.value || 5);
  if (!texto) return;

  dados.avaliacoes = dados.avaliacoes.filter(a => !(a.email === dados.logado && Number(a.livro) === alvoLivro));
  dados.avaliacoes.push({
    livro: alvoLivro,
    email: dados.logado,
    nome: u ? u.nome : dados.logado,
    nota,
    texto
  });
  salvar();
  if (pegar('texto-avaliacao')) pegar('texto-avaliacao').value = '';
  avisar('Avaliação publicada');
  desenharDetalhe();
}

document.addEventListener('DOMContentLoaded', () => {
  if (pegar('detalhe-livro')) desenharDetalhe();
});
