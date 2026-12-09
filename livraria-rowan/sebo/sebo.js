/* =====================================================
   PÁGINA: SEBO E EMPRÉSTIMOS
   ===================================================== */

function desenharSebo() {
  const listaEl = pegar('lista-sebo');
  if (!listaEl) return;

  const u = usuarioAtual();
  let html = '';
  dados.sebo.forEach(s => {
    if (s.vendido) return;
    let situacao = 'Para empréstimo';
    let botao = '';

    if (s.tipo === 'vender') {
      situacao = 'À venda · ' + dinheiro(s.preco);
      botao = `<button type="button" class="botao" onclick="adicionarAoCarrinho('sebo', ${s.id})">Adicionar ao carrinho</button>`;
    } else if (s.emprestadoPara) {
      situacao = 'Emprestado';
    } else if (u && u.email !== s.dono) {
      botao = `<button type="button" class="botao" onclick="pedirEmprestado(${s.id})">Pedir emprestado</button>`;
    }

    html += `<div class="caixa"><h3>${seguro(s.titulo)}</h3>` +
      `<p class="suave">${seguro(s.autor)} · oferecido por ${seguro(s.donoNome)}</p>` +
      `<span class="etiqueta">${situacao}</span><br>${botao}</div>`;
  });
  listaEl.innerHTML = html || '<p class="suave">Nenhum livro no sebo ainda.</p>';
}

function pedirEmprestado(id) {
  if (!exigirLogin()) return;
  const item = dados.sebo.find(s => Number(s.id) === Number(id));
  if (!item) return;
  item.emprestadoPara = dados.logado;
  salvar();
  avisar('Empréstimo solicitado');
  desenharSebo();
}

document.addEventListener('DOMContentLoaded', () => {
  if (pegar('lista-sebo')) desenharSebo();
});
