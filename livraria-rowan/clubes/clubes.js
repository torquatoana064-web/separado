/* =====================================================
   PÁGINA: CLUBES DE LEITURA
   ===================================================== */

function desenharClubes() {
  const listaEl = pegar('lista-clubes');
  if (!listaEl) return;

  const u = usuarioAtual();
  let html = '';
  dados.clubes.forEach(c => {
    let botao = '';
    if (u && u.tipo !== 'admin' && c.dono !== u.email) {
      const participa = Array.isArray(c.membros) && c.membros.includes(u.email);
      botao = `<button type="button" class="botao ${participa ? 'vazio' : ''}" onclick="entrarOuSairDoClube(${c.id})">${participa ? 'Sair do clube' : 'Participar'}</button>`;
    }
    html += `<div class="caixa"><h3>${seguro(c.nome)}</h3><p>${seguro(c.descricao)}</p>` +
      `<p class="suave">${c.membros ? c.membros.length : 0} membro(s)</p>${botao}</div>`;
  });
  listaEl.innerHTML = html || '<p class="suave">Nenhum clube cadastrado.</p>';
}

function entrarOuSairDoClube(id) {
  if (!exigirLogin()) return;
  const clube = dados.clubes.find(c => Number(c.id) === Number(id));
  if (!clube) return;
  if (!Array.isArray(clube.membros)) clube.membros = [];

  const posicao = clube.membros.indexOf(dados.logado);
  if (posicao < 0) clube.membros.push(dados.logado);
  else clube.membros.splice(posicao, 1);
  salvar();
  desenharClubes();
}

document.addEventListener('DOMContentLoaded', () => {
  if (pegar('lista-clubes')) desenharClubes();
});
