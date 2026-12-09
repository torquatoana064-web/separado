/* =====================================================
   PÁGINA: CATÁLOGO
   ===================================================== */

function mostrarPagina(nome) {
  const paginas = document.querySelectorAll('.pagina');
  if (!paginas.length) return;

  paginas.forEach(pagina => pagina.classList.remove('ativa'));
  const alvo = pegar('pagina-' + nome);
  if (alvo) alvo.classList.add('ativa');

  if (nome === 'catalogo') desenharCatalogo();
  if (nome === 'detalhe') desenharDetalhe();
  atualizarMenu();
  window.scrollTo(0, 0);
}

function desenharCatalogo() {
  const seletor = pegar('filtro-categoria');
  const lista = pegar('lista-livros');
  const buscaEl = pegar('busca');
  if (!seletor || !lista) return;

  const escolhida = seletor.value;
  const categorias = [...new Set(dados.livros.map(l => l.categoria).filter(Boolean))];

  let opcoes = '<option value="">Todas as categorias</option>';
  categorias.forEach(c => {
    opcoes += `<option value="${seguro(c)}">${seguro(c)}</option>`;
  });
  seletor.innerHTML = opcoes;
  if (categorias.includes(escolhida)) seletor.value = escolhida;

  const busca = buscaEl ? buscaEl.value.trim().toLowerCase() : '';
  const ordenacao = pegar('ordenacao-catalogo')?.value || 'padrao';
  const cores = [8, 18, 28, 40, 350];
  
  let livros = dados.livros.filter(livro => {
    const achouNaBusca = (livro.titulo + ' ' + livro.autor).toLowerCase().includes(busca);
    const categoriaCerta = !seletor.value || livro.categoria === seletor.value;
    return achouNaBusca && categoriaCerta;
  });

  if (ordenacao === 'titulo') livros.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
  if (ordenacao === 'preco-menor') livros.sort((a, b) => Number(a.preco) - Number(b.preco));
  if (ordenacao === 'preco-maior') livros.sort((a, b) => Number(b.preco) - Number(a.preco));
  if (ordenacao === 'avaliacao') livros.sort((a, b) => mediaDoLivro(b.id) - mediaDoLivro(a.id));

  let html = '';
  livros.forEach(livro => {
    const media = mediaDoLivro(livro.id);
    html += `<div class="cartao" onclick="abrirLivro(${livro.id})">` +
      `<div class="capa" style="background:hsl(${cores[Number(livro.id) % 5]},70%,32%)">${seguro(livro.titulo)}</div>` +
      `<div class="cartao-corpo">` +
        `<span class="suave">${seguro(livro.autor)}</span>` +
        `<span class="estrelas">${desenharEstrelas(media)}</span>` +
        `<span class="etiqueta">${seguro(livro.categoria)}</span>` +
        `<span class="preco">${dinheiro(precoDoLivro(livro))}</span>` +
        `<button type="button" class="botao" onclick="event.stopPropagation(); adicionarAoCarrinho('livro', ${livro.id})">Adicionar</button>` +
      `</div></div>`;
  });

  lista.innerHTML = html || '<p>Nenhum livro encontrado.</p>';
  const resultado = pegar('resultado-busca');
  if (resultado) resultado.textContent = livros.length + (livros.length === 1 ? ' livro encontrado.' : ' livros encontrados.');
}

document.addEventListener('DOMContentLoaded', () => {
  if (pegar('lista-livros')) desenharCatalogo();
});
