# ⚽ Quiz dos Escudos de Futebol

Um jogo multiplayer em tempo real onde você testa seus conhecimentos sobre os escudos dos times brasileiros!

## 🎮 Como Jogar

1. **Entre no jogo**: Digite seu nome e clique em "Entrar no Jogo"
2. **Identifique o escudo**: Um escudo de time será exibido na tela
3. **Digite sua resposta**: Escreva o nome do time no campo de texto
4. **Envie**: Clique no botão "Enviar" ou pressione Enter
5. **Ganhe pontos**: Se acertar, você ganha +1 ponto! ⭐
6. **Vença**: O jogador com mais pontos lidera o ranking! 🏆

### 💡 Dicas

- Você pode usar o **nome completo** do time (ex: "Flamengo", "Corinthians")
- Ou usar **apelidos** populares (ex: "Mengão", "Timão", "Verdão")
- As respostas **não são case-sensitive** (maiúsculas/minúsculas não importam)
- **Acentos são ignorados** (você pode escrever "Gremio" ou "Grêmio")

## 🚀 Instalação

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão 14 ou superior)
- npm (vem com o Node.js)

### Passo a Passo

1. **Clone ou baixe este repositório**

```bash
git clone <seu-repositorio>
cd Atividade04
```

2. **Instale as dependências**

```bash
npm install
```

3. **Inicie o servidor**

```bash
npm start
```

Ou para desenvolvimento com auto-reload:

```bash
npm run dev
```

4. **Acesse o jogo**

Abra seu navegador e acesse:
```
http://localhost:3000
```

## 📂 Estrutura do Projeto

```
Atividade04/
├── server.js           # Servidor Node.js com Express e Socket.io
├── escudos.json        # Base de dados dos escudos
├── package.json        # Dependências do projeto
├── README.md           # Este arquivo
└── public/
    ├── index.html      # Interface do jogo
    ├── styles.css      # Estilos visuais
    └── client.js       # Lógica do cliente
```

## 🎯 Funcionalidades

### ✅ Implementadas

- ✅ Sistema de registro de jogadores
- ✅ Exibição de escudos em tempo real
- ✅ Campo de resposta com validação
- ✅ Sistema de pontuação
- ✅ Ranking ao vivo com todos os jogadores
- ✅ Normalização de respostas (acentos, maiúsculas/minúsculas)
- ✅ Suporte para nomes alternativos dos times
- ✅ Interface responsiva e animada
- ✅ Feedback visual para respostas corretas/incorretas
- ✅ Atualização automática de escudos
- ✅ Multiplayer em tempo real

## 🔧 Tecnologias Utilizadas

- **Backend**:
  - Node.js
  - Express.js
  - Socket.io

- **Frontend**:
  - HTML5
  - CSS3
  - JavaScript (ES6+)
  - Socket.io Client

## 📊 Base de Dados

O arquivo `escudos.json` contém informações sobre 15 times brasileiros:

- **Campos**:
  - `url`: Link para a imagem do escudo
  - `nome`: Nome oficial do time
  - `alternativas`: Array com apelidos e variações
  - `liga`: Campeonato (ex: Brasileirão Série A)

### Exemplo:
```json
{
  "url": "https://...",
  "nome": "Flamengo",
  "alternativas": ["Mengão", "CRF", "Fla"],
  "liga": "Brasileirão Série A"
}
```

## 🎨 Recursos Visuais

- Design moderno com gradientes
- Animações suaves
- Ranking com medalhas (🥇🥈🥉)
- Feedback visual de acertos/erros
- Interface responsiva (funciona em celulares)
- Cores temáticas para o top 3

## ⚙️ Configurações

### Alterar o tempo entre escudos

No arquivo `server.js`, linha ~155:
```javascript
setInterval(() => {
  if (jogadores.size > 0) {
    enviarNovoEscudo();
  }
}, 30000); // 30 segundos (30000ms)
```

### Adicionar mais escudos

Edite o arquivo `escudos.json` e adicione novos objetos seguindo o formato:
```json
{
  "url": "URL_DA_IMAGEM",
  "nome": "Nome do Time",
  "alternativas": ["Apelido1", "Apelido2"],
  "liga": "Nome da Liga"
}
```

## 🐛 Solução de Problemas

### O servidor não inicia
- Verifique se o Node.js está instalado: `node --version`
- Verifique se as dependências foram instaladas: `npm install`
- Verifique se a porta 3000 está disponível

### Não consigo conectar ao jogo
- Certifique-se de que o servidor está rodando
- Acesse exatamente `http://localhost:3000`
- Verifique o console do navegador (F12) para erros

### Os escudos não aparecem
- Verifique sua conexão com a internet (as imagens vêm da Wikipedia)
- Abra o console do navegador (F12) e procure por erros

## 📝 Critérios Atendidos

- ✅ **Funcionamento correto**: Acertos aumentam pontuação
- ✅ **Ranking em tempo real**: Atualizado instantaneamente para todos
- ✅ **Organização do código**: Comentários e estrutura clara
- ✅ **Interface criativa**: Design moderno e animado
- ✅ **Normalização de strings**: Acentos e case-insensitive
- ✅ **Sistema multiplayer**: Vários jogadores simultaneamente

## 📄 Licença

Este projeto foi desenvolvido para fins educacionais como parte da Atividade Avaliativa 04.

---

🎉 **Divirta-se jogando e testando seus conhecimentos sobre futebol brasileiro!**
