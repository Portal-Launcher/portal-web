source: df35a9cf
title: O Portal não instala ou não abre
seo: O Portal Launcher não instala ou não abre: soluções
section: Ajuda e segurança
description: O que fazer quando o Windows ou o antivírus bloqueia o instalador, quando nada acontece ao abrir o Portal ou quando a janela dele não aparece direito.
keywords: vírus, antivírus, defender, malware, trojan, falso positivo, smartscreen, bloqueado, editor desconhecido, não abre, não inicia, não executa, nada acontece, janela em branco, tela preta, vcruntime140.dll, msvcp140.dll, dll faltando, dll não encontrada, janela clássica, registro do launcher, tela branca, portal launcher não abre, fecha sozinho, fecha na hora
---
Esta página é sobre o próprio launcher. Se o Portal abre mas o jogo não, veja [Resolver uma falha](/help/fix-a-crash).

## O Windows bloqueia o instalador

Uma caixa azul diz **O Windows protegeu o computador**. Clique em **Mais informações**, depois **Executar assim mesmo**.

O Windows mostra isso para todo arquivo sem assinatura de código, e o instalador do Portal ainda não é assinado. O aviso é sobre o certificado que falta, não sobre o que tem no arquivo.

## O seu antivírus avisa sobre ele

Pelo mesmo motivo, um antivírus pode avisar sobre o instalador ou sobre os arquivos do Portal. Não acredite só na palavra desta página de que o aviso está errado. Confira o arquivo:

1. Verifique se você baixou deste site ou das [versões do Portal no GitHub](https://github.com/{{config.repo}}/releases).
2. Siga os passos de [Confira seu download](/help/check-your-download). Isso prova que o arquivo é o mesmo gerado em público a partir do código-fonte do Portal, e que ninguém o mudou depois.

Se estiver tudo certo, o arquivo é o que o projeto publicou, e você pode liberá-lo no seu antivírus. Se falhar, exclua o arquivo e baixe de novo daqui.

## O instalador pede permissão de administrador

O instalador do Portal em si não pede. Uma das partes dele, **Visual Studio Runtime**, baixa da Microsoft o runtime do Visual C++ e roda o instalador da própria Microsoft, e esse pode pedir. Se o download falhar, o instalador do Portal continua sem ele.

## O Windows diz que falta um arquivo

Se, ao abrir o Portal, aparecer uma mensagem sobre `VCRUNTIME140.dll` ou `MSVCP140.dll`, o runtime do Visual C++ não está no PC. Você pode:

- rodar de novo o instalador do Portal e deixar **Visual Studio Runtime** marcado, ou
- instalá-lo você mesmo pela Microsoft, com o [instalador da Microsoft](https://aka.ms/vs/17/release/vc_redist.x64.exe). É o mesmo arquivo que o instalador do Portal baixa.

{{#release.dmg}}## No Mac: aparece que o app não pode ser aberto

Na primeira vez, o macOS diz que não consegue verificar se o Portal Launcher tem malware, porque o Portal ainda não é notarizado pela Apple. Clique em **Concluído**, abra os **Ajustes do Sistema**, depois **Privacidade e Segurança**, e clique em **Abrir Mesmo Assim** ao lado do Portal Launcher. No macOS 13 e 14, clique no app em **Aplicativos** com a tecla Control apertada e escolha **Abrir**. Você só faz isso uma vez. Veja [Instalar o Portal](/help/install#on-a-mac).

{{/release.dmg}}{{#release.appimage}}## No Linux: o AppImage não faz nada

Verifique se ele tem permissão para rodar como programa (`chmod +x`) e depois abra-o por um terminal para ver o que ele diz. Em algumas distribuições mais antigas, um AppImage precisa do FUSE: instale o pacote chamado `fuse` ou `libfuse2`, ou abra-o com `--appimage-extract-and-run`. Veja [Instalar o Portal](/help/install#on-linux).

{{/release.appimage}}## A janela fica em branco ou aparece errada

O Portal tem duas janelas: a que ele tem desde a 2.0 e a clássica, de antes. Se a janela nova não funcionar no seu PC, o Portal abre a janela clássica automaticamente.

Para pedir a janela clássica você mesmo, aperte **Windows R**, cole isto e aperte Enter:

```
"%LOCALAPPDATA%\Programs\PortalLauncher\portallauncher.exe" --classic
```

{{#release.dmg}}No Mac, no Terminal: `"/Applications/Portal Launcher.app/Contents/MacOS/portallauncher" --classic`. {{/release.dmg}}{{#release.appimage}}No Linux: `./PortalLauncher-Linux-x86_64.AppImage --classic`. {{/release.appimage}}Se a janela clássica funciona e a nova não, [avise](/help/get-help). É um bug que precisa ser corrigido.

## O Portal diz que não conseguiu criar a pasta de dados

O Portal guarda suas instâncias e configurações em `%APPDATA%\PortalLauncher`, e não consegue continuar se não puder criar essa pasta. A mensagem diz qual pasta ele tentou. Verifique se a sua conta de usuário tem permissão para gravar lá.{{#release.dmg}} No Mac, essa pasta é `~/Library/Application Support/PortalLauncher`.{{/release.dmg}}{{#release.appimage}} No Linux, é `~/.local/share/PortalLauncher`.{{/release.appimage}}

## Você está na 2.0.1 ou anterior e a atualização falha

O atualizador dessas versões não consegue instalar a 2.0.2 ou mais nova. Baixe o instalador e rode-o uma vez. Veja [Instalar o Portal](/help/install).

## Encontrar o registro do próprio launcher

O Portal escreve um registro próprio cada vez que abre. Ele é separado do registro do jogo.

```
%APPDATA%\PortalLauncher\logs\PortalLauncher-0.log
```

{{#release.dmg}}No Mac, ele fica em `~/Library/Application Support/PortalLauncher/logs`. {{/release.dmg}}{{#release.appimage}}No Linux, ele fica em `~/.local/share/PortalLauncher/logs`. {{/release.appimage}}O arquivo que termina em `-0` é o da última vez que o Portal abriu, e os de `-1` a `-4` são os das vezes anteriores. Leia antes de mandar para alguém, porque ele pode ter o seu nome de usuário nos caminhos de arquivo. Depois, [peça ajuda](/help/get-help) e anexe o arquivo.

## Instalar de novo

Rodar o [instalador]({{release.setup.url}}) de novo substitui os arquivos do launcher. Suas instâncias e configurações ficam em outra pasta e não são alteradas.
