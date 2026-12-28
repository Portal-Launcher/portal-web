source: 89aee778
title: Installer Portal
seo: Installer Portal Launcher sur Windows, Mac et Linux
section: Pour commencer
description: Installez Portal Launcher sur Windows, macOS ou Linux : téléchargement, avertissement du premier lancement, connexion à Minecraft et premier pack.
keywords: télécharger, installation, installateur, smartscreen, windows a protégé votre ordinateur, exécuter quand même, administrateur, droits administrateur, zip, premier démarrage, où sont les fichiers, appdata, statistiques de jeu, options, 2.0.1, mac, macos, dmg, ouvrir quand même, gatekeeper, impossible d’ouvrir, apple n’a pas pu vérifier, linux, appimage, chmod, steam deck, fuse
---
Portal fonctionne sous Windows 10 et Windows 11{{#release.dmg}}, sous macOS 13 ou plus récent{{/release.dmg}}{{#release.appimage}}, sous Linux{{/release.appimage}}, et il est gratuit. Sous Windows, son installateur s’exécute avec votre compte, sans droits d’administrateur, et place Portal dans votre dossier utilisateur.{{#release.dmg}} Sur Mac, voir [Sur Mac](#on-a-mac).{{/release.dmg}}{{#release.appimage}} Sous Linux, voir [Sous Linux](#on-linux).{{/release.appimage}}

## Télécharger et lancer

1. [Téléchargez l’installateur]({{release.web}}). Il est léger et télécharge la dernière version de Portal pendant l’installation. Pour tout avoir dans un seul fichier, prenez plutôt l’[installateur complet]({{release.setup.url}}) ({{release.setupSize}}).
2. Ouvrez le fichier.{{^config.signed}} Windows peut afficher une fenêtre bleue avec le message **Windows a protégé votre ordinateur**. Cliquez sur **Informations complémentaires**, puis sur **Exécuter quand même**.{{/config.signed}}
3. Cliquez sur **Installer Portal**, ou d’abord sur **Options**. Les options vous permettent de choisir un autre dossier ou une autre version{{^release.asksStatistics}} et d’ajouter un raccourci sur le Bureau{{/release.asksStatistics}}{{#release.asksStatistics}}, d’ajouter un raccourci sur le Bureau, et de désactiver les **Statistiques de jeu**, qu’un compte Portal garde pour votre profil{{/release.asksStatistics}}. Dans les deux cas, l’installateur fait de Portal l’app qui ouvre les liens `modrinth://` et `curseforge://`.
4. Une fois l’installation terminée, Portal est dans votre menu Démarrer.

{{^config.signed}}> **Pourquoi cet avertissement ?** L’installateur de Portal n’a pas encore de signature de code, et Windows avertit pour chaque fichier non signé. Si vous préférez vérifier plutôt que faire confiance, voir [Vérifier votre téléchargement](/help/check-your-download).{{#config.signPath}} La façon dont la signature fonctionnera est décrite dans la [politique de signature de code](/code-signing).{{/config.signPath}}

{{/config.signed}}> **L’installateur complet pose les mêmes questions, sur sa page Components.** **Visual Studio Runtime** et **Start Menu Shortcut** sont déjà sélectionnés{{#release.asksStatistics}}, tout comme **Play statistics**{{/release.asksStatistics}}. **Shell Association**, qui est décoché, ajoute Portal à **Ouvrir avec** pour les fichiers de pack. La partie **Visual Studio Runtime** télécharge le runtime Visual C++ de Microsoft depuis Microsoft et lance l’installateur de Microsoft lui-même, qui peut demander l’autorisation d’un administrateur. Rien d’autre dans l’installateur complet n’en a besoin.

{{#release.dmg}}## Sur Mac

Portal fonctionne sous macOS 13 Ventura ou plus récent, sur les Mac Apple silicon et sur les Mac Intel. C’est une seule app pour les deux.

1. [Téléchargez l’image disque]({{release.dmg.url}}) ({{release.dmgSize}}) et ouvrez-la.
2. Faites glisser **Portal Launcher** dans **Applications**.
3. Ouvrez Portal depuis **Applications**. La première fois, macOS dit qu’il ne peut pas vérifier que Portal est exempt de logiciels malveillants, parce que Portal n’est pas encore notarisé par Apple. Cliquez sur **Terminé**.
4. Ouvrez **Réglages Système**, puis **Confidentialité et sécurité**. Vers le bas, à côté de la ligne sur Portal Launcher, cliquez sur **Ouvrir quand même**, et confirmez avec votre mot de passe ou Touch ID. Ensuite, Portal s’ouvre comme n’importe quelle autre app.

Sous macOS 13 et 14, il y a plus court : faites un Contrôle-clic sur Portal Launcher dans **Applications**, choisissez **Ouvrir**, puis de nouveau **Ouvrir**.

> **Pourquoi cet avertissement ?** Pour qu’une app s’ouvre sans cet avertissement, elle doit être signée avec un compte développeur Apple payant, puis envoyée à Apple pour vérification. Ce n’est pas encore le cas de l’app Mac de Portal. Si vous préférez vérifier plutôt que faire confiance, voir [Vérifier votre téléchargement](/help/check-your-download).

{{/release.dmg}}{{#release.appimage}}## Sous Linux

Portal pour Linux est une seule AppImage pour les PC x86 64 bits, Steam Deck compris. Elle contient tout ce dont elle a besoin, et fonctionne donc sur la plupart des distributions sans rien installer d’autre.

1. [Téléchargez l’AppImage]({{release.appimage.url}}) ({{release.appimageSize}}).
2. Autorisez-la à s’exécuter comme un programme : dans votre gestionnaire de fichiers, ouvrez les **Propriétés** du fichier et activez **Autoriser l’exécution du fichier comme un programme** (le libellé change d’un environnement de bureau à l’autre), ou lancez `chmod +x {{release.appimage.name}}` dans un terminal.
3. Ouvrez-la. La première fois, Portal s’ajoute à votre menu d’applications, avec son icône, et devient l’app qui ouvre les liens `modrinth://` et `curseforge://`, sauf si une autre app le fait déjà. Rangez le fichier où vous voulez : l’entrée du menu le suit si vous le déplacez, et Portal met à jour ce même fichier quand une nouvelle version sort.

Si vous utilisez AppImageLauncher ou Gear Lever, ce sont eux qui créent l’entrée du menu, et Portal ne touche pas à la leur. Pour retirer Portal du menu, supprimez `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop` : elle n’est pas recréée.

S’il ne démarre pas, lancez-le depuis un terminal pour voir pourquoi. Sur certaines distributions plus anciennes, une AppImage a besoin de FUSE : installez le paquet que votre distribution appelle `fuse` ou `libfuse2`, ou lancez-la avec `--appimage-extract-and-run`.

{{/release.appimage}}## Le premier démarrage

![Le premier écran de la configuration, avec un choix de langue dans un coin, Passer la configuration dans l’autre et un bouton Franchissez le portail au milieu.](setup)

La première fois qu’il s’ouvre, Portal vous pose quelques questions :

- **Votre compte Minecraft.** Vous vous connectez sur la page de Microsoft elle-même dans votre navigateur, avec un code court que Portal vous montre. Portal ne voit jamais votre mot de passe. Vous pouvez remettre ça à plus tard, mais le jeu ne démarre pas tant qu’un compte qui possède Minecraft: Java Edition n’est pas connecté. Voir [Comptes Minecraft](/help/minecraft-accounts).
- **Les instances que vous avez déjà.** Si un autre launcher est installé, Portal propose de copier ses instances. Voir [Passer d’un autre launcher à Portal](/help/move-in).
- **Son apparence.** Sombre, claire ou comme Windows, et une couleur d’accentuation. Vous pouvez changer les deux plus tard dans les Paramètres.
- **Les performances.** Portal règle la mémoire et Java en fonction de votre PC. Changez ce qui ne vous convient pas.
- **Votre première instance.** Choisissez Minecraft sans mods ou un modpack populaire, ou passez cette étape.

## Où vont les fichiers

| Quoi | Où |
|---|---|
| Le launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Vos instances, mondes, paramètres et comptes | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Sur Mac : vos instances, mondes, paramètres et comptes | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Sous Linux : vos instances, mondes, paramètres et comptes | `~/.local/share/PortalLauncher` |
{{/release.appimage}}
Sous Windows, collez l’un de ces chemins dans la barre d’adresse de l’Explorateur de fichiers pour l’ouvrir. Pour garder vos instances sur un autre disque, voir [Déplacer vos instances et vos données](/help/folders).

## Sans l’installateur

[Téléchargez plutôt le zip]({{release.zip.url}}), décompressez-le où vous voulez, et lancez `portallauncher.exe`. Rien n’est ajouté au menu Démarrer. Vos instances et vos paramètres vont quand même dans `%APPDATA%\PortalLauncher`, comme avec l’installateur.

## Si vous venez de la 2.0.1 ou d’une version antérieure

L’outil de mise à jour de ces versions ne peut pas installer la 2.0.2 ou une version plus récente, parce que les fichiers du launcher ont changé de nom. Téléchargez l’installateur ci-dessus et lancez-le une fois. Il remplace l’ancienne installation, et le premier démarrage propose de récupérer vos instances et vos comptes depuis l’ancien dossier. L’ancien dossier reste tel qu’il était.
