source: af6e48be
title: Turbo de execução
seo: Turbo de execução: jogo abre mais rápido - Portal Launcher
section: Seu jogo
description: Um só botão em cada instância ajusta o Java, a escolha da placa de vídeo e o processo do jogo, e cronometra quanto tempo o Minecraft leva para abrir.
keywords: fps, lag, minecraft lento, travando, travadinhas, performance, desempenho, otimizar minecraft, mais rápido, sodium, lithium, mods de performance, placa de vídeo, gpu, notebook, tempo de inicialização, coletor de lixo, garbage collector, quadros mais estáveis, portal runtime, fps baixo, aumentar fps
---
O **Turbo de execução** é um botão que fica desligado até você ligar. Com ele ligado, o Portal prepara algumas coisas toda vez que o jogo abre e mede quanto tempo a abertura leva. No registro, ele aparece como Portal Runtime.

O Portal não promete um número. O quanto ajuda depende do seu PC e do pack, então experimente numa instância e tire suas próprias conclusões.

## Ligar

Abra a instância. O **Turbo de execução** fica no painel à direita da **Visão geral**, com um botão.

![A Visão geral de uma instância. O painel à direita lista Conteúdo, Compartilhamento, Memória e Turbo de execução, que está desligado.](crash)

As **Configurações** do próprio Portal, em **Performance**, têm o botão para todas as instâncias de uma vez. Uma instância pode ter sua própria opção na aba **Configurações** dela, em **Performance**.

## O que ele faz

Com o botão ligado, cada abertura daquela instância recebe o seguinte.

| O quê | Em detalhes |
|---|---|
| Configurações do Java | O Portal escolhe a memória e o coletor de lixo pela quantidade de mods da instância e pela memória do PC. Ele deixa uma boa parte da memória para o Windows. Tudo o que você mesmo definiu para a instância, como a memória ou seus próprios argumentos do Java para o coletor, fica como está. |
| A melhor placa de vídeo | Num PC com duas placas de vídeo, como muitos notebooks, o Portal define a preferência do Windows que manda o Java para a de alto desempenho. É a mesma opção por aplicativo que o Windows tem em Gráficos, gravada só para o seu usuário. |
| O processo do jogo | O Minecraft roda com uma prioridade um pouco mais alta, fica fora da economia de energia do Windows para aplicativos em segundo plano e prefere os núcleos mais rápidos nos processadores que têm dois tipos. |
| Mods de performance | O Portal pergunta ao Modrinth quais mods de uma lista curta servem para a versão do Minecraft e o carregador da instância, e baixa esses mods. A lista tem mods conhecidos como Sodium, Lithium, FerriteCore, Entity Culling, ImmediatelyFast e ModernFix, e os equivalentes deles para Forge e NeoForge. |
| Tempo de abertura | O Portal cronometra a abertura. Depois de uma abertura cronometrada, a Visão geral mostra uma linha **Inicialização**, como “12 s até a tela de título”, e como isso se compara com o normal. |

## Sobre os mods que ele adiciona

- Eles ficam na pasta do próprio Portal, não na pasta `mods` da instância, então os arquivos da instância não mudam.
- Um mod que a instância já tem não é adicionado duas vezes, e um mod que entra em conflito com um que você tem é pulado.
- Uma instância sem carregador de mods não recebe nenhum.
- Para um carregador ou versão em que o Portal não tem um jeito testado de passar mods de fora da pasta `mods`, nenhum é adicionado, e o registro avisa.

A aba **Logs** lista tudo o que o turbo fez numa abertura, em linhas que começam com “Portal Runtime”: os argumentos do Java que ele escolheu, a opção da placa de vídeo e cada mod que ele passou para o jogo.

## Nada aqui impede o jogo de abrir

Se uma etapa falhar, como o Modrinth não responder, o Portal pula essa etapa e abre o jogo mesmo assim.

## Quando algo não se comporta

Desligue o botão e abra o jogo de novo. Se o problema sumir, o turbo fazia parte dele, e o registro da abertura com ele ligado diz o que foi adicionado. Essa também é a primeira coisa a tentar quando um mod dá problema numa instância com o turbo ligado.

## Quadros mais estáveis

No mesmo grupo **Performance**, **Quadros mais estáveis** configura o coletor de lixo do Java para pausas curtas, assim o jogo trava menos enquanto organiza a memória. **Coletor de lixo** então escolhe entre dois:

- **G1**, com configurações ajustadas para o Minecraft. Funciona em qualquer versão do Java.
- **Shenandoah**, que deixa as pausas mais curtas. Precisa do Java 11 ou mais novo.

Enquanto o Turbo de execução estiver ligado, ele mesmo escolhe o coletor, e essas duas linhas ficam esperando. Elas também podem ser definidas para todas as instâncias de uma vez, em **Configurações**, em **Minecraft**.

## Mais memória

A memória é uma opção à parte, e muitas vezes a que mais importa num pack grande. Veja [Memória e Java](/help/memory-and-java).
