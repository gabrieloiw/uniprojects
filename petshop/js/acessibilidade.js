/* =============================================================
   Focinho Feliz Pet Shop – acessibilidade

   Botões da faixa do topo, pensados para quem tem baixa visão:
   - A- / A / A+ : diminui, volta ao padrão ou aumenta o tamanho da letra;
   - Alto contraste: fundo preto, texto branco e links amarelos.
   A escolha fica guardada no navegador (localStorage) e vale para
   todas as páginas do site.

   Este arquivo é carregado no <head> SEM "defer": assim a preferência
   guardada é aplicada antes de a página aparecer, e a tela não "pisca"
   no tamanho e nas cores padrão a cada troca de página.
   ============================================================= */

// Tamanhos da letra, em % do tamanho padrão do navegador. O Bootstrap mede
// quase tudo em "rem" (proporcional à letra da página), então aumentar a
// letra do <html> aumenta textos, botões e espaçamentos juntos.
const TAMANHOS_DA_LETRA = [100, 112.5, 125, 137.5, 150];

const CHAVE_LETRA = 'focinhoFeliz.tamanhoDaLetra';
const CHAVE_CONTRASTE = 'focinhoFeliz.altoContraste';

// Em alguns navegadores (modo anônimo, por exemplo) o localStorage é
// bloqueado. Nesse caso os botões funcionam, só não lembram a escolha.
function lerPreferencia(chave) {
  try {
    return localStorage.getItem(chave);
  } catch (erro) {
    return null;
  }
}

function guardarPreferencia(chave, valor) {
  try {
    localStorage.setItem(chave, valor);
  } catch (erro) {
    // sem localStorage: a preferência vale só até sair da página
  }
}

// Posição atual na lista TAMANHOS_DA_LETRA (0 = tamanho padrão)
let posicaoDaLetra = Number(lerPreferencia(CHAVE_LETRA));
if (!(posicaoDaLetra >= 0 && posicaoDaLetra < TAMANHOS_DA_LETRA.length)) {
  posicaoDaLetra = 0;
}

function aplicarTamanhoDaLetra() {
  document.documentElement.style.fontSize = TAMANHOS_DA_LETRA[posicaoDaLetra] + '%';
}

function aplicarContraste(ligado) {
  const html = document.documentElement;
  html.classList.toggle('alto-contraste', ligado);
  // O tema escuro do Bootstrap escurece cartões, tabelas, campos e janelas;
  // o css/estilo.css (seção 11) completa com o preto, o branco e o amarelo.
  if (ligado) {
    html.setAttribute('data-bs-theme', 'dark');
  } else {
    html.removeAttribute('data-bs-theme');
  }
}

// Aplica já, antes de a página ser desenhada
aplicarTamanhoDaLetra();
aplicarContraste(lerPreferencia(CHAVE_CONTRASTE) === 'sim');

// Os botões só existem depois que o HTML é lido: liga os cliques nesse momento
document.addEventListener('DOMContentLoaded', function () {
  // Região invisível que o leitor de tela lê em voz alta quando muda
  const aviso = document.getElementById('aviso-acessibilidade');

  function anunciar(texto) {
    if (aviso) {
      aviso.textContent = texto;
    }
  }

  document.querySelectorAll('[data-letra]').forEach(function (botao) {
    botao.addEventListener('click', function () {
      const acao = botao.dataset.letra;
      if (acao === 'aumentar') {
        posicaoDaLetra = Math.min(posicaoDaLetra + 1, TAMANHOS_DA_LETRA.length - 1);
      } else if (acao === 'diminuir') {
        posicaoDaLetra = Math.max(posicaoDaLetra - 1, 0);
      } else {
        posicaoDaLetra = 0;
      }
      aplicarTamanhoDaLetra();
      guardarPreferencia(CHAVE_LETRA, String(posicaoDaLetra));
      anunciar('Tamanho da letra: ' + String(TAMANHOS_DA_LETRA[posicaoDaLetra]).replace('.', ',') + '%');
    });
  });

  const botaoContraste = document.getElementById('botao-contraste');
  if (botaoContraste) {
    // aria-pressed diz ao leitor de tela se o botão está ligado ou desligado
    botaoContraste.setAttribute('aria-pressed', String(document.documentElement.classList.contains('alto-contraste')));

    botaoContraste.addEventListener('click', function () {
      const ligado = !document.documentElement.classList.contains('alto-contraste');
      aplicarContraste(ligado);
      botaoContraste.setAttribute('aria-pressed', String(ligado));
      guardarPreferencia(CHAVE_CONTRASTE, ligado ? 'sim' : 'nao');
      anunciar(ligado ? 'Alto contraste ligado' : 'Alto contraste desligado');
    });
  }
});
