source: df35a9cf
title: Portal ne s’installe pas ou ne s’ouvre pas
seo: Portal Launcher ne s’installe pas ou ne s’ouvre pas
section: Aide et sécurité
description: Que faire quand Windows ou votre antivirus bloque l’installateur, quand rien ne se passe après avoir lancé Portal, ou quand sa fenêtre ne s’affiche pas correctement.
keywords: virus, antivirus, defender, logiciel malveillant, cheval de troie, trojan, faux positif, smartscreen, bloqué, éditeur inconnu, ne s’ouvre pas, ne démarre pas, ne se lance pas, rien ne se passe, fenêtre vide, écran noir, écran blanc, vcruntime140.dll, msvcp140.dll, dll manquante, fenêtre classique, journal du launcher, se ferme tout de suite, plante au démarrage, won't open, not launching
---
Cette page concerne le launcher lui-même. Si Portal s’ouvre mais pas le jeu, voir [Résoudre un plantage](/help/fix-a-crash).

## Windows bloque l’installateur

Une fenêtre bleue affiche **Windows a protégé votre ordinateur**. Cliquez sur **Informations complémentaires**, puis sur **Exécuter quand même**.

Windows affiche ce message pour chaque fichier qui n’a pas de signature de code, et l’installateur de Portal n’est pas encore signé. L’avertissement porte sur le certificat manquant, pas sur ce que contient le fichier.

## Votre antivirus vous avertit

Pour la même raison, un antivirus peut vous avertir au sujet de l’installateur ou des fichiers de Portal. Ne croyez pas cette page sur parole si elle vous dit que c’est une fausse alerte. Vérifiez plutôt le fichier :

1. Assurez-vous de l’avoir téléchargé sur ce site ou depuis les [versions GitHub](https://github.com/{{config.repo}}/releases) de Portal.
2. Suivez [Vérifier votre téléchargement](/help/check-your-download). Cela prouve que le fichier est bien celui compilé publiquement à partir du code source de Portal, et que personne ne l’a modifié ensuite.

Si la vérification réussit, le fichier est bien ce que le projet a publié, et vous pouvez l’autoriser dans votre antivirus. Si elle échoue, supprimez le fichier et téléchargez-le de nouveau ici.

## L’installateur demande les droits d’administrateur

L’installateur de Portal lui-même ne les demande pas. L’une de ses parties, **Visual Studio Runtime**, télécharge le runtime Visual C++ de Microsoft depuis Microsoft et lance l’installateur de Microsoft, et celui-là peut les demander. Si le téléchargement échoue, l’installateur de Portal continue sans.

## Windows dit qu’un fichier manque

Si le lancement de Portal affiche un message sur `VCRUNTIME140.dll` ou `MSVCP140.dll`, le runtime Visual C++ n’est pas sur le PC. Au choix :

- relancez l’installateur de Portal en laissant **Visual Studio Runtime** sélectionné, ou
- installez-le vous-même depuis Microsoft, avec l’[installateur de Microsoft](https://aka.ms/vs/17/release/vc_redist.x64.exe). C’est le même fichier que celui que va chercher l’installateur de Portal.

{{#release.dmg}}## Sur Mac : un message dit que Portal ne peut pas être ouvert

La première fois, macOS dit qu’il ne peut pas vérifier que Portal Launcher est exempt de logiciels malveillants, parce que Portal n’est pas encore notarisé par Apple. Cliquez sur **Terminé**, ouvrez **Réglages Système**, puis **Confidentialité et sécurité**, et cliquez sur **Ouvrir quand même** à côté de Portal Launcher. Sous macOS 13 et 14, faites un Contrôle-clic sur l’app dans **Applications** et choisissez **Ouvrir**. Vous n’aurez à le faire qu’une fois. Voir [Installer Portal](/help/install#on-a-mac).

{{/release.dmg}}{{#release.appimage}}## Sous Linux : l’AppImage ne fait rien

Vérifiez qu’elle a le droit de s’exécuter comme un programme (`chmod +x`), puis lancez-la depuis un terminal pour voir ce qu’elle dit. Sur certaines distributions plus anciennes, une AppImage a besoin de FUSE : installez le paquet appelé `fuse` ou `libfuse2`, ou lancez-la avec `--appimage-extract-and-run`. Voir [Installer Portal](/help/install#on-linux).

{{/release.appimage}}## La fenêtre est vide, ou s’affiche mal

Portal a deux fenêtres : celle qu’il a depuis la 2.0, et la classique d’avant. Si la nouvelle fenêtre ne peut pas s’afficher sur votre PC, Portal ouvre de lui-même la fenêtre classique.

Pour demander vous-même la fenêtre classique, appuyez sur **Windows R**, collez ceci, et appuyez sur Entrée :

```
"%LOCALAPPDATA%\Programs\PortalLauncher\portallauncher.exe" --classic
```

{{#release.dmg}}Sur Mac, dans le Terminal : `"/Applications/Portal Launcher.app/Contents/MacOS/portallauncher" --classic`. {{/release.dmg}}{{#release.appimage}}Sous Linux : `./PortalLauncher-Linux-x86_64.AppImage --classic`. {{/release.appimage}}Si la fenêtre classique fonctionne et pas la nouvelle, merci de [le signaler](/help/get-help). C’est un bug qui mérite d’être connu.

## Portal dit que le dossier de données n’a pas pu être créé

Portal garde vos instances et vos paramètres dans `%APPDATA%\PortalLauncher`, et ne peut pas continuer s’il ne peut pas créer ce dossier. Le message indique de quel dossier il s’agit. Vérifiez que votre compte utilisateur a le droit d’y écrire.{{#release.dmg}} Sur Mac, ce dossier est `~/Library/Application Support/PortalLauncher`.{{/release.dmg}}{{#release.appimage}} Sous Linux, c’est `~/.local/share/PortalLauncher`.{{/release.appimage}}

## Vous êtes en 2.0.1 ou antérieure et la mise à jour échoue

L’outil de mise à jour de ces versions ne peut pas installer la 2.0.2 ou une version plus récente. Téléchargez l’installateur et lancez-le une fois. Voir [Installer Portal](/help/install).

## Trouver le journal du launcher

Portal écrit son propre journal à chaque démarrage. Il est distinct du journal du jeu.

```
%APPDATA%\PortalLauncher\logs\PortalLauncher-0.log
```

{{#release.dmg}}Sur Mac, il est dans `~/Library/Application Support/PortalLauncher/logs`. {{/release.dmg}}{{#release.appimage}}Sous Linux, il est dans `~/.local/share/PortalLauncher/logs`. {{/release.appimage}}Le fichier qui finit par `-0` correspond au lancement le plus récent, et `-1` à `-4` aux précédents. Lisez-le avant de l’envoyer à qui que ce soit, car il peut contenir votre nom d’utilisateur dans des chemins de fichiers. Ensuite, [demandez de l’aide](/help/get-help) et joignez-le.

## Le réinstaller

Relancer l’[installateur]({{release.setup.url}}) remplace les fichiers du launcher. Vos instances et vos paramètres sont dans un autre dossier et ne sont pas touchés.
