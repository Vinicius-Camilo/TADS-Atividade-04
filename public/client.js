// Conectar ao servidor Socket.io
const socket = io();

// Elementos do DOM
const registroSection = document.getElementById('registro-section');
const jogoSection = document.getElementById('jogo-section');
const inputNome = document.getElementById('input-nome');
const btnRegistrar = document.getElementById('btn-registrar');
const nomeJogadorSpan = document.getElementById('nome-jogador');
const pontosJogadorSpan = document.getElementById('pontos-jogador');
const escudoImg = document.getElementById('escudo-img');
const loadingEscudo = document.getElementById('loading-escudo');
const ligaBadge = document.getElementById('liga-badge');
const inputResposta = document.getElementById('input-resposta');
const btnResponder = document.getElementById('btn-responder');
const feedbackMensagem = document.getElementById('feedback-mensagem');
const rankingContainer = document.getElementById('ranking-container');

// Variáveis de estado
let nomeJogador = '';
let pontosJogador = 0;
let escudoAtivo = false;

// Função para registrar jogador
function registrarJogador() {
  const nome = inputNome.value.trim();
  
  if (!nome) {
    alert('Por favor, digite seu nome!');
    return;
  }
  
  nomeJogador = nome;
  socket.emit('registrar-jogador', nome);
}

// Função para enviar resposta
function enviarResposta() {
  const resposta = inputResposta.value.trim();
  
  if (!resposta) {
    mostrarFeedback('Digite o nome do time!', false);
    return;
  }
  
  if (!escudoAtivo) {
    mostrarFeedback('Aguarde o próximo escudo!', false);
    return;
  }
  
  // Desabilitar input e botão durante o processamento
  inputResposta.disabled = true;
  btnResponder.disabled = true;
  
  socket.emit('enviar-resposta', resposta);
}

// Função para mostrar feedback
function mostrarFeedback(mensagem, correto) {
  feedbackMensagem.textContent = mensagem;
  feedbackMensagem.className = 'feedback-mensagem';
  
  if (correto) {
    feedbackMensagem.classList.add('correto');
  } else if (mensagem) {
    feedbackMensagem.classList.add('incorreto');
  }
  
  // Limpar feedback após alguns segundos
  if (!correto) {
    setTimeout(() => {
      feedbackMensagem.textContent = '';
      feedbackMensagem.className = 'feedback-mensagem';
    }, 3000);
  }
}

// Função para atualizar ranking
function atualizarRanking(ranking) {
  if (!ranking || ranking.length === 0) {
    rankingContainer.innerHTML = '<p class="ranking-empty">Nenhum jogador ainda...</p>';
    return;
  }
  
  rankingContainer.innerHTML = ranking.map((jogador, index) => {
    let classe = 'ranking-item';
    if (jogador.posicao === 1) classe += ' top-1';
    else if (jogador.posicao === 2) classe += ' top-2';
    else if (jogador.posicao === 3) classe += ' top-3';
    
    let emoji = '';
    if (jogador.posicao === 1) emoji = '🥇';
    else if (jogador.posicao === 2) emoji = '🥈';
    else if (jogador.posicao === 3) emoji = '🥉';
    else emoji = `${jogador.posicao}º`;
    
    return `
      <div class="${classe}">
        <div class="ranking-posicao">${emoji}</div>
        <div class="ranking-nome">${jogador.nome}</div>
        <div class="ranking-pontos">${jogador.pontos} pts</div>
      </div>
    `;
  }).join('');
}

// Event Listeners
btnRegistrar.addEventListener('click', registrarJogador);
inputNome.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') registrarJogador();
});

btnResponder.addEventListener('click', enviarResposta);
inputResposta.addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && !inputResposta.disabled) enviarResposta();
});

// Socket.io Event Handlers

// Jogador registrado com sucesso
socket.on('jogador-registrado', (data) => {
  nomeJogador = data.nome;
  nomeJogadorSpan.textContent = nomeJogador;
  pontosJogadorSpan.textContent = '0';
  
  // Esconder tela de registro e mostrar jogo
  registroSection.classList.add('hidden');
  jogoSection.classList.remove('hidden');
  
  console.log(`✅ Registrado como: ${nomeJogador}`);
});

// Novo escudo recebido
socket.on('novo-escudo', (escudo) => {
  console.log('🎯 Novo escudo recebido:', escudo);
  
  escudoAtivo = true;
  
  // Atualizar imagem do escudo
  escudoImg.src = escudo.url;
  escudoImg.classList.remove('hidden');
  loadingEscudo.classList.add('hidden');
  
  // Atualizar badge da liga
  ligaBadge.textContent = escudo.liga;
  
  // Habilitar input e botão
  inputResposta.disabled = false;
  btnResponder.disabled = false;
  inputResposta.value = '';
  inputResposta.focus();
  
  // Limpar feedback
  feedbackMensagem.textContent = '';
  feedbackMensagem.className = 'feedback-mensagem';
});

// Resultado da resposta
socket.on('resposta-resultado', (resultado) => {
  console.log('📊 Resultado:', resultado);
  
  mostrarFeedback(resultado.mensagem, resultado.correto);
  pontosJogador = resultado.pontos;
  pontosJogadorSpan.textContent = pontosJogador;
  
  if (resultado.correto) {
    // Desativar escudo atual
    escudoAtivo = false;
    inputResposta.value = '';
    inputResposta.disabled = true;
    btnResponder.disabled = true;
    
    // Mostrar loading para próximo escudo
    escudoImg.classList.add('hidden');
    loadingEscudo.classList.remove('hidden');
    ligaBadge.textContent = 'Aguardando...';
    
    // Limpar feedback correto após 5 segundos
    setTimeout(() => {
      feedbackMensagem.textContent = '';
      feedbackMensagem.className = 'feedback-mensagem';
    }, 5000);
  } else {
    // Permitir nova tentativa
    inputResposta.disabled = false;
    btnResponder.disabled = false;
    inputResposta.value = '';
    inputResposta.focus();
  }
});

// Atualizar ranking
socket.on('atualizar-ranking', (ranking) => {
  console.log('🏆 Ranking atualizado:', ranking);
  atualizarRanking(ranking);
});

// Erro
socket.on('erro', (mensagem) => {
  console.error('❌ Erro:', mensagem);
  alert(mensagem);
});

// Conexão estabelecida
socket.on('connect', () => {
  console.log('✅ Conectado ao servidor');
});

// Desconexão
socket.on('disconnect', () => {
  console.log('❌ Desconectado do servidor');
  alert('Você foi desconectado do servidor. Recarregue a página para reconectar.');
});

// Focar no input de nome ao carregar
window.addEventListener('DOMContentLoaded', () => {
  inputNome.focus();
});
