/* =====================================================
   PÁGINA: MINHA CONTA (painel do usuário)
   ===================================================== */

const nomesDeConta = { comum: 'Conta comum', empresa: 'Conta empresarial', admin: 'Administrador' };

function criarClube(evento) {
  evento.preventDefault();
  if (!exigirLogin()) return;
  const u = usuarioAtual();
  if (u && u.tipo === 'admin') {
    avisar('Administradores gerenciam clubes no painel admin.');
    return;
  }

  const nome = (pegar('clube-nome')?.value || '').trim();
  const desc = (pegar('clube-desc')?.value || '').trim();
  if (!nome || !desc) return;

  dados.clubes.push({
    id: Date.now(),
    nome,
    descricao: desc,
    dono: dados.logado,
    membros: [dados.logado]
  });
  salvar();
  if (pegar('clube-nome')) pegar('clube-nome').value = '';
  if (pegar('clube-desc')) pegar('clube-desc').value = '';
  avisar('Clube criado!');
  window.location.href = ROTAS.clubes;
}

function desenharPainel() {
  const u = usuarioAtual();
  if (!u) {
    window.location.href = ROTAS.entrar;
    return;
  }

  if (pegar('painel-titulo')) pegar('painel-titulo').textContent = 'Olá, ' + u.nome;
  if (pegar('painel-info')) {
    pegar('painel-info').textContent = (nomesDeConta[u.tipo] || u.tipo) + ' · ' + u.email +
      (u.tipo === 'empresa' ? ' · 15% de desconto nos livros novos' : '');
  }

  if (pegar('area-clube')) pegar('area-clube').hidden = u.tipo === 'admin';
  if (pegar('area-sebo')) pegar('area-sebo').hidden = u.tipo !== 'comum';

  if (pegar('lista-pedidos')) {
    let pedidos = '';
    dados.pedidos.forEach(p => {
      if (p.email === u.email || u.tipo === 'admin') {
        pedidos += `<div class="linha"><span>${seguro(p.data)}: ${seguro((p.itens || []).join(', '))}</span><b>${dinheiro(p.total)}</b></div>`;
      }
    });
    pegar('lista-pedidos').innerHTML = pedidos || '<p class="suave">Nenhum pedido ainda.</p>';
  }

  if (pegar('lista-anuncios')) {
    let anuncios = '';
    dados.sebo.forEach(s => {
      if (s.dono === u.email) {
        anuncios += `<div class="linha"><span>${seguro(s.titulo)} <span class="etiqueta">${seguro(s.tipo)}</span></span><span>` +
          (s.emprestadoPara ? `<button type="button" class="botao vazio" onclick="devolverLivro(${s.id})">Devolvido</button> ` : '') +
          `<button type="button" class="botao perigo" onclick="removerAnuncio(${s.id})">Remover</button></span></div>`;
      }
    });
    pegar('lista-anuncios').innerHTML = anuncios || '<p class="suave">Você ainda não anunciou livros.</p>';
  }
}

function anunciarLivro(evento) {
  evento.preventDefault();
  if (!exigirLogin()) return;
  const u = usuarioAtual();
  const tipo = pegar('sebo-tipo')?.value || 'emprestar';
  const preco = tipo === 'vender' ? Math.max(0, Number(pegar('sebo-preco')?.value) || 0) : 0;

  dados.sebo.push({
    id: Date.now(),
    titulo: (pegar('sebo-titulo')?.value || '').trim(),
    autor: (pegar('sebo-autor')?.value || '').trim(),
    tipo,
    preco,
    dono: u.email,
    donoNome: u.nome,
    emprestadoPara: null,
    vendido: false
  });
  salvar();
  evento.target.reset();
  avisar('Anúncio publicado');
  desenharPainel();
}

function devolverLivro(id) {
  const item = dados.sebo.find(s => Number(s.id) === Number(id));
  if (!item) return;
  item.emprestadoPara = null;
  salvar();
  desenharPainel();
}

function removerAnuncio(id) {
  dados.sebo = dados.sebo.filter(s => Number(s.id) !== Number(id));
  salvar();
  desenharPainel();
}

document.addEventListener('DOMContentLoaded', () => {
  if (pegar('pagina-painel')) desenharPainel();
});
