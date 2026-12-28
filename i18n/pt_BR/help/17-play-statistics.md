source: 2a2112f6
title: Estatísticas de jogo
seo: Suas estatísticas do Minecraft no Portal Launcher
section: Seu jogo
description: O que o Portal guarda sobre o que você joga, nos seus mundos e em servidores, e como desligar ou excluir isso.
keywords: estatísticas, stats, tempo de jogo, horas jogadas, sequência, blocos minerados, servidores, rastreamento, desligar estatísticas, excluir estatísticas, apagar estatísticas
needs: accounts
---
O Portal guarda um registro do que você joga junto com a sua [conta do Portal](/help/portal-account). As horas e os números do [seu perfil](/help/your-profile) vêm daí. Uma conta nova já começa com isso ligado. Você pode desligar, ou excluir o que foi guardado, quando quiser.

## O que é registrado

- Quando você jogou e por quanto tempo, em qual pack, versão do Minecraft e carregador de mods, e os mods do pack.
- A diferença entre o relógio do seu PC e o UTC, para que uma madrugada conte como noite aí onde você está. O lugar em si não é registrado.
{{^release.asksHelp}}- Como uma sessão terminou, incluindo uma falha.
{{/release.asksHelp}}- Os servidores públicos em que você entrou e os amigos com quem jogou.
- As contagens que o Minecraft guarda para você, como blocos minerados, distância percorrida a pé e progressos conquistados, nos seus próprios mundos e [em servidores](#on-servers).
{{^release.asksHelp}}- Quais recursos do Portal você usa e em que tipo de PC você joga.{{/release.asksHelp}}

Nunca nomes de mundos, sementes, coordenadas nem o chat.

**Baixar meus dados**, na [página da sua conta](/account), entrega tudo isso em um arquivo. O administrador do Portal também pode ver, para descobrir por que algo não funciona: a [página de privacidade](/privacy) diz o que o administrador vê e como cada consulta fica anotada.

{{#release.asksHelp}}Quais recursos do Portal você usa, que tipo de PC você tem, como os jogos iniciam e o que causou uma falha não fazem parte disso. Isso é [Ajudar a melhorar o Portal](#help-make-portal-better), uma escolha à parte.

{{/release.asksHelp}}As sessões jogadas sem conexão esperam no seu PC e são enviadas junto com a próxima.

## Em servidores

Num mundo no seu PC, o Minecraft escreve as contagens num arquivo, e o Portal lê esse arquivo depois que o jogo fecha. Num servidor, as contagens ficam com o servidor, então o Portal acrescenta um pequeno componente próprio quando inicia o jogo. Ele só entra nas versões do Minecraft e nos carregadores com que foi testado. Nos outros casos nada é acrescentado, e as estatísticas da instância dizem que os servidores não são contados ali. Ele não é um mod e nunca vai para a sua pasta de mods.

Esse componente pede ao servidor as suas estatísticas do mesmo jeito que a tela Estatísticas do jogo faz: cerca de um minuto depois que você entra, depois a cada 2 horas enquanto você fica, e sempre que você mesmo abre essa tela. Ele não envia mais nada e só se comunica com o servidor em que você está. O que o servidor responde fica guardado na pasta da instância e é enviado com as suas estatísticas depois que o jogo fecha.

Os Realms ainda não são contados.

Para deixar esse componente fora de uma instância, ligue **Iniciar sem o agente do Portal** nas configurações dela. Com as estatísticas desligadas, ele fica fora de todas as instâncias.

## Desligar ou ligar

- **No launcher:** **Configurações**, depois {{^release.asksHelp}}**Conta do Portal**{{/release.asksHelp}}{{#release.asksHelp}}**Conta**{{/release.asksHelp}}, depois **Guardar minhas estatísticas de jogo**.
- **Neste site:** **Estatísticas de jogo** na [página da sua conta](/account), em **Privacidade**.
{{#release.asksStatistics}}- **Na instalação:** desligue **Estatísticas de jogo** nas **Opções** do instalador, ou desmarque **Play statistics** na página **Components** do instalador completo. Aí o Portal as desliga na sua conta na primeira vez que fizer login, antes de qualquer coisa ser enviada.{{/release.asksStatistics}}

Com isso desligado, nada mais é registrado, e o serviço de contas recusa qualquer dado sobre o que você joga. O que foi coletado até ali fica guardado até você excluir.

Uma conta criada antes do Portal 2.1.0 mantém a escolha que tinha, então as estatísticas dela ficam desligadas até você ligá-las.

{{#release.asksHelp}}## Ajudar a melhorar o Portal

{{^release.helpsFromStart}}O Portal pergunta isso uma vez, na configuração inicial, sem nenhuma opção marcada de antemão. Se você configurou o Portal antes de essa pergunta existir, um aviso mostra uma única vez onde fica essa opção. Se você disser sim, ele envia{{/release.helpsFromStart}}{{#release.helpsFromStart}}Isso fica ligado até você desligar. A configuração inicial diz o que é enviado, e você pode desmarcar ali. Se você configurou o Portal antes disso, um aviso diz uma única vez que está ligado e onde desligar. Nada é enviado antes de você ver um dos dois. Ele envia{{/release.helpsFromStart}} com que frequência você usa os recursos do Portal, que tipo de PC você tem (com os nomes do processador e das placas de vídeo), até onde você chegou nele, como foi cada inicialização do jogo e quanto tempo ela levou, se o PC desligou ou o Portal fechou enquanto você jogava, se os números de um servidor foram contados, como cada sessão terminou e, quando um jogo fecha inesperadamente, em que ele estava rodando e qual mod foi a causa. Os dados do seu PC são enviados quando você faz login, antes de você ter jogado qualquer coisa, e quando mudam. {{^release.helpsFromStart}}Enquanto você não disser sim, nada disso é enviado. {{/release.helpsFromStart}}{{#release.helpsFromStart}}Também envia os quadros por segundo, quantos mods o jogo tinha, que tipo de falha foi, em que parte do Descobrir você instalou algo, quantas vezes uma pesquisa não encontrou nada (nunca o que você pesquisou) e quais instalações, atualizações, importações, logins e tentativas de entrar no jogo de um amigo falharam, e por quê. Enquanto você guarda estatísticas de jogo, envia também qual pack foi aberto em cada inicialização. {{/release.helpsFromStart}}Nunca arquivos, logs nem o chat, e nunca um número de série nem o nome do seu PC.

{{#release.helpsFromStart}}Em troca, as estatísticas de uma instância mostram quanto tempo packs do mesmo tamanho levam para iniciar em PCs com a mesma quantidade de memória que o seu, assim que houver dados de gente suficiente.

{{/release.helpsFromStart}}Os nomes do seu processador e das suas placas de vídeo podem ser desligados separadamente, em **Informar meu processador e minha placa de vídeo**, logo abaixo. Se você disse sim antes de o Portal pedir esses nomes, eles não são enviados até você ligar essa opção.

Isso não tem nada a ver com as suas estatísticas de jogo: uma coisa pode estar ligada sem a outra. Desligue de novo quando quiser: nada mais é enviado, e o que já foi enviado é excluído na hora.

- **No launcher:** **Configurações**, depois **Conta**, depois **Ajudar a melhorar o Portal**.
- **Neste site:** **Ajudar a melhorar o Portal** na [página da sua conta](/account), em **Privacidade**.

Uma conta criada antes de o Portal fazer essa pergunta tinha uma opção só para as duas coisas, e a escolha continua valendo. Se ela estava ligada, isso conta como o seu sim, mesmo que você nunca tenha mexido nela.

{{/release.asksHelp}}## Excluir o que foi coletado

Clique em **Excluir minhas estatísticas** em **Seus dados**, na [página da sua conta](/account), ou **Remover minhas estatísticas** nas configurações de {{^release.asksHelp}}**Conta do Portal**{{/release.asksHelp}}{{#release.asksHelp}}**Conta**{{/release.asksHelp}} do launcher. Todos os anos coletados até agora são removidos, e isso não pode ser desfeito.{{#release.asksHelp}} O que foi enviado para ajudar a melhorar o Portal também é removido. Enquanto isso estiver ligado, o seu launcher envia de novo, pouco depois, que tipo de PC você tem.{{/release.asksHelp}} Para que novas estatísticas não sejam guardadas, desligue também a opção.

Excluir a sua conta inteira também remove as suas estatísticas. Veja [Baixar ou excluir os dados da sua conta](/help/account-data).
