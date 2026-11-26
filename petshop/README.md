# Focinho Feliz Pet Shop

Site de um petshop fictício, feito para o projeto da disciplina. Na **fase 1**, o site tinha só HTML. Na **fase 2**, ganhou visual com CSS e Bootstrap, funções em JavaScript, o formulário de cadastro do cliente e do pet, o agendamento de banho e tosa (com tele-busca ou entrega na loja) e recursos de acessibilidade.

**Site publicado:** https://gabrieloiw.github.io/uniprojects/petshop/

## Como navegar

Todas as páginas têm a mesma estrutura:

- **Faixa do topo:** endereço, telefone, horário de funcionamento, a situação da loja naquele momento ("Aberto agora · fecha às 19h" ou "Fechado agora · abre amanhã às 8h") e os botões de acessibilidade.
- **Cabeçalho:** logotipo, nome e slogan do petshop e o botão **Agendar banho e tosa**.
- **Menu:** Início, Produtos, Serviços, Agendamento e Contato. A página aberta fica sublinhada em amarelo. No celular, o menu vira o botão **Menu**, que abre e fecha a lista.
- **Rodapé:** links das páginas, contato, autoria, créditos das fotos e link para este código-fonte.
- **Voltar ao topo:** depois de rolar a página, aparece no canto de baixo um botão redondo com uma seta para cima.

## Páginas e funcionalidades

| Página | Arquivo | O que tem |
|---|---|---|
| Início | `index.html` | Carrossel com quatro destaques (banho, tosa, alimentação e brinquedos) que troca sozinho a cada 6 segundos e tem botão para pausar. Saudação de acordo com a hora ("Bom dia", "Boa tarde" ou "Boa noite") e a data de hoje. **Dica do dia** sobre cuidados com o pet, que muda a cada dia (o botão **Outra dica** mostra a seguinte). Cartões das três categorias de produtos e resumo dos serviços e das duas formas de atendimento. |
| Produtos | `produtos.html` | Dois produtos de cada categoria (Alimentação, Brinquedos e Acessórios), cada um num cartão com foto, descrição e valor. Os botões do topo levam direto à categoria. |
| Serviços | `servicos.html` | Tabela com os serviços: nome, descrição, valor e se o serviço tem tele-busca. Abaixo, como funciona a tele-busca e o botão para agendar. No celular, a tabela rola para o lado. |
| Agendamento | `agendamento.html` | **Página nova.** Formulário de cadastro do tutor e do pet, com a escolha do serviço, da forma de atendimento, do dia e do horário. Explicado em detalhe abaixo. |
| Contato | `contato.html` | Endereço, telefone, WhatsApp, e-mail e horário de funcionamento. A linha do horário que vale hoje recebe o selo **Hoje**. O e-mail abre o programa de e-mail do computador. |

## Como agendar banho e tosa

A página **Agendamento** tem três etapas e, ao lado (embaixo, no celular), um **resumo** que muda a cada campo preenchido: pet, serviço, forma de atendimento, dia e horário e o valor total.

1. **Seus dados:** nome completo, CPF, sexo, telefone, e-mail e endereço. O CPF, o telefone e o CEP recebem pontos, traços e parênteses enquanto você digita, e o CPF é conferido pelos dígitos verificadores.
2. **Dados do pet:** nome, espécie (cão ou gato), raça (com sugestões que mudam conforme a espécie), idade em anos, porte, observações (até 300 caracteres, com contador) e a confirmação de que a vacinação está em dia.
3. **Serviço e agendamento:**
   - **Serviço:** banho, tosa ou os dois.
   - **Forma de atendimento:** **tele-busca** (buscamos o pet no endereço informado e o levamos de volta) ou **entrega no local** (você traz o pet à loja e o busca depois).
   - **Data:** escolhida num calendário, de hoje até 60 dias. Domingos e feriados são recusados, porque a loja está fechada.
   - **Horário:** a lista mostra só os horários livres daquele dia, de meia em meia hora: de segunda a sexta, das 8h às 18h; aos sábados, das 8h às 13h. Para hoje, só aparecem horários a partir de 1 hora depois de agora. O nome do campo muda conforme a forma de atendimento: "Horário da busca" ou "Horário de chegada à loja".
   - **Lembrete:** opção de receber um lembrete por WhatsApp no dia anterior.

Ao clicar em **Confirmar agendamento**, todos os campos são conferidos. Se faltar algo, aparece no topo a lista do que precisa ser corrigido; cada item é um link que leva ao campo, e a mensagem também aparece embaixo do próprio campo. Com tudo certo, abre uma janela com o **protocolo** e o resumo do agendamento. O botão **Limpar formulário** pergunta antes de apagar.

**Valores** (porte pequeno, os mesmos da página de Serviços): banho R$ 50,00; tosa R$ 40,00; banho e tosa R$ 90,00; a tele-busca soma R$ 30,00 (R$ 15,00 por trajeto, ida e volta). Para porte médio ou grande, o resumo avisa que a equipe confirma o valor final.

> Por ser um projeto acadêmico, o site não tem servidor: os dados do formulário não são enviados a lugar nenhum e ficam só no navegador.

## Recursos dinâmicos (JavaScript)

| Recurso | Arquivo |
|---|---|
| Carrossel: troca a cada 6 segundos (`setInterval`), para com o mouse em cima, tem botão **Pausar/Continuar** e as setas e os indicadores do Bootstrap | `js/inicio.js` |
| Saudação pela hora do dia e dica do dia | `js/inicio.js` |
| Situação da loja (aberta ou fechada), conferida de novo a cada 30 segundos (`setInterval`), no horário de Brasília | `js/principal.js` |
| Selo **Hoje** no horário de funcionamento e botão **voltar ao topo** | `js/principal.js` |
| Formulário: máscaras, validação do CPF e dos demais campos, calendário, horários livres, resumo com o valor total e janela de confirmação | `js/agendamento.js` |
| Tamanho da letra e alto contraste | `js/acessibilidade.js` |

## Acessibilidade

Recursos pensados principalmente para pessoas cegas ou com baixa visão:

- **Texto alternativo (`alt`) em todas as fotos**, descrevendo o que aparece nelas, para o leitor de tela fazer a audiodescrição. O logotipo tem `alt` vazio porque o nome do petshop já está escrito ao lado (o leitor de tela não repete a informação), e os ícones decorativos ficam escondidos do leitor de tela.
- **Pular para o conteúdo:** primeiro item de cada página. Aparece ao apertar a tecla Tab e leva direto ao conteúdo, sem passar pelo menu.
- **Tamanho da letra:** os botões **A-**, **A** e **A+** da faixa do topo diminuem, voltam ao padrão ou aumentam a letra do site todo (até 150%).
- **Alto contraste:** fundo preto, texto branco e links e botões amarelos.
- A escolha da letra e do contraste fica **guardada no navegador** e vale para todas as páginas.
- **Carrossel:** tem botão para pausar, para sozinho quando recebe o foco do teclado e já começa parado para quem ativou "reduzir movimento" no sistema.
- **Formulário:** todo campo tem rótulo ligado a ele, os obrigatórios são avisados ao leitor de tela, e as mensagens de erro são lidas junto com o campo.
- O menu informa ao leitor de tela qual é a **página atual**; a tabela de serviços tem cabeçalhos de coluna e de linha; todo elemento que recebe o foco do teclado ganha um contorno bem visível; as cores do texto têm contraste de pelo menos 4,5:1 com o fundo; e as páginas são marcadas como português do Brasil.

## Ajustes realizados na fase 2

Ajustes feitos no que veio da fase 1, para evitar problemas antes da publicação:

1. **Visual e celular:** a fase 1 não tinha CSS. Agora o site usa o Bootstrap e um arquivo de estilos próprio, e se adapta ao celular: o menu vira um botão, a tabela de serviços rola para o lado em vez de estourar a tela, e as fotos se ajustam à largura disponível.
2. **Menus:** a página Agendamento entrou nos dois menus (cabeçalho e rodapé). A página aberta fica destacada e é anunciada ao leitor de tela (`aria-current`). Os dois menus ganharam nomes diferentes ("Menu principal" e "Links do rodapé") para o leitor de tela não confundir um com o outro.
3. **Linhas de separação:** as linhas `<hr>` entre cabeçalho, conteúdo e rodapé saíram; com o CSS, a separação é feita pelas cores de fundo.
4. **Serviços:** a tabela ganhou a linha **Tosa** (R$ 40,00), porque o agendamento oferece banho e tosa separados; o "Banho e tosa" continua R$ 90,00 (R$ 50,00 + R$ 40,00). O texto "Para agendar, ligue..." passou a indicar o agendamento pelo site para banho e tosa e o telefone para os demais serviços. Os cabeçalhos da tabela agora dizem se são de coluna ou de linha (`scope`), e o nome de cada serviço virou o cabeçalho da sua linha.
5. **Créditos:** o rodapé dizia "Fotos dos produtos"; como o carrossel tem fotos que não são de produtos, passou a dizer "Fotos".
6. **Ícone da aba:** o site ganhou um ícone (o logotipo da patinha). Sem ele, o navegador procurava um `favicon.ico` que não existia e registrava um erro na publicação.
7. **Imagens:** as fotos que ficam abaixo da primeira tela só são baixadas quando a pessoa chega perto delas (`loading="lazy"`), e todas mantêm largura e altura declaradas, para a página não "pular" enquanto elas carregam.
8. **Bibliotecas externas:** o Bootstrap e os ícones vêm de uma CDN com conferência de integridade (`integrity`): se o arquivo recebido não for exatamente o original, o navegador o recusa.

## Como abrir no computador

Baixe ou clone o repositório e abra o arquivo `index.html` em qualquer navegador. Não é preciso instalar nada. O Bootstrap, os ícones e a fonte vêm da internet: sem conexão, as páginas abrem com todo o conteúdo, mas com o visual incompleto e o carrossel parado.

## Estrutura dos arquivos

```
petshop/
├── index.html          página inicial (carrossel, saudação e dica do dia)
├── produtos.html       produtos por categoria
├── servicos.html       serviços, valores e tele-busca
├── agendamento.html    cadastro do tutor e do pet e agendamento
├── contato.html        contato e horário
├── README.md           este arquivo de ajuda
├── css/
│   └── estilo.css      estilos do site (cores, carrossel, formulário, alto contraste)
├── js/
│   ├── acessibilidade.js   tamanho da letra e alto contraste
│   ├── principal.js        situação da loja, selo "Hoje" e voltar ao topo
│   ├── inicio.js           carrossel, saudação e dica do dia
│   └── agendamento.js      máscaras, validação, horários, resumo e confirmação
└── imagens/
    ├── logo.svg        logotipo e ícone da aba
    ├── carrossel/      fotos dos destaques da página inicial
    └── *.jpg           fotos dos produtos
```

## Créditos

Fotos do [Pexels](https://www.pexels.com/), de uso gratuito conforme a [licença do Pexels](https://www.pexels.com/license/):

- `racao-caes.jpg` e `carrossel/alimentacao.jpg`: https://www.pexels.com/photo/overhead-shot-of-dog-food-in-a-white-and-blue-bowl-4432260/
- `racao-gatos.jpg`: https://www.pexels.com/photo/cat-with-food-16618557/
- `bola-borracha.jpg` e `carrossel/brinquedos.jpg`: https://www.pexels.com/photo/dog-in-black-collar-with-ball-in-teeth-7210262/
- `varinha-gatos.jpg`: https://www.pexels.com/photo/animal-pet-cute-fur-18188816/
- `cama-acolchoada.jpg`: https://www.pexels.com/photo/beagle-lying-on-back-on-dog-bed-11060015/
- `coleira-guia.jpg`: https://www.pexels.com/photo/portrait-of-a-dog-with-collar-20843108/
- `carrossel/banho.jpg`: https://www.pexels.com/photo/brown-chihuahua-485294/
- `carrossel/tosa.jpg`: https://www.pexels.com/photo/yorkshire-terrier-in-bath-6222967/

O logotipo (`logo.svg`) foi desenhado para o projeto. Bibliotecas: [Bootstrap 5.3](https://getbootstrap.com/) e [Bootstrap Icons](https://icons.getbootstrap.com/) (licença MIT); fonte [Nunito](https://fonts.google.com/specimen/Nunito) (SIL Open Font License).

## Autoria

Gabriel Ferreira, 2026. O Focinho Feliz é um petshop fictício: nome, endereço, produtos, preços e contatos foram criados para o projeto.
