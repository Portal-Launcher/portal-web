source: 8948f9a7
title: Resolver uma falha
seo: Falhas no Portal Launcher: o que cada botão faz
section: Ajuda e segurança
description: O que o Portal faz quando o jogo fecha inesperadamente, e como encontrar o mod com problema quando o registro não diz.
keywords: falha, crash, minecraft fechou, jogo não abre, minecraft fecha sozinho, código de saída, exit code, erro, mod quebrado, dependência faltando, sem memória, java errado, encontrar o mod com problema, relatório de falha, crash report, log
---
Quando o Minecraft fechar inesperadamente, abra a instância. A **Visão geral** mostra **Fechou inesperadamente na última vez que você jogou**, com o que deu errado numa frase e a solução num botão.

![A Visão geral depois de uma falha. Ela diz que falta um mod obrigatório, e oferece um botão para baixar esse mod e um menu chamado Outras formas.](p-crash)

## O que o Portal consegue identificar

| O que deu errado | O que o Portal oferece |
|---|---|
| Um mod precisa de outro mod que está faltando ou é antigo demais | Baixar esse mod. |
| Memória insuficiente | Dar mais memória à instância. |
| O Java errado para este Minecraft | Trocar pelo certo. |
| Um mod está desatualizado | Atualizar o mod. |
| Funcionava antes da última atualização | Desfazer essa atualização. |
| Funcionava antes de você mudar várias coisas | Voltar para os últimos mods que funcionaram. |
| Um mod é citado na falha | Desativar esse mod. |

**Outras formas**, ao lado do botão principal, lista as outras soluções possíveis.

## Quando o registro não diz

Clique em **Encontrar o mod com problema**. O Portal desativa metade dos seus mods e pede para você clicar em **Jogar**. Normalmente ele percebe sozinho se o jogo fechou. Quando não consegue, você diz: **Fechou inesperadamente** ou **Funcionou**. Aí ele divide pela metade de novo. Num pack de 200 mods, dá para chegar a um único nome em umas nove tentativas.

Quando termina, todos os mods voltam a ficar ativados, inclusive o que ele encontrou. Você escolhe o que fazer com esse: deixar desativado, atualizar se houver uma versão mais nova, ou deixar como está.

## Ainda não resolveu

Se a instância estiver com o [Turbo de execução](/help/runtime-boost) ligado, desligue e tente mais uma vez, para descartar essa causa.

A aba **Logs** tem tudo o que o jogo escreveu. Se você [pedir ajuda](/help/get-help), é com esse registro que dá para resolver o problema.

Não usa o Portal, ou quer ler o registro você mesmo? [Cole-o no leitor de falhas](/fix-minecraft-modpack-crash#read).
