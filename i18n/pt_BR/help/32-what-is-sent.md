source: 32f98984
title: O que o Portal envia, e para quem
seo: O que o Portal Launcher envia, e para quem
section: Ajuda e segurança
description: Todos os serviços com que o launcher se comunica, o que cada um fica sabendo, o que seus amigos podem ver e como desligar as partes opcionais.
keywords: privacidade, telemetria, rastreamento, analytics, coleta de dados, rede, hosts, firewall, servidores acessados, spyware, presença, o que os amigos veem, token, senha, cloudflare, código aberto, privacy, telemetry
---
O Portal não tem anúncios nem analytics de terceiros.{{^accounts}} Nada conta o que você clica nem informa isso aos criadores do Portal.{{/accounts}}{{#accounts}} Sem uma [conta do Portal](/help/portal-account), nada conta o que você faz nem informa isso aos criadores do Portal. Com uma, suas estatísticas de jogo ficam guardadas nela até você desligá-las: [O serviço de contas do Portal](#the-portal-account-service) explica o que isso significa.{{/accounts}}

O Portal precisa se comunicar com outros computadores para funcionar, e uma coisa é compartilhada com outras pessoas sem que ele pergunte antes: depois que você faz login no Modrinth, seus amigos do Modrinth podem ver que o Portal está aberto e o nome da instância que você está jogando. [O que seus amigos podem ver](#what-your-friends-can-see) explica como desligar isso.

As tabelas abaixo mostram tudo com que o launcher se comunica.

## Sempre que o Portal está aberto

| Quem | Endereço | Para quê |
|---|---|---|
| Servidores do Prism Launcher | `meta.prismlauncher.org` | As listas de versões do Minecraft, dos carregadores de mods e do Java. |
| GitHub | `api.github.com`, `github.com` | Verificar se há uma versão nova do Portal, e baixá-la. |
| Modrinth | `api.modrinth.com`, `cdn.modrinth.com` | Pesquisar e baixar mods e packs, e perguntar quais dos seus mods têm atualizações. |
| CurseForge | `api.curseforge.com`, `edge.forgecdn.net`, `mediafilez.forgecdn.net` | O mesmo, para o CurseForge. |
{{#accounts}}| Portal | `api.portallauncher.com` | A página inicial do dia no Descobrir, quando você o abre. É uma lista só, igual para todo mundo. O launcher não diz quem está perguntando. |
{{/accounts}}| Quem hospeda as imagens de um projeto | Qualquer endereço | A página de um projeto no Descobrir mostra a descrição que o autor escreveu. As imagens nela carregam de onde o autor as colocou, e os vídeos do YouTube ou do Vimeo. |

Verificar atualizações significa dizer ao Modrinth e ao CurseForge quais arquivos de mods você tem. Você pode desligar a verificação na abertura em **Configurações**, em **Mods e packs**, e a verificação de atualizações do próprio Portal em **Geral**.

## Quando você faz login e joga

| Quem | Endereço | Para quê |
|---|---|---|
| Microsoft | `login.microsoftonline.com`, `user.auth.xboxlive.com`, `xsts.auth.xboxlive.com` | Fazer o seu login. Você digita o código em `microsoft.com/link` no navegador. |
| Mojang | `api.minecraftservices.com`, `sessionserver.mojang.com`, `textures.minecraft.net` | Conferir se a conta tem o jogo, seu nome de jogador, suas skins e capas, e o dia em que o seu perfil do Minecraft foi criado. Quando você procura um jogador pelo nome ou abre o perfil dele: o ID do Minecraft, o nome, a skin e a capa dele. |
| Mojang | `piston-meta.mojang.com`, `resources.download.minecraft.net`, `libraries.minecraft.net`, `s3.amazonaws.com` | Baixar o jogo e o Java de que ele precisa. O último endereço guarda os arquivos de som e de idioma de versões muito antigas. |
| Servidores de download citados nas listas de versões | Vários | Os carregadores de mods são baixados dos servidores dos próprios criadores. O mesmo vale para um Java que você mesmo escolhe do Eclipse Temurin ou do Azul Zulu. |
| Servidores do Prism Launcher | `files.prismlauncher.org` | Bibliotecas antigas do Forge, só para o Minecraft 1.5.2 e anteriores. |
| Os servidores da sua lista de servidores | O endereço de cada um | Para mostrar se estão no ar, como o próprio jogo faz. |

Quando o Minecraft está rodando, o jogo e os mods dele fazem as próprias conexões, por exemplo com o servidor em que você entra. Essas não são do Portal.

## Só quando você usa o recurso

| Quem | Endereço | Quando |
|---|---|---|
| Modrinth | `api.modrinth.com`, `shared-instances.modrinth.com` | Se você fizer login no Modrinth: sua lista de amigos, uma conexão ao vivo que informa quem está online, e os packs compartilhados. |
| Os endereços que um arquivo de pack lista | Normalmente `cdn.modrinth.com` | Um arquivo `.mrpack` diz de onde cada um dos seus arquivos é baixado. Um arquivo de pack que não veio do Modrinth pode citar outros endereços. |
| Um site de compartilhamento de logs | `api.mclo.gs`, a não ser que você tenha escolhido outro | Só quando você clica em **Enviar** num log, e depois que o Portal pergunta. **Configurações**, em **Rede**, pode trocar isso por 0x0.st, hst.sh ou paste.gg. |
| Um endereço que você informa | Esse endereço | Quando você adiciona uma skin a partir de um link, ou cria uma instância a partir de um link. |
| Modrinth | `api.modrinth.com` | Se o [Turbo do jogo](/help/runtime-boost) estiver ligado numa instância: perguntar quais mods de desempenho servem, e baixá-los. |
| Discord, no seu próprio PC | Nenhum endereço | Só se você ligar **Mostrar no Discord que estou jogando**. O Portal se comunica com o app do Discord no seu PC, não com os servidores do Discord. |
{{#config.googleDrive}}| Google | `accounts.google.com`, `oauth2.googleapis.com`, `www.googleapis.com` | Se você conectar o Google Drive: fazer login, e guardar lá os mundos que você compartilha. Também quando você busca um mundo compartilhado no Drive de um amigo. |
{{/config.googleDrive}}| Mojang | `launchercontent.mojang.com` | Na configuração inicial: a imagem da versão mais nova do Minecraft, das notas de atualização da Mojang. |
| Microsoft | `aka.ms` | Na instalação, se **Visual Studio Runtime** estiver marcado: o instalador baixa o runtime do Visual C++ da Microsoft. |

A [janela clássica](/help/find-your-way#the-classic-window) tem alguns recursos que a janela principal não tem. Se você usá-los lá, o Portal também entra em contato com o Imgur (`api.imgur.com`) para enviar uma captura de tela, e com o Feed The Beast, o ATLauncher e o Technic (`api.feed-the-beast.com`, `dist.creeper.host`, `api.atlauncher.com`, `download.nodecdn.net`, `api.technicpack.net`) para ver e instalar os packs deles.

## O que seus amigos podem ver

Isto vale a partir do momento em que você faz login no Modrinth. Sem login no Modrinth, ninguém vê nada.

- **Que o Portal está aberto.** Sempre, enquanto você estiver logado.
- **O nome da instância que você está jogando.** Ligado por padrão. Desligue **O que estou jogando** em **Configurações**, em **Compartilhamento e privacidade**. Aí os amigos só veem que você está online.

Para não ser visto de jeito nenhum, saia da conta do Modrinth, na página Amigos ou em **Configurações**, em **Conta**.

## O que o Portal acrescenta ao jogo

Quando você joga, o Portal acrescenta ao Minecraft um pequeno componente próprio. Ele lê a lista de jogadores numa partida multijogador, para a página Amigos poder mostrar as pessoas que você encontrou. Ele lê isso só no seu PC e não abre nenhuma conexão própria.{{#accounts}}

Enquanto suas estatísticas de jogo estão ligadas, um segundo componente pede ao servidor em que você está jogando as suas estatísticas, do mesmo jeito que a tela Estatísticas do jogo faz, cerca de um minuto depois que você entra e depois a cada 2 horas. Ele só se comunica com esse servidor. Veja [Estatísticas de jogo](/help/play-statistics#on-servers).{{/accounts}}

## Sua conta Microsoft

O Portal nunca vê a sua senha. Você faz login na própria página da Microsoft, no seu navegador, e a Microsoft entrega um token ao Portal. O token fica guardado no seu PC, na pasta de dados do launcher.

## Sua conta do Modrinth

O login também é feito no navegador. O token fica guardado em `portallauncher.cfg`, na pasta de dados, e só é enviado para os próprios servidores do Modrinth.

## Mudar para onde o Portal se conecta

**Configurações**, em **Rede**, tem uma opção de proxy, e deixa você mudar o servidor da lista de versões, o servidor de arquivos do jogo e para onde os logs são enviados. Não mexa nos endereços dos servidores a menos que você saiba por que está mudando.
{{#accounts}}

## O serviço de contas do Portal

Sua [conta do Portal](/help/portal-account) fica num serviço do próprio Portal, em `api.portallauncher.com`. Ele roda na Cloudflare. Isto é o que ele fica sabendo e o que ele guarda.

| O quê | Em detalhe |
|---|---|
| Quem você é | Seu ID e seu nome do Minecraft. Nenhuma senha e nenhum endereço de e-mail. Pelo launcher, seu login da Microsoft e do Minecraft nunca vai para o Portal. Se você fizer login no site com a Microsoft, a Microsoft dá ao Portal um login que só funciona com o Xbox Live. O Portal usa esse login uma vez, para descobrir o seu ID do Minecraft, e não o guarda. |
| Um aviso diário | Uma vez por dia o launcher diz qual é o sistema operacional e qual é a versão do Portal. A partir disso, o Portal guarda totais diários sem nomes: contas ativas e novas, sistemas operacionais e versões do launcher. Se você {{^release.asksHelp}}guarda estatísticas de jogo{{/release.asksHelp}}{{#release.asksHelp}}ajuda a melhorar o Portal{{/release.asksHelp}}, sua versão do Portal e o país de onde você se conecta ficam guardados com elas também. |
| Dispositivos conectados | O nome que o launcher deu a cada um e quando foi usado pela última vez. Os tokens de login são guardados só como hash. Nenhum endereço IP é guardado. |
| Amigos | Seus amigos, solicitações e bloqueios. Os convites ficam guardados por 30 minutos, e os convites para um pack por 7 dias. |
| O que os amigos veem | Se você está online e o que está jogando, a menos que você desligue **Mostrar aos amigos o que estou fazendo**. |
| Um mundo aberto | Que um mundo está aberto e quem está entrando nele, só enquanto ele estiver aberto. O Portal não guarda nenhum endereço dele, e o jogo em si não passa pelo Portal. |
{{#config.sharedWorlds}}| Mundos compartilhados | O nome e a versão do Minecraft do mundo, quem pode entrar nele ou hospedá-lo, quem está com ele aberto, e quem fez os últimos 200 saves e quando. Quais PCs têm uma cópia, como palavras aleatórias. Nunca o mundo. Veja [Compartilhar um mundo](/help/shared-worlds). |
{{/config.sharedWorlds}}| O que você sincroniza | As configurações e listas que você escolhe manter iguais nos seus PCs. |
| Modrinth | Se você conectar: seu ID e seu nome do Modrinth. O login é usado uma vez para perguntar ao Modrinth de quem ele é, e não é guardado. Se você pedir a insígnia Criação, o Portal olha o que você publicou lá e que todos podem ver, e quantas vezes foi baixado. |
| Avaliações | O que você respondeu, o seu texto, quem pode lê-lo, quanto você tinha jogado e em qual versão. Uma resposta que ninguém pode ler também é guardada, porque conta na nota. Também fica guardado quem você denunciou ou marcou como útil, sem ser mostrado a outras pessoas. |
| Criadores que você segue | A lista, para que ela seja a mesma em todos os seus PCs. |
| Seu perfil | O que você escreveu (uma descrição, seu apelido, pronomes, um lugar), quem pode ver cada parte, suas [insígnias](/help/badges) e quais delas você mostra, os nomes, as capas e as skins que o Portal viu, o dia em que o seu perfil do Minecraft foi criado, que o launcher pergunta ao Minecraft, e um resumo para os seus amigos: todas as suas horas, ano a ano, o que você mais faz e os packs que você mais joga. O dia em que você fez algo pela primeira vez, como achar diamantes, é salvo junto, mas não aparece no seu perfil. O resumo é enviado no máximo a cada três dias, só enquanto outras pessoas puderem ver a sua página, e nunca diz quanto tempo você esteve ausente. Veja [Seu perfil](/help/your-profile). |
| Contas que você conectou | Para o seu perfil, só se você conectar: o site, o seu nome lá e o número pelo qual o site conhece você. Se você conectar o Discord, também as contas verificadas que você vinculou lá. O login é usado uma vez, para perguntar de quem é a conta, e não é guardado. No Twitch e no Bluesky, o Portal também pergunta ao site se a conta é verificada: quando você a conecta e, depois, mais ou menos uma vez por semana. |
| Seu histórico completo de jogo | Enquanto as estatísticas de jogo estão ligadas, mesmo quando você não sincroniza nada: suas horas em cada mês e em cada instância, as horas e os contadores de cada mundo, seus primeiros feitos, e dois totais para cada PC: quanto tempo você esteve no teclado e quanto tempo esteve ausente. Ele mantém certa a soma de todas as suas horas entre os seus PCs. Nenhum outro jogador o vê, e ele some quando você exclui as suas estatísticas. |
| Skins no seu perfil | Qual skin você usou e a partir de que dia, e as mais antigas que você adicionou. Todos podem vê-las, menos as que você ocultar. O Portal guarda o nome que a Mojang deu à imagem, nunca a imagem em si. |
| Comentários | Os comentários que você escreveu e os que estão no seu perfil, com o dia e quem escreveu. |
{{#config.messages}}| Mensagens para amigos | Só enquanto uma espera por um amigo que não está, por no máximo 30 dias, ou pelo seu próprio PC, se você escreveu no site. A conversa fica no seu PC e no do seu amigo. Se você denunciar mensagens: as que você escolheu. |
{{/config.messages}}| Pessoas | Quem você segue e quem segue você. |
| Jogadores que você procura | Quando você abre o perfil de qualquer jogador de Minecraft com o login feito, o Portal recebe o nome, a skin e a capa desse jogador, assinados pela Mojang, para guardar um histórico do que mudou. Não fica guardado quem olhou. O seu próprio histórico faz parte do seu perfil. Todos podem vê-lo, menos os nomes e as skins que você ocultar. |
| Denúncias | Se você denunciar o que alguém escreveu ou uma skin: o que era, por quê, e que foi você. A pessoa não é avisada. |
{{^release.asksHelp}}| Estatísticas de jogo | Ligadas numa conta nova até você desligá-las: cada sessão, quando e por quanto tempo, o pack e os mods dele, como terminou, os servidores públicos em que você entrou e os amigos com quem você jogou, as contagens do próprio Minecraft dos seus mundos e servidores, quais recursos do Portal você usa e que tipo de PC você tem. Também quanto tempo o jogo levou para iniciar, quanta memória e qual Java ele recebeu, quantas capturas de tela você tirou e quantas outras pessoas estavam numa sessão. Para cada instância: a versão do Minecraft, o carregador, os mods, quantos pacotes de recursos e de shaders ela tem, e o shader que está ligado. Para uma falha: o código de saída, o mod que o relatório de falha culpou e se a solução proposta funcionou. Nunca nomes de mundos, sementes, coordenadas nem o chat. Veja [Estatísticas de jogo](/help/play-statistics). |
{{/release.asksHelp}}{{#release.asksHelp}}| Estatísticas de jogo | Ligadas numa conta nova até você desligá-las: cada sessão, quando e por quanto tempo, o pack e os mods dele, os servidores públicos em que você entrou e os amigos com quem você jogou, e as contagens do próprio Minecraft dos seus mundos e servidores. Também quanto tempo o jogo levou para iniciar e quantas capturas de tela você tirou. Para cada instância: a versão do Minecraft, o carregador, os mods, quantos pacotes de recursos e de shaders ela tem, e o shader que está ligado. Nunca nomes de mundos, sementes, coordenadas nem o chat. Veja [Estatísticas de jogo](/help/play-statistics). |
| O que ajuda a melhorar o Portal | {{^release.helpsFromStart}}Só depois que você diz sim, na configuração inicial ou em Configurações: {{/release.helpsFromStart}}{{#release.helpsFromStart}}Ligado até você desligar, na configuração inicial ou em Configurações: {{/release.helpsFromStart}}quantas vezes por dia você usa os recursos do Portal, que tipo de PC você tem (os nomes do processador e das placas de vídeo e em qual delas o jogo rodou, sistema, memória, núcleos do processador, telas, e a memória e o Java que o jogo recebeu), quando você teve uma instância, clicou em Jogar e viu o jogo abrir pela primeira vez, ou o que impediu isso, como foi cada inicialização do jogo e quanto tempo ela levou, se o PC desligou ou o Portal fechou enquanto você jogava, se os números de um servidor foram contados, como cada sessão terminou e, para uma falha, quando foi, a versão do Minecraft, o carregador, o código de saída, o mod que o relatório de falha culpou e se a solução proposta funcionou. {{#release.helpsFromStart}}Também envia os quadros por segundo, quantos mods o jogo tinha, que tipo de falha foi, em que parte do Descobrir você instalou algo, quantas vezes uma pesquisa não encontrou nada (nunca o que você pesquisou) e quais instalações, atualizações, importações, logins e tentativas de entrar no jogo de um amigo falharam, e por quê. Enquanto você guarda estatísticas de jogo, envia também qual pack foi aberto em cada inicialização. O launcher também baixa uma lista de quanto tempo os packs levam para iniciar, igual para todo mundo, para mostrar ao lado dos seus tempos. {{/release.helpsFromStart}}Os dados do seu PC são enviados quando você faz login e quando eles mudam. Os nomes podem ser desligados separadamente. Uma conta criada antes de o Portal fazer essa pergunta tinha uma opção só para isto e para as estatísticas: se ela estava ligada, isso conta como o seu sim. Nunca arquivos, logs nem o chat, e nunca um número de série nem o nome do seu PC. |
{{/release.asksHelp}}

Amigos que entram no mundo um do outro se conectam diretamente, então podem ver o endereço IP um do outro. Se uma conexão direta não for possível, o launcher pode usar um servidor intermediário (relay) mantido pela Cloudflare.

O Portal tem um único administrador: a pessoa que o desenvolve. O administrador pode ver nomes, quem está online, o que está sendo jogado, quais mundos estão abertos, as estatísticas de cada jogador e o que ele envia para ajudar a melhorar o Portal. Pesquisar uma pessoa, abrir a conta dela e ver as estatísticas dela são ações que ficam anotadas num log, uma a uma.

Você pode ver tudo isso, baixar e excluir. Veja [Baixar ou excluir os dados da sua conta](/help/account-data).
{{/accounts}}

## Este site

O site conta as visitas sem cookies, por meio da Vercel, que o hospeda. As fontes, imagens e sons vêm do próprio site. A cor e o tema que você escolhe ficam salvos no seu próprio navegador, e em nenhum outro lugar.{{#accounts}} Se você fizer login no site, ele guarda um cookie para esse login, que os scripts da própria página não conseguem ler, e mais um para o idioma que você escolher, se escolher um.{{/accounts}}{{^accounts}} O único cookie dele guarda o idioma que você escolhe, e só se você escolher um.{{/accounts}} Mais na [página de privacidade](/privacy).

## Ler o código

O Portal é de código aberto, sob a GPL-3.0. Tudo o que está acima pode ser conferido no [código-fonte](https://github.com/{{config.repo}}).
