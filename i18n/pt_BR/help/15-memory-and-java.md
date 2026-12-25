source: 4d96bd1a
title: Memória e Java
seo: Memória e Java nas configurações do Portal Launcher
section: Seu jogo
description: Dê mais ou menos memória ao Minecraft, para todas as instâncias ou para uma só, e deixe o Portal escolher o Java certo ou escolha o seu.
keywords: ram, memória, alocar mais ram, aumentar ram minecraft, sem memória, out of memory, xmx, xms, java, jdk, jre, versão do java, java errado, temurin, zulu, argumentos jvm, argumentos do java, coletor de lixo, garbage collector, lag
---
O Minecraft roda em Java, e o Java recebe a informação de quanta memória o jogo pode usar. O Portal configura as duas coisas para você. Mude quando um pack pedir mais memória, ou quando o jogo disser que ela acabou.

## Quanta memória dar

Na primeira vez que o Portal abre, ele define a memória a partir do que o seu PC tem. Ele fica abaixo de três quartos da memória do PC e nunca vai abaixo de 1 GB.

Mais nem sempre é melhor. O próprio conselho da configuração é que modpacks grandes precisam de mais, e que dar ao jogo muito mais do que ele precisa não o deixa mais rápido.

## Mudar para todas as instâncias

Abra **Configurações**, depois **Minecraft**. O grupo **Memória** tem:

| Configuração | O que é |
|---|---|
| **Memória do jogo** | O máximo de memória que o Minecraft pode usar. É esta que você deve mudar. |
| **Memória inicial** | O que o Java pega assim que o jogo começa, antes de crescer até o valor acima. |
| **Avisar quando o PC estiver com pouca memória** | Antes de iniciar, o Portal confere se o PC tem tanta memória livre quanto a que o jogo recebe, e avisa quando não tem. |

## Mudar para uma instância

Um modpack pesado pode ter mais que os outros.

1. Abra a instância e vá na aba **Configurações** dela.
2. Em **Java e memória**, mude **Memória**. O Portal mostra um valor recomendado ao lado.

Uma linha que você muda vale só para esta instância. A seta ao lado dela volta a linha para o que está em **Configurações**.

Quando você cria uma instância, **Avançado**, na janela **Nova instância**, tem **Dar um limite próprio a esta instância** para a mesma coisa.

## Quando não é suficiente

- Se o jogo fechou inesperadamente porque a memória acabou, a Visão geral da instância diz isso e oferece dar mais. Veja [Resolver uma falha](/help/fix-a-crash).
- Se o PC não tiver tanta memória livre quando você apertar **Jogar**, o Portal pergunta antes e oferece começar com menos.

## Java

Deixe **Deixar o Portal gerenciar o Java** ligado. Assim o Portal baixa o Java certo para cada versão do Minecraft e o mantém atualizado. Versões diferentes do Minecraft precisam de versões diferentes do Java, e é essa a parte que mais dá errado quando é configurada à mão.

As outras opções ficam em **Configurações**, em **Minecraft**, no grupo **Java**:

| Configuração | O que faz |
|---|---|
| **Baixar o Java quando nenhum servir** | Deixa o Portal baixar um Java quando nenhum dos que estão no PC serve para a versão do Minecraft. |
| **Usar este Java em vez disso** | Escolhe um único Java para todas as instâncias. O Portal pode procurar os que já estão neste PC, ou você pode usar **Navegar** para achar um. |
| **Obter outro Java** | Baixa um Java específico para a própria pasta do Portal, para um pack que pede uma versão ou um fornecedor que o Portal não escolheria. São oferecidos o Eclipse Temurin e o Azul Zulu. |
| **Argumentos do Java** | Opções extras para o comando que abre o jogo. Não coloque `-Xmx` nem `-Xms`: as configurações de memória acima já escrevem esses. |
| **Pular a verificação da versão do Java** | Deixa o jogo abrir num Java que a versão do Minecraft dele não suporta. Normalmente ele fecha inesperadamente. Alguns modpacks antigos precisam disso. |

Algumas dessas linhas só aparecem quando **Configurações avançadas** está ligado, no fim da lista de Configurações.

## Um Java diferente para uma instância

Na aba **Configurações** da instância, em **Java e memória**, aperte **Usar outro** ao lado de **Java**, ou use **Navegar** para achar um. A partir daí a instância sempre abre com o Java que você escolheu, e o Portal não o atualiza nem o substitui.

## Onde o Java fica guardado

As versões do Java que o Portal baixa são descompactadas na **Pasta do Java**. Ela é definida em **Configurações**, em **Pastas**, e começa como a pasta `java` dentro da pasta de dados do Portal.

## Ajuste fino

**Quadros mais estáveis** e **Coletor de lixo** mudam como o Java limpa a memória enquanto o jogo roda. O [Turbo de execução](/help/runtime-boost) explica os dois, junto com o botão que configura tudo para você.

## Quanto dar ao jogo

O Minecraft puro vai bem com 2 a 4 GB, e packs grandes pedem de 6 a 8 GB. [De quanta RAM o Minecraft precisa](/allocate-more-ram-to-minecraft)
