source: ed330f43
title: Atualizar ou remover o Portal
seo: Atualizar ou desinstalar o Portal Launcher
section: Ajuda e segurança
description: Atualize o Portal Launcher com um clique, escolha quando isso acontece e desinstale no Windows, Mac ou Linux sem perder seus mundos do Minecraft.
keywords: atualizar, atualização, nova versão, verificar atualizações, atualização automática, desinstalar, remover, excluir portal, reinstalar, manter mundos, arquivos que sobram, mac, appimage, linux, lixeira, lixo, update, uninstall
---
## Atualizar

O Portal verifica se há uma versão nova uma vez por dia, e avisa quando há. Nada é instalado sem perguntar a você. Atualizar substitui o launcher e não mexe nas suas instâncias, configurações e contas.

Para verificar manualmente, aperte **Ctrl K**, digite **verificar** e escolha **Verificar se há uma versão mais nova do Portal**. Isso abre as Configurações, onde você clica em **Verificar agora**.

Com que frequência o Portal procura, e se ele recebe versões estáveis ou antecipadas, você escolhe em **Configurações**, em **Geral**. Veja [Receber as versões novas antes](/help/beta-channel).

{{#release.dmg}}**No Mac,** o Portal avisa quando sai uma versão nova, e **Verificar atualizações**, em **Configurações**, em **Geral**, baixa a imagem de disco dela. Abra e arraste o Portal Launcher para **Aplicativos** de novo, e escolha **Substituir**. Suas instâncias ficam onde estão.

{{/release.dmg}}{{#release.appimage}}**No Linux,** o AppImage se atualiza sozinho: o Portal baixa só as partes da versão nova que mudaram, para dentro do mesmo arquivo.

{{/release.appimage}}> **Na 2.0.1 ou anterior,** o atualizador embutido não consegue instalar a 2.0.2 ou mais nova. [Baixe o instalador]({{release.setup.url}}) e execute uma vez. Veja [Instalar o Portal](/help/install).

## Remover

Abra as **Configurações** do Windows, depois **Aplicativos**, depois **Aplicativos instalados**. Encontre o Portal Launcher e escolha **Desinstalar**. Isso remove o programa, os atalhos dele e a entrada dele na lista de aplicativos instalados.

Desinstalar não mexe nos seus dados. Suas instâncias, mundos, configurações e contas ficam em `%APPDATA%\PortalLauncher` até você mesmo excluir essa pasta.
{{#release.dmg}}
**No Mac,** arraste o Portal Launcher de **Aplicativos** para o Lixo. Seus dados ficam em `~/Library/Application Support/PortalLauncher` até você excluir essa pasta.
{{/release.dmg}}{{#release.appimage}}
**No Linux,** exclua o AppImage e a entrada dele no menu, `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`. Seus dados ficam em `~/.local/share/PortalLauncher` até você excluir essa pasta.
{{/release.appimage}}
## Manter seus mundos

Suas instâncias, com os mundos delas, ficam em `%APPDATA%\PortalLauncher`. Antes de excluir essa pasta, copie tudo o que quiser guardar. Os mundos de uma instância ficam na pasta `saves` dela. Se você também guarda instâncias em outras pastas, **Configurações**, em **Pastas**, mostra a lista delas: veja [Mover suas instâncias e dados](/help/folders).

Se você usou o zip em vez do instalador, não há nada para desinstalar: exclua a pasta que você descompactou. Seus dados ficam em `%APPDATA%\PortalLauncher` nesse caso também.
