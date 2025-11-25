const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

// Servir arquivos estáticos da pasta public
app.use(express.static(path.join(__dirname, 'public')));

// Carregar escudos do arquivo JSON
let escudos = [];
try {
  const data = fs.readFileSync(path.join(__dirname, 'escudos.json'), 'utf8');
  escudos = JSON.parse(data);
  console.log(`✅ ${escudos.length} escudos carregados com sucesso!`);
} catch (error) {
  console.error('❌ Erro ao carregar escudos.json:', error);
  process.exit(1);
}

// Armazenar informações dos jogadores
const jogadores = new Map(); // { socketId: { nome, pontos } }
let escudoAtual = null;
let indiceEscudoAtual = -1;

// Função para normalizar strings (remover acentos e converter para minúsculas)
function normalizar(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

// Função para verificar se a resposta está correta
function verificarResposta(resposta, escudo) {
  const respostaNormalizada = normalizar(resposta);
  const nomeNormalizado = normalizar(escudo.nome);
  
  // Verifica se acertou o nome principal
  if (respostaNormalizada === nomeNormalizado) {
    return true;
  }
  
  // Verifica se acertou alguma alternativa
  if (escudo.alternativas && Array.isArray(escudo.alternativas)) {
    return escudo.alternativas.some(alt => normalizar(alt) === respostaNormalizada);
  }
  
  return false;
}

// Função para obter o ranking ordenado
function obterRanking() {
  const ranking = Array.from(jogadores.values())
    .sort((a, b) => b.pontos - a.pontos)
    .map((jogador, index) => ({
      posicao: index + 1,
      nome: jogador.nome,
      pontos: jogador.pontos
    }));
  return ranking;
}

// Função para enviar um novo escudo aleatório
function enviarNovoEscudo() {
  if (escudos.length === 0) return;
  
  // Selecionar um escudo diferente do atual
  let novoIndice;
  do {
    novoIndice = Math.floor(Math.random() * escudos.length);
  } while (novoIndice === indiceEscudoAtual && escudos.length > 1);
  
  indiceEscudoAtual = novoIndice;
  escudoAtual = escudos[novoIndice];
  
  // Enviar apenas a URL e a liga (sem revelar o nome)
  io.emit('novo-escudo', {
    url: escudoAtual.url,
    liga: escudoAtual.liga
  });
  
  console.log(`🎯 Novo escudo enviado: ${escudoAtual.nome}`);
}

// Gerenciar conexões Socket.io
io.on('connection', (socket) => {
  console.log(`👤 Novo jogador conectado: ${socket.id}`);
  
  // Registrar novo jogador
  socket.on('registrar-jogador', (nomeJogador) => {
    const nome = nomeJogador.trim() || `Jogador_${socket.id.substring(0, 5)}`;
    jogadores.set(socket.id, { nome, pontos: 0 });
    
    console.log(`✅ Jogador registrado: ${nome}`);
    
    // Enviar confirmação ao jogador
    socket.emit('jogador-registrado', { nome });
    
    // Enviar escudo atual se houver
    if (escudoAtual) {
      socket.emit('novo-escudo', {
        url: escudoAtual.url,
        liga: escudoAtual.liga
      });
    }
    
    // Enviar ranking atualizado para todos
    io.emit('atualizar-ranking', obterRanking());
  });
  
  // Receber resposta do jogador
  socket.on('enviar-resposta', (resposta) => {
    const jogador = jogadores.get(socket.id);
    
    if (!jogador) {
      socket.emit('erro', 'Você precisa se registrar primeiro!');
      return;
    }
    
    if (!escudoAtual) {
      socket.emit('erro', 'Nenhum escudo ativo no momento.');
      return;
    }
    
    // Verificar se a resposta está correta
    const acertou = verificarResposta(resposta, escudoAtual);
    
    if (acertou) {
      jogador.pontos += 1;
      jogadores.set(socket.id, jogador);
      
      socket.emit('resposta-resultado', {
        correto: true,
        mensagem: `🎉 Correto! ${escudoAtual.nome}`,
        pontos: jogador.pontos
      });
      
      console.log(`✅ ${jogador.nome} acertou! Pontos: ${jogador.pontos}`);
      
      // Atualizar ranking para todos
      io.emit('atualizar-ranking', obterRanking());
      
      // Enviar novo escudo após 2 segundos
      setTimeout(enviarNovoEscudo, 2000);
    } else {
      socket.emit('resposta-resultado', {
        correto: false,
        mensagem: '❌ Resposta incorreta. Tente novamente!',
        pontos: jogador.pontos
      });
      
      console.log(`❌ ${jogador.nome} errou.`);
    }
  });
  
  // Desconexão do jogador
  socket.on('disconnect', () => {
    const jogador = jogadores.get(socket.id);
    if (jogador) {
      console.log(`👋 ${jogador.nome} desconectou.`);
      jogadores.delete(socket.id);
      
      // Atualizar ranking para todos
      io.emit('atualizar-ranking', obterRanking());
    }
  });
});

// Iniciar servidor
server.listen(PORT, () => {
  console.log(`\n🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📊 ${escudos.length} escudos disponíveis no jogo\n`);
  
  // Enviar primeiro escudo após 3 segundos
  setTimeout(enviarNovoEscudo, 3000);
  
  // Enviar novo escudo a cada 30 segundos (se ninguém acertar)
  setInterval(() => {
    if (jogadores.size > 0) {
      enviarNovoEscudo();
    }
  }, 30000);
});
