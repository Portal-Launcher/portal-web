source: f8f5b750
title: Shaders e pacotes de recursos
seo: Adicionar shaders e pacotes de recursos no Portal Launcher
section: Mods e packs
description: Adicione pacotes de shaders e pacotes de recursos a uma instância, e veja do que um pacote de shaders precisa para aparecer no jogo.
keywords: shaders, pacotes de shaders, iris, optifine, texturas, pacotes de textura, texture packs, pacotes de recursos, resourcepacks, shaderpacks, pacotes de dados, data packs, zip
---
Pacotes de recursos e pacotes de shaders são adicionados do mesmo jeito que os mods, na aba **Conteúdo** da instância. A aba tem quatro listas: **Mods**, **Pacotes de recursos**, **Shaders** e **Pacotes de dados**.

![A aba Conteúdo de uma instância, com Mods, Pacotes de recursos, Shaders e Pacotes de dados no alto e um botão Adicionar conteúdo à direita.](content)

## Adicionar um

1. Abra a instância e vá em **Conteúdo**.
2. Escolha **Pacotes de recursos** ou **Shaders**.
3. Aperte **Adicionar conteúdo** para procurar no Modrinth e no CurseForge para esta instância, ou arraste para a lista um `.zip` que você já tem.

O **Descobrir** também tem as abas **Pacotes de recursos** e **Shaders**, se você preferir procurar primeiro e escolher a instância depois.

## Shaders precisam de um mod de shaders

O Minecraft não consegue desenhar pacotes de shaders sozinho. Um pacote de shaders precisa do Iris ou do OptiFine instalado como mod na mesma instância.

- O **Iris** está no Modrinth e no CurseForge. Adicione pela lista **Mods**, como qualquer outro mod.
- O **OptiFine** não é publicado no Modrinth nem no CurseForge, então o Portal não consegue baixá-lo para você. Se você usa, adicione o `.jar` dele à mão: veja [Adicionar mods](/help/add-mods#a-file-you-already-have).

Uma instância sem carregador de mods precisa ganhar um antes. A aba Conteúdo dela oferece **Instalar um carregador de mods**.

Depois disso, abra o jogo e escolha o pacote de shaders nas configurações do próprio mod de shaders.

## Pacotes de recursos

Um pacote de recursos precisa estar selecionado no jogo para mudar alguma coisa. Você pode fazer isso pelo Portal: abra o menu do pacote na linha dele e escolha **Selecionar no jogo**. **Tirar da seleção do jogo** desfaz. A escolha é gravada nos ajustes do próprio jogo, então ela aparece depois que a instância tiver sido jogada pelo menos uma vez.

Cada linha também tem um botão de ligar e desligar, igual aos mods. Um pacote desligado continua na instância, mas o jogo não o vê.

## Onde ficam os arquivos

Os pacotes de recursos ficam na pasta `resourcepacks` da instância, e os pacotes de shaders na pasta `shaderpacks`. **Mostrar arquivo na pasta**, no menu de uma linha, abre a pasta certa.

O Portal guarda uma única cópia de cada pacote no disco, não importa quantas instâncias o usem. Veja [Espaço em disco](/help/disk-space).

## Os mesmos pacotes em todo lugar

A [sincronização](/help/sync-options) pode copiar a ordem dos pacotes de recursos e suas configurações de shaders entre instâncias. Um [pack compartilhado](/help/share-a-pack) leva os pacotes de recursos dele para todo mundo que participa.
