/* =============================================================
   Focinho Feliz Pet Shop – agendamento de banho e tosa

   Usa o horário de funcionamento e os feriados de js/principal.js,
   que é carregado antes deste arquivo.

   O que este arquivo faz:
   1. Máscaras: CPF, telefone e CEP ganham pontos, traços e parênteses
      enquanto a pessoa digita.
   2. Calendário: a data vai de hoje até 60 dias; domingos e feriados
      são recusados; os horários livres dependem do dia escolhido.
   3. Resumo: pet, serviço, atendimento, data e valor total mudam a cada
      campo preenchido.
   4. Validação: ao confirmar, confere todos os campos, lista o que falta
      e leva o foco até o problema.
   5. Confirmação: como o site não tem servidor, os dados não saem do
      navegador; uma janela mostra o protocolo e o resumo do agendamento.
   ============================================================= */


// ---------- 1. Regras e valores ----------

const PRECOS = { banho: 50, tosa: 40 };   // banho + tosa = R$ 90,00, igual à tabela de Serviços
const PRECO_POR_TRAJETO = 15;             // a tele-busca tem dois trajetos: a busca e a volta
const DIAS_DE_ANTECEDENCIA = 60;          // até quando dá para agendar
const MINUTOS_ENTRE_HORARIOS = 30;
const ANTECEDENCIA_MINIMA = 60;           // para hoje: só a partir de 1 hora depois de agora

const NOMES_DOS_SERVICOS = { banho: 'Banho', tosa: 'Tosa' };
const NOMES_DO_ATENDIMENTO = { telebusca: 'Tele-busca', loja: 'Entrega no local' };
const NOMES_DA_ESPECIE = { cao: 'cão', gato: 'gato' };
const NOMES_DO_PORTE = { pequeno: 'pequeno', medio: 'médio', grande: 'grande' };

// Campos conferidos no envio, na ordem em que aparecem na página
const CAMPOS = [
  'nome', 'cpf', 'sexo', 'telefone', 'email',
  'cep', 'rua', 'numero', 'bairro', 'cidade', 'uf',
  'pet', 'especie', 'raca', 'idade', 'porte', 'vacinas',
  'servicos', 'atendimento', 'data', 'horario'
];

// Mensagem quando um campo obrigatório ficou em branco
const MENSAGEM_VAZIO = {
  nome: 'Informe o seu nome completo.',
  cpf: 'Informe o seu CPF.',
  sexo: 'Escolha uma das opções.',
  telefone: 'Informe um telefone com DDD.',
  email: 'Informe o seu e-mail.',
  cep: 'Informe o CEP.',
  rua: 'Informe a rua ou avenida.',
  numero: 'Informe o número (ou "s/n", se não houver).',
  bairro: 'Informe o bairro.',
  cidade: 'Informe a cidade.',
  uf: 'Escolha o estado.',
  pet: 'Informe o nome do pet.',
  especie: 'Escolha se o pet é cão ou gato.',
  raca: 'Informe a raça (ou SRD, se ele não tiver raça definida).',
  idade: 'Informe a idade do pet.',
  porte: 'Escolha o porte do pet.',
  vacinas: 'Para banho e tosa, a vacinação do pet precisa estar em dia.',
  servicos: 'Escolha pelo menos um serviço: banho, tosa ou os dois.',
  atendimento: 'Escolha tele-busca ou entrega no local.',
  data: 'Escolha a data do atendimento.',
  horario: 'Escolha o horário.'
};

// Mensagem quando o campo foi preenchido fora do formato esperado
const MENSAGEM_FORMATO = {
  nome: 'Digite o nome completo, com pelo menos 3 letras.',
  cpf: 'Digite os 11 números do CPF.',
  telefone: 'Digite o DDD e o número, como (51) 90000-0000.',
  email: 'Digite um e-mail válido, como nome@exemplo.com.',
  cep: 'Digite os 8 números do CEP.',
  idade: 'Informe a idade em anos inteiros, de 0 a 30.'
};


// ---------- 2. Elementos da página ----------

const formulario = document.getElementById('form-agendamento');
const campoData = formulario.elements.data;
const campoHorario = formulario.elements.horario;
const campoRaca = formulario.elements.raca;
const campoObservacoes = formulario.elements.observacoes;
const rotuloHorario = document.getElementById('rotulo-horario');
const ajudaHorario = document.getElementById('ajuda-horario');
const contador = document.getElementById('contador-observacoes');
const caixaDeErros = document.getElementById('resumo-erros');

const resumo = {
  pet: document.getElementById('resumo-pet'),
  servicos: document.getElementById('resumo-servicos'),
  atendimento: document.getElementById('resumo-atendimento'),
  quando: document.getElementById('resumo-quando'),
  itens: document.getElementById('resumo-itens'),
  total: document.getElementById('resumo-total'),
  totalMovel: document.getElementById('total-movel'),
  avisoPorte: document.getElementById('resumo-aviso-porte')
};

// Vira true na primeira tentativa de confirmar: daí em diante os erros
// são conferidos a cada mudança, e somem assim que o campo é corrigido.
let tentouEnviar = false;

// Evita a pergunta "Apagar tudo?" quando quem limpa é o botão "Fazer outro agendamento"
let limparSemPerguntar = false;


// ---------- 3. Funções de apoio ----------

function apenasNumeros(texto) {
  return texto.replace(/\D/g, '');
}

function emReais(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Valor do grupo de botões de opção (radio) marcado, ou '' se nenhum
function valorDoGrupo(nome) {
  return formulario.elements[nome].value;
}

function servicosEscolhidos() {
  return Array.from(formulario.querySelectorAll('input[name="servicos"]:checked')).map(function (caixa) {
    return caixa.value;
  });
}

// ['banho', 'tosa'] vira "Banho e tosa"
function nomeDosServicos(servicos) {
  if (servicos.length === 2) {
    return 'Banho e tosa';
  }
  return servicos.map(function (servico) { return NOMES_DOS_SERVICOS[servico]; }).join('');
}

// Itens cobrados: cada serviço e, na tele-busca, os dois trajetos
function itensDoValor(servicos, atendimento) {
  const itens = servicos.map(function (servico) {
    return { descricao: NOMES_DOS_SERVICOS[servico], valor: PRECOS[servico] };
  });
  if (atendimento === 'telebusca' && servicos.length > 0) {
    itens.push({ descricao: 'Tele-busca (ida e volta)', valor: 2 * PRECO_POR_TRAJETO });
  }
  return itens;
}

function somar(itens) {
  return itens.reduce(function (total, item) { return total + item.valor; }, 0);
}

function meiaNoite(data) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate());
}

// "2026-11-28" (valor do campo de data) vira um Date; texto fora do formato vira null
function dataDoCampo(texto) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  if (!partes) {
    return null;
  }
  const data = new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3]));
  return dataNoFormatoISO(data) === texto ? data : null; // recusa datas como 31/02
}

function ultimoDiaParaAgendar() {
  const hoje = agoraNaLoja();
  return new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + DIAS_DE_ANTECEDENCIA);
}


// ---------- 4. Máscaras ----------

// 52998224725 vira 529.982.247-25
function mascaraCPF(valor) {
  return apenasNumeros(valor).slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

// 51900000000 vira (51) 90000-0000; com 10 números, (51) 0000-0000
function mascaraTelefone(valor) {
  const numeros = apenasNumeros(valor).slice(0, 11);
  if (numeros.length === 0) {
    return '';
  }
  if (numeros.length <= 2) {
    return '(' + numeros;
  }
  const ddd = '(' + numeros.slice(0, 2) + ') ';
  if (numeros.length <= 6) {
    return ddd + numeros.slice(2);
  }
  if (numeros.length <= 10) {
    return ddd + numeros.slice(2, 6) + '-' + numeros.slice(6);
  }
  return ddd + numeros.slice(2, 7) + '-' + numeros.slice(7);
}

// 90000000 vira 90000-000
function mascaraCEP(valor) {
  const numeros = apenasNumeros(valor).slice(0, 8);
  return numeros.length > 5 ? numeros.slice(0, 5) + '-' + numeros.slice(5) : numeros;
}

function aplicarMascara(campo, mascara) {
  campo.addEventListener('input', function () {
    campo.value = mascara(campo.value);
  });
}


// ---------- 5. Validação ----------

// Confere os dois dígitos verificadores do CPF (as duas últimas posições),
// que são calculados a partir dos 9 primeiros números.
function cpfValido(cpf) {
  const numeros = apenasNumeros(cpf);
  if (numeros.length !== 11 || /^(\d)\1{10}$/.test(numeros)) {
    return false; // tamanho errado, ou todos os números iguais (111.111.111-11)
  }
  for (let posicao = 9; posicao <= 10; posicao++) {
    let soma = 0;
    for (let i = 0; i < posicao; i++) {
      soma += Number(numeros[i]) * (posicao + 1 - i);
    }
    const digito = (soma * 10) % 11 % 10;
    if (digito !== Number(numeros[posicao])) {
      return false;
    }
  }
  return true;
}

// Horários livres num dia: de meia em meia hora, da abertura até 1 hora
// antes de fechar (o tempo do atendimento). Hoje, só a partir de 1 hora depois de agora.
function horariosLivres(data) {
  const horario = horarioDoDia(data);
  if (!horario) {
    return [];
  }
  const agora = agoraNaLoja();
  const ehHoje = dataNoFormatoISO(data) === dataNoFormatoISO(agora);
  const primeiroMinutoPossivel = agora.getHours() * 60 + agora.getMinutes() + ANTECEDENCIA_MINIMA;

  const lista = [];
  for (let minuto = horario.abre * 60; minuto <= (horario.fecha - 1) * 60; minuto += MINUTOS_ENTRE_HORARIOS) {
    if (!ehHoje || minuto >= primeiroMinutoPossivel) {
      lista.push(String(Math.floor(minuto / 60)).padStart(2, '0') + ':' + String(minuto % 60).padStart(2, '0'));
    }
  }
  return lista;
}

// Explica o que há de errado com a data escolhida ('' = data aceita)
function problemaNaData() {
  if (campoData.value === '') {
    return MENSAGEM_VAZIO.data;
  }
  const data = dataDoCampo(campoData.value);
  if (!data) {
    return 'Data inválida: use o calendário para escolher o dia.';
  }
  const ultimoDia = ultimoDiaParaAgendar();
  if (data < meiaNoite(agoraNaLoja())) {
    return 'Essa data já passou: escolha um dia a partir de hoje.';
  }
  if (data > ultimoDia) {
    return 'Agendamos com até ' + DIAS_DE_ANTECEDENCIA + ' dias de antecedência: escolha um dia até ' + ultimoDia.toLocaleDateString('pt-BR') + '.';
  }
  if (data.getDay() === 0) {
    return 'Não abrimos aos domingos: escolha outro dia.';
  }
  if (ehFeriado(data)) {
    return 'Esse dia é feriado e a loja estará fechada: escolha outro dia.';
  }
  if (horariosLivres(data).length === 0) {
    return 'Não há mais horários livres hoje: escolha outro dia.';
  }
  return '';
}

// Mensagem de erro de um campo ('' = campo certo)
function mensagemDeErro(nome) {
  if (nome === 'servicos') {
    return servicosEscolhidos().length > 0 ? '' : MENSAGEM_VAZIO.servicos;
  }
  if (nome === 'data') {
    return problemaNaData();
  }
  if (nome === 'horario') {
    // Só cobra o horário depois que a data foi aceita: antes disso não há lista
    if (problemaNaData() !== '') {
      return '';
    }
    return campoHorario.value === '' ? MENSAGEM_VAZIO.horario : '';
  }

  // Nos demais, a validação do próprio HTML (required, type, pattern, min, max...)
  const campo = formulario.querySelector('[name="' + nome + '"]');
  const ehDeMarcar = campo.type === 'radio' || campo.type === 'checkbox';
  const soEspacos = !ehDeMarcar && campo.required && campo.value.trim() === '';

  if (campo.validity.valueMissing || soEspacos) {
    return MENSAGEM_VAZIO[nome];
  }
  if (!campo.validity.valid) {
    return MENSAGEM_FORMATO[nome] || MENSAGEM_VAZIO[nome];
  }
  if (nome === 'cpf' && !cpfValido(campo.value)) {
    return 'CPF inválido: confira os números digitados.';
  }
  return '';
}

// Mostra (ou apaga, com mensagem '') o erro embaixo do campo. O texto
// fica num elemento ligado ao campo por aria-describedby, então o leitor
// de tela também o lê quando o campo recebe o foco.
function mostrarErro(nome, mensagem) {
  formulario.querySelectorAll('[name="' + nome + '"]').forEach(function (campo) {
    campo.classList.toggle('is-invalid', mensagem !== '');
    if (mensagem) {
      campo.setAttribute('aria-invalid', 'true');
    } else {
      campo.removeAttribute('aria-invalid');
    }
  });
  const caixa = document.getElementById('erro-' + nome);
  caixa.textContent = mensagem;
  caixa.classList.toggle('d-block', mensagem !== '');
}

function campoComErro(nome) {
  return document.getElementById('erro-' + nome).textContent !== '';
}

// Quadro no topo do formulário com a lista do que falta corrigir;
// cada item é um link que leva o foco direto ao campo.
function mostrarListaDeErros(erros) {
  const lista = caixaDeErros.querySelector('ul');
  lista.replaceChildren();

  erros.forEach(function (erro) {
    const campo = formulario.querySelector('[name="' + erro.nome + '"]');
    const rotulo = document.getElementById('erro-' + erro.nome).dataset.rotulo;
    const link = document.createElement('a');
    link.href = '#' + campo.id;
    link.textContent = rotulo + ': ' + erro.mensagem;
    link.addEventListener('click', function (evento) {
      evento.preventDefault();
      campo.focus();
    });
    const item = document.createElement('li');
    item.appendChild(link);
    lista.appendChild(item);
  });

  document.getElementById('titulo-erros').textContent = erros.length === 1
    ? 'Falta corrigir 1 campo:'
    : 'Falta corrigir ' + erros.length + ' campos:';
  caixaDeErros.hidden = false;
  caixaDeErros.focus(); // o leitor de tela lê o quadro, e a página rola até ele
}


// ---------- 6. Calendário, horários e textos que mudam ----------

// Refaz a lista de horários para a data escolhida
function atualizarHorarios() {
  const anterior = campoHorario.value;
  const dataAceita = campoData.value !== '' && problemaNaData() === '';
  const lista = dataAceita ? horariosLivres(dataDoCampo(campoData.value)) : [];

  let primeiraOpcao = 'Escolha a data primeiro';
  if (lista.length > 0) {
    primeiraOpcao = 'Selecione (' + lista.length + ' horários livres)';
  } else if (campoData.value !== '') {
    primeiraOpcao = 'Sem horários nesse dia';
  }

  campoHorario.replaceChildren(new Option(primeiraOpcao, ''));
  lista.forEach(function (hora) {
    campoHorario.add(new Option(hora, hora));
  });
  campoHorario.disabled = lista.length === 0;
  if (lista.includes(anterior)) {
    campoHorario.value = anterior; // mantém o horário se ele ainda vale na nova data
  }
}

// O horário quer dizer coisas diferentes em cada forma de atendimento
function atualizarTextosDoHorario() {
  const atendimento = valorDoGrupo('atendimento');
  if (atendimento === 'telebusca') {
    rotuloHorario.textContent = 'Horário da busca';
    ajudaHorario.textContent = 'Hora em que buscamos o pet no endereço informado na etapa 1.';
  } else if (atendimento === 'loja') {
    rotuloHorario.textContent = 'Horário de chegada à loja';
    ajudaHorario.textContent = 'Hora em que você traz o pet à loja, na Avenida das Quatro Patas, 123.';
  } else {
    rotuloHorario.textContent = 'Horário';
    ajudaHorario.textContent = 'Os horários livres aparecem depois que você escolhe a data.';
  }
}

// Sugestões de raça conforme a espécie (listas <datalist> da página)
function atualizarSugestoesDeRaca() {
  campoRaca.setAttribute('list', valorDoGrupo('especie') === 'gato' ? 'racas-gato' : 'racas-cao');
}

function atualizarContador() {
  contador.textContent = campoObservacoes.value.length + ' de ' + campoObservacoes.maxLength + ' caracteres';
}

// "sábado, 28/11/2026 às 09:00" (só quando a data foi aceita)
function textoDaDataEHora() {
  if (campoData.value === '' || problemaNaData() !== '') {
    return '';
  }
  const data = dataDoCampo(campoData.value).toLocaleDateString('pt-BR', {
    weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'
  });
  return campoHorario.value ? data + ' às ' + campoHorario.value : data;
}


// ---------- 7. Resumo ao lado do formulário ----------

function atualizarResumo() {
  const pet = formulario.elements.pet.value.trim();
  const especie = valorDoGrupo('especie');
  resumo.pet.textContent = pet ? pet + (especie ? ' (' + NOMES_DA_ESPECIE[especie] + ')' : '') : '—';

  const servicos = servicosEscolhidos();
  resumo.servicos.textContent = servicos.length > 0 ? nomeDosServicos(servicos) : '—';

  const atendimento = valorDoGrupo('atendimento');
  resumo.atendimento.textContent = atendimento ? NOMES_DO_ATENDIMENTO[atendimento] : '—';

  resumo.quando.textContent = textoDaDataEHora() || '—';

  // Tabela de valores: uma linha por item cobrado
  const itens = itensDoValor(servicos, atendimento);
  resumo.itens.replaceChildren();
  if (itens.length === 0) {
    const linha = resumo.itens.insertRow();
    const celula = linha.insertCell();
    celula.colSpan = 2;
    celula.className = 'text-body-secondary';
    celula.textContent = 'Nenhum serviço escolhido';
  }
  itens.forEach(function (item) {
    const linha = resumo.itens.insertRow();
    linha.insertCell().textContent = item.descricao;
    linha.insertCell().textContent = emReais(item.valor);
  });

  const total = emReais(somar(itens));
  resumo.total.textContent = total;
  resumo.totalMovel.textContent = total;

  // Os valores da tabela são de porte pequeno (como na página de Serviços)
  const porte = formulario.elements.porte.value;
  resumo.avisoPorte.hidden = porte !== 'medio' && porte !== 'grande';
}


// ---------- 8. Confirmação ----------

function textoDaIdade(idade) {
  const anos = Number(idade);
  if (anos === 0) {
    return 'menos de 1 ano';
  }
  return anos === 1 ? '1 ano' : anos + ' anos';
}

function enderecoCompleto() {
  const campo = function (nome) { return formulario.elements[nome].value.trim(); };
  const complemento = campo('complemento') ? ' – ' + campo('complemento') : '';
  return campo('rua') + ', ' + campo('numero') + complemento + ' – ' + campo('bairro') + ', ' +
    campo('cidade') + '/' + campo('uf') + ' – CEP ' + campo('cep');
}

function mostrarConfirmacao() {
  const campo = function (nome) { return formulario.elements[nome].value.trim(); };
  const servicos = servicosEscolhidos();
  const atendimento = valorDoGrupo('atendimento');
  const porte = campo('porte');
  const total = emReais(somar(itensDoValor(servicos, atendimento)));
  const dataPorExtenso = dataDoCampo(campoData.value).toLocaleDateString('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  // Protocolo: FF + data + horário + 3 números sorteados (ex.: FF-20261128-0900-417)
  const sorteio = String(Math.floor(Math.random() * 900) + 100);
  document.getElementById('confirmacao-protocolo').textContent =
    'FF-' + campoData.value.replace(/-/g, '') + '-' + campoHorario.value.replace(':', '') + '-' + sorteio;

  const linhas = [
    ['Tutor', campo('nome')],
    ['Contato', campo('telefone') + ' · ' + campo('email')],
    ['Pet', campo('pet') + ': ' + NOMES_DA_ESPECIE[valorDoGrupo('especie')] + ', ' + campo('raca') + ', ' +
      textoDaIdade(campo('idade')) + ', porte ' + NOMES_DO_PORTE[porte]],
    ['Serviço', nomeDosServicos(servicos)],
    ['Atendimento', atendimento === 'telebusca'
      ? 'Tele-busca: buscamos e levamos o pet de volta em ' + enderecoCompleto()
      : 'Entrega no local: Avenida das Quatro Patas, 123 – Porto Alegre/RS'],
    ['Data e horário', dataPorExtenso + ', às ' + campoHorario.value],
    ['Valor', porte === 'pequeno' ? total : total + ' (valor de porte pequeno; a equipe confirma o valor final com você)'],
    ['Lembrete', formulario.elements.lembrete.checked ? 'Por WhatsApp, no dia anterior' : 'Não']
  ];

  const lista = document.getElementById('confirmacao-detalhes');
  lista.replaceChildren();
  linhas.forEach(function (linha) {
    const termo = document.createElement('dt');
    termo.textContent = linha[0];
    const descricao = document.createElement('dd');
    descricao.textContent = linha[1]; // textContent: o que a pessoa digitou nunca vira HTML
    lista.append(termo, descricao);
  });

  bootstrap.Modal.getOrCreateInstance(document.getElementById('modal-confirmacao')).show();
}


// ---------- 9. Eventos ----------

aplicarMascara(formulario.elements.cpf, mascaraCPF);
aplicarMascara(formulario.elements.telefone, mascaraTelefone);
aplicarMascara(formulario.elements.cep, mascaraCEP);

// Qualquer mudança no formulário atualiza os textos e o resumo
function aoMudarUmCampo(evento) {
  const nome = evento.target.name;

  if (nome === 'data') {
    atualizarHorarios();
    // A data é conferida na hora: quem escolhe um domingo já fica sabendo
    if (campoData.value !== '' || tentouEnviar) {
      mostrarErro('data', problemaNaData());
    }
    if (tentouEnviar || campoComErro('horario')) {
      mostrarErro('horario', mensagemDeErro('horario'));
    }
  }
  if (nome === 'atendimento') {
    atualizarTextosDoHorario();
  }
  if (nome === 'especie') {
    atualizarSugestoesDeRaca();
  }
  if (nome === 'observacoes') {
    atualizarContador();
  }

  // Depois da 1ª tentativa de confirmar (ou se o campo já mostra erro),
  // confere de novo: o erro some assim que o campo é corrigido
  if (nome !== 'data' && CAMPOS.includes(nome) && (tentouEnviar || campoComErro(nome))) {
    mostrarErro(nome, mensagemDeErro(nome));
  }
  atualizarResumo();
}

formulario.addEventListener('input', aoMudarUmCampo);
formulario.addEventListener('change', aoMudarUmCampo);

// Ao sair de um campo de texto já preenchido, confere na hora (ex.: CPF inválido)
formulario.addEventListener('focusout', function (evento) {
  const campo = evento.target;
  if (!CAMPOS.includes(campo.name) || campo.type === 'radio' || campo.type === 'checkbox' || campo.name === 'data') {
    return;
  }
  if (campo.value.trim() !== '' || tentouEnviar) {
    mostrarErro(campo.name, mensagemDeErro(campo.name));
  }
});

// Confirmar: o site não tem servidor, então o envio é tratado aqui mesmo
formulario.addEventListener('submit', function (evento) {
  evento.preventDefault();
  tentouEnviar = true;

  const erros = [];
  CAMPOS.forEach(function (nome) {
    const mensagem = mensagemDeErro(nome);
    mostrarErro(nome, mensagem);
    if (mensagem) {
      erros.push({ nome: nome, mensagem: mensagem });
    }
  });

  if (erros.length > 0) {
    mostrarListaDeErros(erros);
    return;
  }
  caixaDeErros.hidden = true;
  mostrarConfirmacao();
});

// Limpar: pergunta antes, para ninguém perder o que digitou com um clique errado
formulario.addEventListener('reset', function (evento) {
  if (!limparSemPerguntar && !window.confirm('Apagar tudo o que foi preenchido no formulário?')) {
    evento.preventDefault();
    return;
  }
  limparSemPerguntar = false;
  // Os campos só voltam ao valor inicial depois deste evento: espera um instante
  setTimeout(function () {
    tentouEnviar = false;
    CAMPOS.forEach(function (nome) { mostrarErro(nome, ''); });
    caixaDeErros.hidden = true;
    atualizarHorarios();
    atualizarTextosDoHorario();
    atualizarSugestoesDeRaca();
    atualizarContador();
    atualizarResumo();
  }, 0);
});

// Janela de confirmação: "Fazer outro agendamento" limpa o formulário
const janelaConfirmacao = document.getElementById('modal-confirmacao');
let comecarDeNovo = false;

document.getElementById('novo-agendamento').addEventListener('click', function () {
  comecarDeNovo = true;
  bootstrap.Modal.getOrCreateInstance(janelaConfirmacao).hide();
});

// Ao fechar a janela, o foco do teclado volta para o formulário
janelaConfirmacao.addEventListener('hidden.bs.modal', function () {
  if (comecarDeNovo) {
    comecarDeNovo = false;
    limparSemPerguntar = true;
    formulario.reset();
    formulario.elements.nome.focus();
  } else {
    formulario.querySelector('[type="submit"]').focus();
  }
});


// ---------- 10. Começo ----------

// O calendário só deixa escolher de hoje até 60 dias. Se hoje não tem mais
// horário livre, começa em amanhã.
(function prepararCalendario() {
  const hoje = meiaNoite(agoraNaLoja());
  const primeiroDia = horariosLivres(hoje).length > 0
    ? hoje
    : new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1);
  campoData.min = dataNoFormatoISO(primeiroDia);
  campoData.max = dataNoFormatoISO(ultimoDiaParaAgendar());
})();

atualizarHorarios();
atualizarTextosDoHorario();
atualizarSugestoesDeRaca();
atualizarContador();
atualizarResumo();
