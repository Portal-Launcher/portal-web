source: 003ba861
title: Confira seu download
seo: Confira se o seu download do Portal Launcher é legítimo
section: Ajuda e segurança
description: Comprove que o arquivo que você baixou foi gerado a partir do código-fonte público do Portal e não foi alterado depois.
keywords: é seguro, portal launcher é seguro, vírus, malware, antivírus, smartscreen, checksum, soma de verificação, sha256, hash, verificar, verificar download, attestation, atestado, provenance, procedência, assinatura, sem assinatura, assinatura de código, code signing, download falso, seguro, confiável
---
Você não precisa acreditar na palavra de ninguém sobre o que tem no instalador do Portal. Cada versão é gerada em público pelo GitHub Actions a partir de um commit que você pode ler, e cada arquivo dela leva um registro assinado disso, chamado atestado de procedência do build (build provenance attestation).

O instalador pequeno do botão de download, `{{config.installer.name}}`, ainda não tem esse registro. O checksum dele está na [página de download](/download), e ele confere tudo o que baixa antes de instalar. Se você quer o registro para o arquivo que vai rodar, pegue o instalador completo.

## Com o GitHub CLI

Instale o [GitHub CLI](https://cli.github.com) e rode isto na pasta em que está o download:

```
gh attestation verify {{release.setup.name}} --repo {{config.repo}}
```

Ele responde com o commit e o workflow que geraram o arquivo, ou com um erro se o arquivo não for o que foi gerado.

## Com um checksum

O GitHub lista um SHA-256 para cada arquivo na [página da versão]({{release.url}}), e os dos dois instaladores estão na [página de download](/download). No PowerShell, com o nome do arquivo que você tem:

```
Get-FileHash {{config.installer.name}}
```

{{#release.dmg}}No Mac, no Terminal: `shasum -a 256 {{release.dmg.name}}`. {{/release.dmg}}{{#release.appimage}}No Linux: `sha256sum {{release.appimage.name}}`. {{/release.appimage}}A resposta deve ter as mesmas letras e números. Maiúsculas e minúsculas não importam. Um checksum mostra que o arquivo chegou inteiro. O atestado lá de cima é a verificação mais forte para um arquivo que o tem, porque também mostra de onde o arquivo veio.

## O aviso do Windows

{{^config.signed}}O SmartScreen avisa sobre o instalador do Portal porque ele ainda não tem assinatura de código. Esse aviso é sobre o certificado que falta, não sobre o conteúdo. As verificações desta página são o jeito de conhecer o conteúdo.{{/config.signed}}{{#config.signed}}Os arquivos do Portal para Windows são assinados. No Explorador de Arquivos, clique com o botão direito no arquivo, escolha **Propriedades** e depois **Assinaturas Digitais** para ver a assinatura.{{/config.signed}}{{#config.signPath}}

Assinatura de código gratuita fornecida pela [SignPath.io](https://about.signpath.io), certificado da [SignPath Foundation](https://signpath.org). Quais arquivos são assinados, e como cada versão é aprovada, está na [Política de assinatura de código](/code-signing).{{/config.signPath}}

## Só daqui

Baixe o Portal deste site ou das [versões no GitHub](https://github.com/{{config.repo}}/releases). Uma cópia de qualquer outro lugar não pode ser conferida desse jeito.
