/* =====================================================
   PÁGINA: ESTANTES
   ===================================================== */

function desenharEstantes() {
  const filtroEl = pegar('filtro-estante');
  const listaEl = pegar('lista-estante');
  if (!filtroEl || !listaEl) return;

  const filtro = filtroEl.value;
  if (!usuarioAtual()) {
    listaEl.innerHTML = '<p>Entre na sua conta para usar as estantes. <a href="' + ROTAS.entrar + '">Entrar</a></p>';
    return;
  }

  let html = '';
  dados.estantes.forEach(e => {
    if (e.email === dados.logado && e.estante === filtro) {
      const livro = acharLivro(e.livro);
      if (livro) {
        html += `<div class="linha"><span><b>${seguro(livro.titulo)}</b><br><span class="suave">${seguro(livro.autor)}</span></span>` +
          `<button type="button" class="botao vazio" onclick="mudarEstante(${livro.id}, '')">Remover</button></div>`;
      }
    }
  });
  listaEl.innerHTML = html || '<p class="suave">Nenhum livro nesta estante.</p>';
}

document.addEventListener('DOMContentLoaded', () => {
  if (pegar('lista-estante')) desenharEstantes();
});
