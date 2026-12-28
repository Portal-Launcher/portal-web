source: 8b48eaee
title: Mover suas instâncias e dados
seo: Mover os dados do Portal Launcher para outro disco
section: Do seu jeito
description: Guarde instâncias em outro disco, descubra onde o Portal guarda tudo e use o Portal com os dados na mesma pasta que ele.
keywords: mover instâncias, outro disco, outro hd, disco d, segundo disco, hd externo, pendrive, usb, pasta de instâncias, pasta de dados, appdata, onde ficam meus arquivos, portátil, portable, portable.txt, mudar local, disco c cheio, onedrive
---
O Portal guarda dois tipos de coisa: o launcher em si e os seus dados. Os seus dados são as suas instâncias, com os mundos e mods delas, e as suas configurações e contas.

| O quê | Onde fica por padrão |
|---|---|
| O launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Seus dados | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| No Mac: o launcher | `/Applications/Portal Launcher.app` |
| No Mac: seus dados | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| No Linux: o launcher | o AppImage, onde quer que você o guarde |
| No Linux: seus dados | `~/.local/share/PortalLauncher` |
{{/release.appimage}}| Suas instâncias | A pasta `instances`, dentro dos seus dados |

No Windows, cole um caminho na barra de endereço do Explorador de Arquivos para abri-lo.{{#release.dmg}} No Mac, aperte **Shift Command G** no Finder e cole o caminho.{{/release.dmg}} **Abrir pasta**, no menu de uma instância, vai direto para essa instância.

## Guardar instâncias em outro disco

As instâncias são o que mais ocupa espaço, e o Portal consegue lê-las de mais de um lugar.

1. Abra **Configurações**, depois **Pastas**.
2. Ao lado de **Pastas de instâncias**, clique em **Adicionar pasta** e escolha uma pasta no outro disco.
3. Na pasta nova, escolha **Tornar padrão**. A partir daí, as instâncias novas vão para lá.

As instâncias que já estão numa pasta que você adiciona aparecem na sua biblioteca.

## Mover uma instância que você já tem

O Portal não tem um botão para isso. Uma instância é uma pasta com uma cópia do Minecraft dentro, então você move a pasta:

1. Feche o Portal.
2. No Explorador de Arquivos, mova a pasta da instância da pasta de instâncias antiga para a nova.
3. Abra o Portal. A instância está na sua biblioteca, como antes.

As duas pastas precisam estar na lista **Pastas de instâncias**. Se você preferir não mover pastas à mão, [exporte a instância](/help/export-and-import) como **Zip do Portal** e importe de novo depois de tornar a pasta nova o padrão.

> As instâncias que ficam num disco diferente do resto guardam cópias completas dos seus mods em vez de compartilhá-los, então ocupam mais espaço. O mesmo vale para uma pasta dentro do OneDrive. Veja [Espaço em disco](/help/disk-space).

## Um disco que não está conectado

Se o Portal não conseguir acessar uma pasta de instâncias, ele avisa em **Configurações**, em **Pastas**. Conecte o disco e as instâncias dele voltam.

## Tirar uma pasta da lista

Cada pasta da lista pode ser removida do Portal. As instâncias dela saem da sua biblioteca, e os arquivos continuam no disco.

## As outras pastas

A mesma página define onde ficam mais algumas coisas:

| Pasta | O que tem nela |
|---|---|
| **Pasta de mods** | Um lugar compartilhado para arquivos de mods. O Portal procura aqui quando um mod [precisa ser baixado manualmente](/help/download-by-hand). |
| **Pasta de ícones** | Ícones de instâncias que você mesmo adiciona. |
| **Pasta do Java** | As versões do Java que o Portal baixa. |
| **Pasta de skins** | As skins do seu guarda-roupa. |

Um caminho que não começa com uma letra de unidade (ou com `/` no Mac ou no Linux) fica dentro da pasta de dados do Portal.

## Mover tudo ou levar o Portal num pendrive

O Portal decide onde ficam os dados dele toda vez que abre. Ele usa a primeira destas opções que se aplica:

1. Uma pasta informada na linha de comando: `portallauncher.exe --dir D:\PortalData`
2. Uma pasta indicada na variável de ambiente `PORTALLAUNCHER_DATA_DIR`.
3. Uma pasta chamada `UserData` ao lado de `portallauncher.exe`.
4. A própria pasta do launcher, se houver um arquivo chamado `portable.txt` ao lado de `portallauncher.exe`.
5. `%APPDATA%\PortalLauncher`{{#release.dmg}}, `~/Library/Application Support/PortalLauncher` no Mac{{/release.dmg}}{{#release.appimage}}, `~/.local/share/PortalLauncher` no Linux{{/release.appimage}}.

{{#release.dmg}}No Mac, só as duas primeiras valem. {{/release.dmg}}{{#release.appimage}}No Linux, o AppImage aceita `--dir` e a variável de ambiente do mesmo jeito: `PortalLauncher-Linux-x86_64.AppImage --dir ~/PortalData`.{{/release.appimage}}

Para usar o Portal a partir de um pendrive ou disco externo, [baixe o zip](/download), descompacte nele e crie um arquivo vazio chamado `portable.txt` ao lado de `portallauncher.exe` antes da primeira abertura. A partir daí, tudo o que o Portal gravar fica nessa pasta.

Para mover dados que você já tem, feche o Portal, copie o conteúdo de `%APPDATA%\PortalLauncher` para o lugar novo e abra o Portal de um dos jeitos acima. Guarde a pasta antiga até ver suas instâncias na nova.

## Antes de excluir qualquer coisa

Seus mundos ficam dentro das suas instâncias. [Mundos e backups](/help/worlds-and-backups) diz onde, e [Atualizar ou remover o Portal](/help/update-or-remove) diz o que continua no PC depois de desinstalar.
