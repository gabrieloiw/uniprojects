/* =============================================================
   Focinho Feliz Pet Shop – funções usadas em todas as páginas

   - Situação da loja ("Aberto agora" / "Fechado agora") na faixa do
     topo, conferida de novo a cada 30 segundos;
   - Destaque do dia de hoje no horário de funcionamento (Contato);
   - Botão "voltar ao topo", que aparece depois de rolar a página.

   O horário de funcionamento e os feriados também são usados pelo
   agendamento (js/agendamento.js), que é carregado depois deste arquivo.
   ============================================================= */

// Horário de funcionamento na ordem do getDay() do JavaScript
// (0 = domingo, 1 = segunda ... 6 = sábado). null = loja fechada.
const HORARIO_DE_FUNCIONAMENTO = [
  null,                    // domingo
  { abre: 8, fecha: 19 },  // segunda-feira
  { abre: 8, fecha: 19 },  // terça-feira
  { abre: 8, fecha: 19 },  // quarta-feira
  { abre: 8, fecha: 19 },  // quinta-feira
  { abre: 8, fecha: 19 },  // sexta-feira
  { abre: 8, fecha: 14 }   // sábado
];

const NOMES_DOS_DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

// Feriados de data fixa em que a loja fecha, no formato "mês-dia": os
// nacionais, o do Rio Grande do Sul (20/09) e o de Porto Alegre (02/02).
// Os que mudam de data a cada ano (Carnaval, Sexta-feira Santa e
// Corpus Christi) não estão na lista.
const FERIADOS = ['01-01', '02-02', '04-21', '05-01', '09-07', '09-20', '10-12', '11-02', '11-15', '11-20', '12-25'];

// Data e hora de agora no horário de Brasília, onde fica a loja: quem
// visita o site de outro fuso vê a situação certa da loja. Devolve um
// Date com os mesmos números (dia, hora, minuto) do relógio da loja.
function agoraNaLoja() {
  try {
    const partes = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo',
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric'
    }).formatToParts(new Date());
    const parte = function (tipo) {
      return Number(partes.find(function (p) { return p.type === tipo; }).value);
    };
    return new Date(parte('year'), parte('month') - 1, parte('day'), parte('hour'), parte('minute'));
  } catch (erro) {
    return new Date(); // navegador sem fusos horários: usa o relógio do computador
  }
}

// Escreve a data no formato do campo de data do HTML: "AAAA-MM-DD"
function dataNoFormatoISO(data) {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return data.getFullYear() + '-' + mes + '-' + dia;
}

function ehFeriado(data) {
  return FERIADOS.includes(dataNoFormatoISO(data).slice(5));
}

// Horário da loja num dia, ou null se ela não abre (domingo ou feriado)
function horarioDoDia(data) {
  if (ehFeriado(data)) {
    return null;
  }
  return HORARIO_DE_FUNCIONAMENTO[data.getDay()];
}

// Monta o texto da situação da loja num momento, por exemplo
// "Aberto agora · fecha às 19h" ou "Fechado agora · abre amanhã às 8h".
function situacaoDaLoja(momento) {
  const hoje = horarioDoDia(momento);
  const hora = momento.getHours() + momento.getMinutes() / 60;

  if (hoje && hora >= hoje.abre && hora < hoje.fecha) {
    return { aberta: true, texto: 'Aberto agora · fecha às ' + hoje.fecha + 'h' };
  }
  if (hoje && hora < hoje.abre) {
    return { aberta: false, texto: 'Fechado agora · abre às ' + hoje.abre + 'h' };
  }

  // Já fechou hoje (ou não abre hoje): procura o próximo dia de funcionamento
  for (let dias = 1; dias <= 7; dias++) {
    const dia = new Date(momento.getFullYear(), momento.getMonth(), momento.getDate() + dias);
    const horario = horarioDoDia(dia);
    if (horario) {
      const quando = dias === 1 ? 'amanhã' : NOMES_DOS_DIAS[dia.getDay()];
      return { aberta: false, texto: 'Fechado agora · abre ' + quando + ' às ' + horario.abre + 'h' };
    }
  }
  return { aberta: false, texto: 'Fechado agora' };
}

// Mostra a situação na faixa do topo
function atualizarSituacaoDaLoja() {
  const elemento = document.getElementById('situacao-loja');
  if (!elemento) {
    return;
  }
  const situacao = situacaoDaLoja(agoraNaLoja());
  if (elemento.textContent !== situacao.texto) {
    elemento.textContent = situacao.texto;
    elemento.classList.toggle('situacao-aberta', situacao.aberta);
    elemento.classList.toggle('situacao-fechada', !situacao.aberta);
  }
}

// Página Contato: marca com "Hoje" a linha do horário que vale hoje.
// Cada linha diz no atributo data-dias a que dias ela se refere.
function destacarDiaDeHoje() {
  const linhas = document.querySelectorAll('[data-dias]');
  if (linhas.length === 0) {
    return;
  }
  const agora = agoraNaLoja();
  const hoje = ehFeriado(agora) ? 'feriado' : String(agora.getDay());

  linhas.forEach(function (linha) {
    if (linha.dataset.dias.split(',').includes(hoje)) {
      linha.classList.add('hoje');
      const selo = document.createElement('span');
      selo.className = 'badge rounded-pill selo-hoje ms-2';
      selo.textContent = 'Hoje';
      linha.appendChild(selo);
    }
  });
}

// Botão "voltar ao topo": só aparece depois de rolar 400 pixels
function prepararBotaoVoltarAoTopo() {
  const botao = document.getElementById('voltar-topo');
  if (!botao) {
    return;
  }
  const mostrarOuEsconder = function () {
    botao.classList.toggle('visivel', window.scrollY > 400);
  };
  window.addEventListener('scroll', mostrarOuEsconder, { passive: true });
  mostrarOuEsconder();
}

// Este arquivo é carregado com "defer": quando roda, o HTML já foi todo lido
atualizarSituacaoDaLoja();
setInterval(atualizarSituacaoDaLoja, 30000); // função temporal: confere de novo a cada 30 s
destacarDiaDeHoje();
prepararBotaoVoltarAoTopo();
