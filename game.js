const canvas = document.getElementById('campo');
const ctx = canvas.getContext('2d');

// Variáveis do jogo
let golsBarca = 0;
let jogoPausado = false;
let zagueiroAtual = null;

// Jogador do Barcelona (Lamine Yamal)
const jogador = {
  x: 80,
  y: 225,
  raio: 16,
  velocidade: 4,
  cor: '#A50044'
};

// Bola nos pés do jogador
const bola = {
  x: 98,
  y: 230,
  raio: 7,
  chutada: false,
  velX: 0
};

// Zagueiros adversários (barreiras)
let zagueiros = [
  { x: 300, y: 140, raio: 18, driblado: false, nome: 'Militão' },
  { x: 480, y: 280, raio: 18, driblado: false, nome: 'Rüdiger' },
  { x: 630, y: 210, raio: 18, driblado: false, nome: 'Tchouaméni' }
];

// Banco de perguntas sobre Educação Digital
const perguntas = [
  {
    texto: "Você recebeu um link no WhatsApp dizendo 'Ganhe uma camisa oficial do Barça grátis!'. O que você faz?",
    opcoes: [
      "Clico rápido e coloco minha senha para garantir.",
      "Não clico, pois pode ser um golpe (phishing) para roubar meus dados."
    ],
    correta: 1
  },
  {
    texto: "Qual dessas senhas é mais segura para proteger sua conta de jogos?",
    opcoes: [
      "barcelona123",
      "B@rc4_Yamal#2026!"
    ],
    correta: 1
  },
  {
    texto: "Um desconhecido pediu seu endereço e a escola onde você estuda no chat de um jogo. O que fazer?",
    opcoes: [
      "Nunca passar informações pessoais para estranhos na internet.",
      "Contar apenas o nome da escola."
    ],
    correta: 0
  }
];

let indicePergunta = 0;

// Controle das teclas
const teclas = {};
window.addEventListener('keydown', (e) => {
  teclas[e.key] = true;

  // Chutar a bola com a barra de espaço perto da área (x > 550)
  if (e.code === 'Space' && !jogoPausado && !bola.chutada && jogador.x > 520) {
    bola.chutada = true;
    bola.velX = 10;
  }
});

window.addEventListener('keyup', (e) => {
  teclas[e.key] = false;
});

// Desenha as linhas brancas do campo de futebol
function desenharCampo() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 3;

  // Linha do meio-campo e círculo central
  ctx.beginPath();
  ctx.moveTo(400, 0);
  ctx.lineTo(400, 450);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(400, 225, 60, 0, Math.PI * 2);
  ctx.stroke();

  // Grande área adversária (direita)
  ctx.strokeRect(650, 100, 150, 250);

  // Gol adversário
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(785, 165, 15, 120);
}

// Atualiza movimento do jogador, bola e colisões
function atualizar() {
  if (jogoPausado) return;

  // Movimento do jogador
  if (teclas['ArrowUp'] && jogador.y > 25) jogador.y -= jogador.velocidade;
  if (teclas['ArrowDown'] && jogador.y < 425) jogador.y += jogador.velocidade;
  if (teclas['ArrowLeft'] && jogador.x > 25) jogador.x -= jogador.velocidade;
  if (teclas['ArrowRight'] && jogador.x < 760) jogador.x += jogador.velocidade;

  // Bola acompanha o pé do jogador se não foi chutada
  if (!bola.chutada) {
    bola.x = jogador.x + 18;
    bola.y = jogador.y + 6;
  } else {
    bola.x += bola.velX;
    // Verifica se entrou no gol
    if (bola.x >= 785 && bola.y >= 165 && bola.y <= 285) {
      golsBarca++;
      document.getElementById('placar-gols').innerText = `${golsBarca} x 0`;
      alert("GOOOOOL DO BARCELONA! Você mandou bem no campo e na segurança digital!");
      reiniciarJogada();
    } else if (bola.x > 800) {
      alert("Pra fora! Chegue mais perto do gol e mire no meio!");
      reiniciarJogada();
    }
  }

  // Checa se encostou em algum zagueiro
  zagueiros.forEach((zag) => {
    if (!zag.driblado) {
      const dist = Math.hypot(jogador.x - zag.x, jogador.y - zag.y);
      if (dist < jogador.raio + zag.raio) {
        abrirDesafio(zag);
      }
    }
  });
}

// Abre a janela com pergunta de Educação Digital
function abrirDesafio(zagueiro) {
  jogoPausado = true;
  zagueiroAtual = zagueiro;

  // Limpa teclas pressionadas para o jogador não andar sozinho depois
  for (let k in teclas) teclas[k] = false;

  const modal = document.getElementById('modal-pergunta');
  const textoPergunta = document.getElementById('texto-pergunta');
  const divOpcoes = document.getElementById('opcoes-resposta');
  const feedback = document.getElementById('feedback');

  const p = perguntas[indicePergunta % perguntas.length];
  textoPergunta.innerText = p.texto;
  divOpcoes.innerHTML = '';
  feedback.innerText = '';

  p.opcoes.forEach((opcao, index) => {
    const btn = document.createElement('button');
    btn.className = 'btn-opcao';
    btn.innerText = opcao;
    btn.onclick = () => verificarResposta(index, p.correta);
    divOpcoes.appendChild(btn);
  });

  modal.classList.remove('escondido');
}

function verificarResposta(escolhida, correta) {
  const feedback = document.getElementById('feedback');
  if (escolhida === correta) {
    feedback.style.color = '#4ade80';
    feedback.innerText = '✅ Boa! Drible desconcertante! Você passou pelo zagueiro!';
    zagueiroAtual.driblado = true;
    indicePergunta++;
    setTimeout(() => {
      document.getElementById('modal-pergunta').classList.add('escondido');
      jogoPausado = false;
    }, 1200);
  } else {
    feedback.style.color = '#f87171';
    feedback.innerText = '❌ O zagueiro desarmou! Tente pensar na opção mais segura.';
    jogador.x -= 50; // Empurra o jogador um pouco para trás
    setTimeout(() => {
      document.getElementById('modal-pergunta').classList.add('escondido');
      jogoPausado = false;
    }, 1500);
  }
}

function reiniciarJogada() {
  jogador.x = 80;
  jogador.y = 225;
  bola.chutada = false;
  zagueiros.forEach(z => z.driblado = false);
}

// Desenha jogadores e bola na tela
function desenharElementos() {
  // Desenha zagueiros
  zagueiros.forEach((zag) => {
    ctx.beginPath();
    ctx.arc(zag.x, zag.y, zag.raio, 0, Math.PI * 2);
    ctx.fillStyle = zag.driblado ? 'rgba(255,255,255,0.3)' : '#ffffff';
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.font = '11px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(zag.nome, zag.x, zag.y + 4);
  });

  // Desenha jogador do Barcelona
  ctx.beginPath();
  ctx.arc(jogador.x, jogador.y, jogador.raio, 0, Math.PI * 2);
  ctx.fillStyle = jogador.cor;
  ctx.fill();
  ctx.strokeStyle = '#004D98';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#FFED02';
  ctx.font = 'bold 11px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('19', jogador.x, jogador.y + 4); // Camisa 19 do Yamal

  // Desenha a bola
  ctx.beginPath();
  ctx.arc(bola.x, bola.y, bola.raio, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// Loop principal do jogo (roda 60 vezes por segundo)
function loopJogo() {
  desenharCampo();
  atualizar();
  desenharElementos();
  requestAnimationFrame(loopJogo);
}

loopJogo();