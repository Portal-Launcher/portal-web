source: 89aee778
title: Instalar o Portal
seo: Como instalar o Portal Launcher no Windows, Mac e Linux
section: Comece por aqui
description: Instale o Portal Launcher no Windows, no macOS ou no Linux: baixe, passe pelo aviso da primeira vez, faça login no Minecraft e abra seu primeiro pack.
keywords: baixar, download, instalação, instalador, smartscreen, o windows protegeu o computador, executar assim mesmo, administrador, permissão de administrador, zip, primeira vez, onde ficam os arquivos, appdata, estatísticas de jogo, opções, 2.0.1, mac, macos, dmg, abrir mesmo assim, gatekeeper, não foi aberto, a apple não pôde verificar, linux, appimage, chmod, steam deck, fuse
---
O Portal roda no Windows 10 e no Windows 11{{#release.dmg}}, no macOS 13 ou mais novo{{/release.dmg}}{{#release.appimage}} e no Linux{{/release.appimage}}, e é gratuito. No Windows, o instalador roda com o seu próprio usuário, sem permissão de administrador, e coloca o Portal na sua própria pasta de usuário.{{#release.dmg}} No Mac, veja [No Mac](#on-a-mac).{{/release.dmg}}{{#release.appimage}} No Linux, veja [No Linux](#on-linux).{{/release.appimage}}

## Baixar e executar

1. [Baixe o instalador]({{release.web}}). Ele é pequeno e baixa o Portal mais novo enquanto instala. Para ter tudo num só arquivo, pegue o [instalador completo]({{release.setup.url}}) ({{release.setupSize}}).
2. Abra o arquivo.{{^config.signed}} O Windows pode mostrar uma caixa azul que diz **O Windows protegeu o computador**. Clique em **Mais informações**, depois **Executar assim mesmo**.{{/config.signed}}
3. Clique em **Instalar o Portal**, ou antes em **Opções**. Em Opções você escolhe outra pasta ou versão{{^release.asksStatistics}} e adiciona um atalho na área de trabalho{{/release.asksStatistics}}{{#release.asksStatistics}}, adiciona um atalho na área de trabalho e desliga **Estatísticas de jogo**, que uma conta do Portal guarda para o seu perfil{{/release.asksStatistics}}. De qualquer forma, o instalador faz do Portal o app que abre os links `modrinth://` e `curseforge://`.
4. Quando terminar, o Portal vai estar no seu menu Iniciar.

{{^config.signed}}> **Por que o aviso?** O instalador do Portal ainda não tem assinatura de código, e o Windows avisa sobre todo arquivo sem assinatura. Se você prefere conferir em vez de confiar, veja [Confira seu download](/help/check-your-download).{{#config.signPath}} Como a assinatura vai funcionar está na [Política de assinatura de código](/code-signing).{{/config.signPath}}

{{/config.signed}}> **O instalador completo faz as mesmas perguntas, na página Components.** **Visual Studio Runtime** e **Start Menu Shortcut** (atalho no menu Iniciar) já vêm marcados{{#release.asksStatistics}}, e **Play statistics** (estatísticas de jogo) também{{/release.asksStatistics}}. **Shell Association**, que vem desmarcado, coloca o Portal em **Abrir com** para os arquivos de pack. A parte **Visual Studio Runtime** baixa da Microsoft o runtime do Visual C++ e roda o instalador da própria Microsoft, que pode pedir permissão de administrador. Nada mais no instalador completo pede isso.

{{#release.dmg}}## No Mac

O Portal roda no macOS 13 Ventura ou mais novo, em Macs com Apple silicon e em Macs com Intel. O app é o mesmo para os dois.

1. [Baixe a imagem de disco]({{release.dmg.url}}) ({{release.dmgSize}}) e abra.
2. Arraste o **Portal Launcher** para **Aplicativos**.
3. Abra o Portal em **Aplicativos**. Na primeira vez, o macOS diz que não consegue verificar se o Portal está livre de malware, porque o Portal ainda não é notarizado pela Apple. Clique em **Concluído**.
4. Abra os **Ajustes do Sistema**, depois **Privacidade e Segurança**. Perto do fim, ao lado da linha sobre o Portal Launcher, clique em **Abrir Mesmo Assim** e confirme com a sua senha ou o Touch ID. Daí em diante, o Portal abre como qualquer outro app.

No macOS 13 e 14 existe um jeito mais curto: clique no Portal Launcher em **Aplicativos** com a tecla Control apertada, escolha **Abrir** e depois **Abrir** de novo.

> **Por que o aviso?** A Apple só deixa um app abrir sem esse aviso depois que uma conta paga de desenvolvedor assina o app e o envia para ela verificar. O app do Portal para Mac ainda não passou por isso. Se você prefere conferir em vez de confiar, veja [Confira seu download](/help/check-your-download).

{{/release.dmg}}{{#release.appimage}}## No Linux

O Portal para Linux é um único AppImage para PCs x86 de 64 bits, incluindo o Steam Deck. Ele leva junto o que precisa, então roda na maioria das distribuições sem instalar nada.

1. [Baixe o AppImage]({{release.appimage.url}}) ({{release.appimageSize}}).
2. Permita que ele rode como programa: no seu gerenciador de arquivos, abra as **Propriedades** do arquivo e ligue **Permitir execução do arquivo como programa** (o texto muda de um ambiente gráfico para outro), ou rode `chmod +x {{release.appimage.name}}` num terminal.
3. Abra. Na primeira vez, o Portal se adiciona ao seu menu de aplicativos, com o ícone dele, e vira o app que abre os links `modrinth://` e `curseforge://`, a não ser que outro app já faça isso. Guarde o arquivo onde quiser: a entrada no menu acompanha o arquivo se você o mover, e o Portal atualiza esse mesmo arquivo quando sai uma versão nova.

Se você usa o AppImageLauncher ou o Gear Lever, eles criam a entrada no menu, e o Portal não mexe na deles. Para tirar o Portal do menu, exclua `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`: ela não volta.

Se ele não abrir, abra-o por um terminal para ver o motivo. Em algumas distribuições mais antigas, um AppImage precisa do FUSE: instale o pacote que a sua distribuição chama de `fuse` ou `libfuse2`, ou rode-o com `--appimage-extract-and-run`.

{{/release.appimage}}## A primeira vez

![A primeira tela da configuração, com um seletor de idioma num canto, Pular configuração no outro e um botão Atravesse o portal no meio.](setup)

Na primeira vez que abre, o Portal pergunta algumas coisas:

- **Sua conta do Minecraft.** Você faz login na própria página da Microsoft, no seu navegador, com um código curto que o Portal mostra. O Portal nunca vê a sua senha. Dá para deixar isso para depois, mas o jogo não inicia até você fazer login com uma conta que tem o Minecraft: Java Edition. Veja [Contas do Minecraft](/help/minecraft-accounts).
- **As instâncias que você já tem.** Se outro launcher estiver instalado, o Portal oferece copiar as instâncias dele. Veja [Mudar de outro launcher](/help/move-in).
- **A aparência.** Escuro, claro ou o que o Windows usar, e uma cor de destaque. Dá para mudar as duas coisas depois em Configurações.
- **Desempenho.** O Portal ajusta a memória e o Java de acordo com o que o seu PC tem. Mude o que parecer errado.
- **Sua primeira instância.** Escolha o Minecraft puro ou um modpack popular, ou pule.

## Onde as coisas ficam

| O quê | Onde |
|---|---|
| O launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Suas instâncias, mundos, configurações e contas | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| No Mac: suas instâncias, mundos, configurações e contas | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| No Linux: suas instâncias, mundos, configurações e contas | `~/.local/share/PortalLauncher` |
{{/release.appimage}}
No Windows, cole qualquer um dos dois na barra de endereço do Explorador de Arquivos para abrir. Para guardar as instâncias em outro disco, veja [Mover suas instâncias e dados](/help/folders).

## Sem o instalador

Se preferir, [baixe o zip]({{release.zip.url}}), descompacte onde quiser e rode o `portallauncher.exe`. Nada é adicionado ao menu Iniciar. Suas instâncias e configurações continuam indo para `%APPDATA%\PortalLauncher`, como acontece com o instalador.

## Vindo da 2.0.1 ou anterior

O atualizador dessas versões não consegue instalar a 2.0.2 ou mais nova, porque os arquivos do launcher mudaram de nome. Baixe o instalador acima e rode-o uma vez. Ele substitui a instalação antiga e, na primeira vez que abre, o Portal oferece trazer suas instâncias e contas da pasta antiga. A pasta antiga fica como estava.
