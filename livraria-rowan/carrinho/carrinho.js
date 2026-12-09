/* =====================================================
   PÁGINA: CARRINHO
   ===================================================== */

function removerDoCarrinho(posicao) {
  dados.carrinho.splice(posicao, 1);
  salvar();
  desenharCarrinho();
  atualizarMenu();
}

function alterarQuantidadeCarrinho(posicao, quantidade) {
  const item = dados.carrinho[posicao];
  if (!item) return;
  item.quantidade = Math.max(1, Math.min(99, Number(quantidade) || 1));
  salvar();
  desenharCarrinho();
  atualizarMenu();
}

function desenharCarrinho() {
  const listaEl = pegar('lista-carrinho');
  const totalEl = pegar('total-carrinho');
  const btnComprar = pegar('botao-comprar');
  if (!listaEl) return;

  dados.carrinho = dados.carrinho.filter(itemExiste);
  salvar();

  let html = '';
  let total = 0;

  dados.carrinho.forEach((c, posicao) => {
    const item = acharItem(c);
    if (!item) return;
    const preco = precoDoItem(c);
    const quantidade = Math.max(1, Number(c.quantidade) || 1);
    const subtotal = preco * quantidade;
    total += subtotal;

    html += `<div class="linha"><span>${seguro(item.titulo)}` +
      (c.origem === 'sebo' ? ' <span class="etiqueta">sebo</span>' : '') +
      `<br><span class="suave">${seguro(item.autor)}</span></span>` +
      `<span><label class="suave">Qtd.</label> <input class="quantidade-carrinho" type="number" min="1" max="99" value="${quantidade}" aria-label="Quantidade de ${seguro(item.titulo)}" onchange="alterarQuantidadeCarrinho(${posicao}, this.value)"> ` +
      `${dinheiro(subtotal)} ` +
      `<button type="button" class="botao vazio" onclick="removerDoCarrinho(${posicao})" aria-label="Remover ${seguro(item.titulo)} do carrinho">remover</button></span></div>`;
  });

  listaEl.innerHTML = html || '<p class="suave">Seu carrinho está vazio.</p>';
  if (totalEl) totalEl.textContent = html ? 'Total: ' + dinheiro(total) : '';
  if (btnComprar) btnComprar.hidden = !html;
}

function finalizarCompra() {
  if (!exigirLogin()) return;
  const itens = dados.carrinho.filter(itemExiste);
  if (!itens.length) {
    avisar('Seu carrinho está vazio');
    return;
  }

  let total = 0;
  const titulos = [];
  itens.forEach(c => {
    const item = acharItem(c);
    const quantidade = Math.max(1, Number(c.quantidade) || 1);
    total += precoDoItem(c) * quantidade;
    titulos.push(quantidade > 1 ? `${item.titulo} (${quantidade} unidades)` : item.titulo);
    if (c.origem === 'sebo') item.vendido = true;
  });

  dados.pedidos.push({
    email: dados.logado,
    itens: titulos,
    total,
    data: new Date().toLocaleDateString('pt-BR')
  });
  dados.carrinho = [];
  salvar();
  avisar('Pedido realizado! (simulação)');
  window.location.href = ROTAS.painel;
}

document.addEventListener('DOMContentLoaded', () => {
  if (pegar('lista-carrinho')) desenharCarrinho();
});
