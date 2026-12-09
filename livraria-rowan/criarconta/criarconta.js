/* =====================================================
   PÁGINA: ENTRAR / CRIAR CONTA
   ===================================================== */

let modoCadastro = false;

function alternarModo() {
  modoCadastro = !modoCadastro;
  if (pegar('campos-cadastro')) pegar('campos-cadastro').hidden = !modoCadastro;
  if (pegar('titulo-login')) pegar('titulo-login').textContent = modoCadastro ? 'Criar conta' : 'Entrar';
  if (pegar('botao-login')) pegar('botao-login').textContent = modoCadastro ? 'Criar conta' : 'Entrar';
  if (pegar('trocar-modo')) pegar('trocar-modo').textContent = modoCadastro ? 'Já tem conta? Entrar' : 'Não tem conta? Criar conta';
}

function enviarLogin(evento) {
  evento.preventDefault();
  const email = (pegar('email')?.value || '').trim().toLowerCase();
  const senha = pegar('senha')?.value || '';

  if (!email || !senha) return;

  if (modoCadastro) {
    const jaExiste = dados.usuarios.some(u => u.email === email);
    if (jaExiste) {
      avisar('Este e-mail já está cadastrado');
      return;
    }
    const nome = (pegar('nome-conta')?.value || '').trim();
    if (!nome) {
      pegar('nome-conta')?.classList.add('campo-erro');
      avisar('Informe seu nome ou razão social');
      return;
    }
    pegar('nome-conta')?.classList.remove('campo-erro');
    const tipo = pegar('tipo-conta')?.value || 'comum';
    dados.usuarios.push({ email, senha, nome, tipo });
  } else {
    const achou = dados.usuarios.find(u => u.email === email && u.senha === senha);
    if (!achou) {
      avisar('E-mail ou senha incorretos');
      return;
    }
  }

  dados.logado = email;
  salvar();
  avisar('Bem-vindo(a)!');

  const u = usuarioAtual();
  setTimeout(() => {
    window.location.href = (u && u.tipo === 'admin') ? ROTAS.admin : ROTAS.catalogo;
  }, 300);
}
