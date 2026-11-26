/* =============================================================
   Focinho Feliz Pet Shop – página inicial

   - Carrossel de destaques: troca sozinho a cada 6 segundos e tem um
     botão para pausar (quem usa leitor de tela ou lê devagar precisa
     poder parar um conteúdo que se move sozinho);
   - Saudação de acordo com a hora do dia e a data de hoje;
   - Dica do dia: muda a cada dia, e o botão "Outra dica" mostra a seguinte.

   Precisa do Bootstrap (bootstrap.bundle.min.js), carregado antes.
   ============================================================= */


// ---------- Carrossel ----------

const TEMPO_DE_CADA_DESTAQUE = 6000; // em milissegundos

function prepararCarrossel() {
  const elemento = document.getElementById('carrossel-destaques');
  if (!elemento || !window.bootstrap) {
    return;
  }

  // O Bootstrap faz a animação, as setas e os indicadores. Quem decide a
  // hora de trocar é o setInterval abaixo: a troca automática do próprio
  // Bootstrap volta a rodar quando o mouse sai do carrossel, e o botão
  // "Pausar" deixaria de valer.
  const carrossel = bootstrap.Carousel.getOrCreateInstance(elemento, {
    interval: false,
    ride: false,
    pause: false
  });

  const itens = elemento.querySelector('.carousel-inner');
  const botaoPausa = document.getElementById('carrossel-pausa');
  const iconeDoBotao = botaoPausa.querySelector('.bi');
  const textoDoBotao = botaoPausa.querySelector('.texto-botao');

  // Quem pediu ao sistema para reduzir movimentos começa com o carrossel parado
  let pausadoPeloUsuario = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let temporizador = null;

  function iniciarTroca() {
    if (temporizador === null && !pausadoPeloUsuario) {
      temporizador = setInterval(function () {
        carrossel.nextWhenVisible(); // não troca com a aba do navegador escondida
      }, TEMPO_DE_CADA_DESTAQUE);
      // Enquanto troca sozinho, o leitor de tela não anuncia cada destaque
      itens.setAttribute('aria-live', 'off');
    }
  }

  function pararTroca() {
    clearInterval(temporizador);
    temporizador = null;
    // Parado, o leitor de tela anuncia o destaque escolhido pelas setas
    itens.setAttribute('aria-live', 'polite');
  }

  function atualizarBotao() {
    iconeDoBotao.className = 'bi ' + (pausadoPeloUsuario ? 'bi-play-fill' : 'bi-pause-fill');
    textoDoBotao.textContent = pausadoPeloUsuario ? 'Continuar' : 'Pausar';
  }

  botaoPausa.addEventListener('click', function () {
    pausadoPeloUsuario = !pausadoPeloUsuario;
    atualizarBotao();
    if (pausadoPeloUsuario) {
      pararTroca();
    } else {
      iniciarTroca();
    }
  });

  // Com o mouse em cima, espera; quando o mouse sai, volta a trocar
  elemento.addEventListener('mouseenter', pararTroca);
  elemento.addEventListener('mouseleave', iniciarTroca);

  // Quando o foco do teclado entra no carrossel (Tab), ele para de vez,
  // até a pessoa apertar "Continuar"
  elemento.addEventListener('focusin', function (evento) {
    if (evento.target !== botaoPausa && !pausadoPeloUsuario) {
      pausadoPeloUsuario = true;
      atualizarBotao();
      pararTroca();
    }
  });

  botaoPausa.hidden = false; // o botão só aparece se o JavaScript estiver funcionando
  atualizarBotao();
  if (pausadoPeloUsuario) {
    pararTroca();
  } else {
    iniciarTroca();
  }
}


// ---------- Saudação ----------

function mostrarSaudacao() {
  const elemento = document.getElementById('saudacao');
  if (!elemento) {
    return;
  }
  const agora = new Date();
  const hora = agora.getHours();
  let cumprimento = 'Boa noite';
  if (hora >= 5 && hora < 12) {
    cumprimento = 'Bom dia';
  } else if (hora >= 12 && hora < 18) {
    cumprimento = 'Boa tarde';
  }
  // Ex.: "quinta-feira, 26 de novembro"
  const hoje = agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  elemento.textContent = cumprimento + '! Hoje é ' + hoje + '. Que bom ter você e o seu pet por aqui.';
}


// ---------- Dica do dia ----------

const DICAS = [
  'Deixe sempre água fresca e limpa à disposição do seu pet e troque a água pelo menos duas vezes por dia.',
  'Escove os pelos com frequência: a escovação tira os pelos soltos, evita nós e ajuda a perceber feridas e parasitas.',
  'Gatos costumam beber pouca água. Fontes com água corrente e potes espalhados pela casa ajudam na hidratação.',
  'Nos dias quentes, passeie com o cachorro no começo da manhã ou no fim da tarde: o asfalto quente queima as patas.',
  'Mantenha a carteira de vacinação em dia e leve o pet ao veterinário pelo menos uma vez por ano.',
  'Brinquedos de morder ajudam a gastar energia, mas troque os que estiverem rasgados ou quebrados.',
  'Na troca de ração, faça a mudança aos poucos, misturando a nova com a antiga ao longo de uma semana.',
  'Chocolate, cebola, alho e uva fazem mal aos pets: nunca ofereça esses alimentos.'
];

function prepararDicaDoDia() {
  const texto = document.getElementById('dica-texto');
  const botao = document.getElementById('dica-outra');
  if (!texto || !botao) {
    return;
  }

  // Número do dia no ano (1 a 366): a dica é a mesma o dia todo e muda no dia seguinte
  const hoje = new Date();
  const diaDoAno = (Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) - Date.UTC(hoje.getFullYear(), 0, 0)) / 86400000;
  let posicao = diaDoAno % DICAS.length;

  texto.textContent = DICAS[posicao];
  // A partir daqui, cada dica nova é lida pelo leitor de tela
  texto.setAttribute('aria-live', 'polite');

  botao.hidden = false;
  botao.addEventListener('click', function () {
    posicao = (posicao + 1) % DICAS.length;
    texto.textContent = DICAS[posicao];
  });
}


prepararCarrossel();
mostrarSaudacao();
prepararDicaDoDia();
