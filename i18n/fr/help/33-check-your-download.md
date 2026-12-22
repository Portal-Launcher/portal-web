source: 003ba861
title: Vérifier votre téléchargement
seo: Vérifier que votre Portal Launcher est authentique
section: Aide et sécurité
description: Prouvez que le fichier téléchargé a été compilé à partir du code source public de Portal, et qu’il n’a pas été modifié depuis.
keywords: est-ce sûr, portal est-il sûr, virus, malware, logiciel malveillant, antivirus, smartscreen, somme de contrôle, checksum, sha256, hash, empreinte, vérifier, attestation, provenance, signature, non signé, signature de code, faux téléchargement, sûr, confiance
---
Vous n’avez à croire personne sur parole quant au contenu de l’installateur de Portal. Chaque version est compilée publiquement par GitHub Actions à partir d’un commit que vous pouvez lire, et chacun de ses fichiers porte une trace signée de cela, appelée attestation de provenance de build.

Le petit installateur du bouton Télécharger, `{{config.installer.name}}`, n’a pas encore cette trace. Sa somme de contrôle figure sur la [page de téléchargement](/download), et il vérifie tout ce qu’il récupère avant de l’installer. Si vous voulez cette trace pour le fichier que vous lancez, prenez l’installateur complet.

## Avec GitHub CLI

Installez [GitHub CLI](https://cli.github.com), puis lancez ceci dans le dossier où se trouve le téléchargement :

```
gh attestation verify {{release.setup.name}} --repo {{config.repo}}
```

Il répond avec le commit et le workflow qui ont compilé le fichier, ou avec une erreur si le fichier n’est pas celui qui a été compilé.

## Avec une somme de contrôle

GitHub indique un SHA-256 pour chaque fichier sur la [page de la version]({{release.url}}), et ceux des deux installateurs figurent sur la [page de téléchargement](/download). Dans PowerShell, avec le nom du fichier que vous avez :

```
Get-FileHash {{config.installer.name}}
```

{{#release.dmg}}Sur Mac, dans Terminal : `shasum -a 256 {{release.dmg.name}}`. {{/release.dmg}}{{#release.appimage}}Sous Linux : `sha256sum {{release.appimage.name}}`. {{/release.appimage}}La réponse doit être la même suite de lettres et de chiffres. Les majuscules n’ont pas d’importance. Une somme de contrôle montre que le fichier est arrivé entier. L’attestation ci-dessus est la vérification la plus solide pour un fichier qui en a une, parce qu’elle montre aussi d’où vient le fichier.

## L’avertissement de Windows

{{^config.signed}}SmartScreen avertit au sujet de l’installateur de Portal parce qu’il n’a pas encore de signature de code. Cet avertissement porte sur le certificat manquant, pas sur le contenu. Les vérifications de cette page sont le moyen de connaître le contenu.{{/config.signed}}{{#config.signed}}Les fichiers Windows de Portal sont signés. Dans l’Explorateur de fichiers, faites un clic droit sur le fichier, choisissez **Propriétés**, puis **Signatures numériques**, pour voir la signature.{{/config.signed}}{{#config.signPath}}

Signature de code gratuite fournie par [SignPath.io](https://about.signpath.io), certificat de la [SignPath Foundation](https://signpath.org). Les fichiers signés, et la façon dont chaque version est approuvée, sont décrits dans la [politique de signature de code](/code-signing).{{/config.signPath}}

## Uniquement depuis ici

Téléchargez Portal depuis ce site ou depuis ses [versions sur GitHub](https://github.com/{{config.repo}}/releases). Une copie venue d’ailleurs ne peut pas être vérifiée de cette façon.
