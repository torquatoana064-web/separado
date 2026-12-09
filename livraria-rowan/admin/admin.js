/* =====================================================
   PÁGINA: PAINEL DO ADMINISTRADOR
   ===================================================== */

function iniciarPaginaAdmin() {
  const u = usuarioAtual();
  if (!u || u.tipo !== 'admin') {
    avisar('Acesso restrito aos administradores.');
    setTimeout(() => {
      window.location.href = ROTAS.entrar;
    }, 500);
    return;
  }
  if (pegar('admin-boas-vindas')) {
    pegar('admin-boas-vindas').textContent = 'Logado como ' + u.nome + ' (' + u.email + ')';
  }
  desenharAdminCompleto();
  mostrarAbaAdmin('livros');
}

function desenharAdminCompleto() {
  if (!pegar('admin-resumo')) return;

  const totalVendas = dados.pedidos.reduce((soma, p) => soma + (Number(p.total) || 0), 0);
  pegar('admin-resumo').innerHTML =
    `<div class="caixa" style="margin:0"><b>Livros no catálogo:</b> ${dados.livros.length}</div>` +
    `<div class="caixa" style="margin:0"><b>Usuários:</b> ${dados.usuarios.length}</div>` +
    `<div class="caixa" style="margin:0"><b>Clubes ativos:</b> ${dados.clubes.length}</div>` +
    `<div class="caixa" style="margin:0"><b>Faturamento total:</b> ${dinheiro(totalVendas)}</div>`;

  let htmlLivros = '';
  dados.livros.forEach(l => {
    htmlLivros += `<div class="linha">` +
      `<span><b>${seguro(l.titulo)}</b> — ${seguro(l.autor)} <span class="etiqueta">${seguro(l.categoria)}</span></span>` +
      `<span>` +
        `<button type="button" class="botao vazio" onclick="alterarPrecoLivro(${l.id})">${dinheiro(l.preco)} (editar)</button> ` +
        `<button type="button" class="botao perigo" onclick="excluirLivroAdmin(${l.id})">Excluir</button>` +
      `</span></div>`;
  });
  pegar('admin-livros').innerHTML = htmlLivros || '<p class="suave">Nenhum livro cadastrado.</p>';

  let htmlUsuarios = '';
  dados.usuarios.forEach(x => {
    const ehOProprioAdmin = x.email === dados.logado;
    htmlUsuarios += `<div class="linha">` +
      `<span><b>${seguro(x.nome)}</b> (${seguro(x.email)}) <span class="etiqueta">${seguro(x.tipo)}</span></span>` +
      `<span>` +
        (!ehOProprioAdmin
          ? `<button type="button" class="botao vazio" onclick="alternarTipoUsuario('${seguro(x.email)}')">Mudar Cargo</button> ` +
            `<button type="button" class="botao perigo" onclick="excluirUsuarioAdmin('${seguro(x.email)}')">Excluir</button>`
          : `<span class="suave">Conta atual</span>`) +
      `</span></div>`;
  });
  pegar('admin-usuarios').innerHTML = htmlUsuarios;

  let htmlClubes = '';
  dados.clubes.forEach(c => {
    htmlClubes += `<div class="linha">` +
      `<span><b>${seguro(c.nome)}</b> · Criado por ${seguro(c.dono)} (${c.membros ? c.membros.length : 0} membros)</span>` +
      `<button type="button" class="botao perigo" onclick="excluirClubeAdmin(${c.id})">Excluir</button></div>`;
  });
  pegar('admin-clubes').innerHTML = htmlClubes || '<p class="suave">Nenhum clube ativo.</p>';

  let htmlSebo = '';
  dados.sebo.forEach(s => {
    const status = s.vendido ? 'Vendido' : (s.emprestadoPara ? 'Emprestado para ' + s.emprestadoPara : 'Disponível');
    htmlSebo += `<div class="linha">` +
      `<span><b>${seguro(s.titulo)}</b> (${seguro(s.tipo)}) · Dono: ${seguro(s.donoNome)} <span class="etiqueta">${seguro(status)}</span></span>` +
      `<button type="button" class="botao perigo" onclick="excluirSeboAdmin(${s.id})">Remover Anúncio</button></div>`;
  });
  pegar('admin-sebo').innerHTML = htmlSebo || '<p class="suave">Nenhum anúncio no sebo.</p>';

  let htmlAvaliacoes = '';
  dados.avaliacoes.forEach((a, index) => {
    const livro = acharLivro(a.livro);
    const tituloLivro = livro ? livro.titulo : 'Livro removido';
    htmlAvaliacoes += `<div class="linha">` +
      `<span><b>${seguro(a.nome)}</b> em <i>${seguro(tituloLivro)}</i> (${desenharEstrelas(a.nota)})<br>` +
      `<span class="suave">"${seguro(a.texto)}"</span></span>` +
      `<button type="button" class="botao perigo" onclick="excluirAvaliacaoAdmin(${index})">Apagar</button></div>`;
  });
  pegar('admin-avaliacoes').innerHTML = htmlAvaliacoes || '<p class="suave">Nenhuma avaliação publicada.</p>';

  let htmlPedidos = '';
  dados.pedidos.forEach(p => {
    htmlPedidos += `<div class="linha">` +
      `<span><b>${seguro(p.data)}</b> · Cliente: ${seguro(p.email)}<br><span class="suave">${seguro((p.itens || []).join(', '))}</span></span>` +
      `<b>${dinheiro(p.total)}</b></div>`;
  });
  pegar('admin-pedidos').innerHTML = htmlPedidos || '<p class="suave">Nenhum pedido registrado.</p>';
}

function adicionarLivroAdmin(evento) {
  evento.preventDefault();
  const maxId = dados.livros.reduce((m, l) => Math.max(m, Number(l.id) || 0), 0);
  dados.livros.push({
    id: maxId + 1,
    titulo: (pegar('livro-titulo')?.value || '').trim(),
    autor: (pegar('livro-autor')?.value || '').trim(),
    preco: Math.max(0, Number(pegar('livro-preco')?.value) || 0),
    categoria: (pegar('livro-categoria')?.value || '').trim(),
    paginas: Math.max(1, Number(pegar('livro-paginas')?.value) || 1),
    sinopse: (pegar('livro-sinopse')?.value || '').trim()
  });
  salvar();
  evento.target.reset();
  avisar('Livro adicionado ao catálogo!');
  desenharAdminCompleto();
}

function alterarPrecoLivro(id) {
  const livro = acharLivro(id);
  if (!livro) return;
  const novoPreco = prompt(`Novo preço para "${livro.titulo}" (R$):`, livro.preco);
  if (novoPreco !== null && novoPreco.trim() !== '' && !isNaN(Number(novoPreco)) && Number(novoPreco) >= 0) {
    livro.preco = Number(novoPreco);
    salvar();
    avisar('Preço atualizado!');
    desenharAdminCompleto();
  }
}

function alternarTipoUsuario(email) {
  const u = dados.usuarios.find(user => user.email === email);
  if (!u) return;
  const ordem = ['comum', 'empresa', 'admin'];
  u.tipo = ordem[(ordem.indexOf(u.tipo) + 1) % ordem.length];
  salvar();
  avisar(`Cargo de ${u.nome} alterado para ${u.tipo}`);
  desenharAdminCompleto();
}

function excluirUsuarioAdmin(email) {
  if (!confirm(`Tem certeza que deseja excluir o usuário ${email}?`)) return;
  
  dados.usuarios = dados.usuarios.filter(u => u.email !== email);
  dados.clubes = dados.clubes.filter(c => c.dono !== email);
  dados.clubes.forEach(c => {
    c.membros = (c.membros || []).filter(m => m !== email);
  });
  dados.sebo = dados.sebo.filter(s => s.dono !== email);
  dados.avaliacoes = dados.avaliacoes.filter(a => a.email !== email);
  dados.estantes = dados.estantes.filter(e => e.email !== email);

  salvar();
  avisar('Usuário removido.');
  desenharAdminCompleto();
}

function excluirClubeAdmin(id) {
  dados.clubes = dados.clubes.filter(c => Number(c.id) !== Number(id));
  salvar();
  avisar('Clube removido.');
  desenharAdminCompleto();
}

function excluirSeboAdmin(id) {
  dados.sebo = dados.sebo.filter(s => Number(s.id) !== Number(id));
  salvar();
  avisar('Anúncio do sebo removido.');
  desenharAdminCompleto();
}

function excluirLivroAdmin(id) {
  if (!confirm('Excluir este livro?')) return;
  dados.livros = dados.livros.filter(l => Number(l.id) !== Number(id));
  dados.avaliacoes = dados.avaliacoes.filter(a => Number(a.livro) !== Number(id));
  dados.estantes = dados.estantes.filter(e => Number(e.livro) !== Number(id));
  salvar();
  avisar('Livro excluído.');
  desenharAdminCompleto();
}

function excluirAvaliacaoAdmin(index) {
  dados.avaliacoes.splice(index, 1);
  salvar();
  avisar('Avaliação apagada.');
  desenharAdminCompleto();
}

function resetarSistema() {
  if (!confirm('Isso apagará todos os novos cadastros, pedidos e livros adicionados. Continuar?')) return;
  localStorage.removeItem('livraria');
  dados = clonar(dadosIniciais);
  dados.logado = 'admin@scriptorium.com';
  salvar();
  avisar('Dados restaurados!');
  desenharAdminCompleto();
}

function mostrarAbaAdmin(nome) {
  const palavras = {
    livros: ['Novo Livro', 'Catálogo de Livros'],
    usuarios: ['Usuários Cadastrados'],
    clubes: ['Clubes de Leitura'],
    sebo: ['Anúncios do Sebo'],
    avaliacoes: ['Avaliações e Resenhas'],
    pedidos: ['Todos os Pedidos']
  };
  const caixas = document.querySelectorAll('#pagina-admin-completa .caixa');
  caixas.forEach(caixa => {
    const titulo = caixa.querySelector('h3')?.textContent || '';
    caixa.hidden = !(palavras[nome] || []).some(texto => titulo.includes(texto));
  });
  document.querySelectorAll('.admin-abas button').forEach(botao => {
    botao.classList.toggle('vazio', botao.textContent.toLowerCase() !== nome);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  iniciarPaginaAdmin();
});
