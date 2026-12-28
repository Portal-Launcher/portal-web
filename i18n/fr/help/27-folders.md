source: 8b48eaee
title: Déplacer vos instances et vos données
seo: Déplacer les données de Portal Launcher sur un autre disque
section: À votre façon
description: Gardez vos instances sur un autre disque, trouvez où Portal range tout, et faites tourner Portal avec ses données à côté de lui.
keywords: déplacer les instances, autre disque, disque d, deuxième disque, disque externe, clé usb, dossier des instances, dossier de données, appdata, où sont mes fichiers, portable, version portable, portable.txt, changer l’emplacement, disque c plein, onedrive
---
Portal garde deux sortes de choses : le launcher lui-même, et vos données. Vos données, ce sont vos instances, avec leurs mondes et leurs mods, ainsi que vos paramètres et vos comptes.

| Quoi | Emplacement par défaut |
|---|---|
| Le launcher | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| Vos données | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Sur Mac : le launcher | `/Applications/Portal Launcher.app` |
| Sur Mac : vos données | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Sous Linux : le launcher | l’AppImage, là où vous la gardez |
| Sous Linux : vos données | `~/.local/share/PortalLauncher` |
{{/release.appimage}}| Vos instances | Le dossier `instances` dans vos données |

Sous Windows, collez un chemin dans la barre d’adresse de l’Explorateur de fichiers pour l’ouvrir.{{#release.dmg}} Sur Mac, appuyez sur **Maj Commande G** dans le Finder et collez-le.{{/release.dmg}} **Ouvrir le dossier** dans le menu d’une instance mène directement à cette instance.

## Garder les instances sur un autre disque

Les instances sont la partie la plus lourde, et Portal peut les lire depuis plusieurs endroits.

1. Ouvrez **Paramètres**, puis **Dossiers**.
2. À côté de **Dossiers des instances**, appuyez sur **Ajouter un dossier** et choisissez un dossier sur l’autre disque.
3. Sur le nouveau dossier, choisissez **Définir par défaut**. Les nouvelles instances y vont désormais.

Les instances déjà présentes dans un dossier que vous ajoutez apparaissent dans votre bibliothèque.

## Déplacer une instance que vous avez déjà

Portal n’a pas de bouton pour ça. Une instance, c’est un dossier qui contient une copie de Minecraft : vous déplacez donc le dossier.

1. Fermez Portal.
2. Dans l’Explorateur de fichiers, déplacez le dossier de l’instance de l’ancien dossier des instances vers le nouveau.
3. Lancez Portal. L’instance est dans votre bibliothèque comme avant.

Les deux dossiers doivent figurer dans la liste **Dossiers des instances**. Si vous préférez ne pas déplacer de dossiers à la main, [exportez l’instance](/help/export-and-import) en **Instance complète** et importez-la à nouveau après avoir défini le nouveau dossier par défaut.

> Les instances sur un autre disque que le reste gardent des copies complètes de leurs mods au lieu de les partager : elles prennent donc plus de place. C’est pareil pour un dossier dans OneDrive. Voir [Espace disque](/help/disk-space).

## Un disque qui n’est pas branché

Si Portal ne peut pas atteindre un dossier d’instances, il le signale dans **Paramètres**, sous **Dossiers**. Branchez le disque et ses instances reviennent.

## Retirer un dossier de la liste

Chaque dossier de la liste peut être retiré de Portal. Ses instances quittent votre bibliothèque, et les fichiers restent sur le disque.

## Les autres dossiers

La même page règle où vont quelques autres choses :

| Dossier | Ce qu’il contient |
|---|---|
| **Dossier des mods** | Un endroit partagé pour les fichiers de mods. Portal y regarde quand un mod [doit être récupéré à la main](/help/download-by-hand). |
| **Dossier des icônes** | Les icônes d’instance que vous ajoutez vous-même. |
| **Dossier Java** | Les versions de Java que Portal télécharge. |
| **Dossier des skins** | Les skins de votre garde-robe. |

Un chemin qui ne commence pas par une lettre de lecteur (ou par `/` sur Mac ou Linux) se trouve dans le dossier de données de Portal.

## Tout déplacer, ou mettre Portal sur un disque externe

Portal décide où se trouvent ses données à chaque démarrage. Il utilise le premier de ces cas qui s’applique :

1. Un dossier indiqué en ligne de commande : `portallauncher.exe --dir D:\PortalData`
2. Un dossier indiqué dans la variable d’environnement `PORTALLAUNCHER_DATA_DIR`.
3. Un dossier appelé `UserData` à côté de `portallauncher.exe`.
4. Le dossier du launcher lui-même, si un fichier appelé `portable.txt` se trouve à côté de `portallauncher.exe`.
5. `%APPDATA%\PortalLauncher`{{#release.dmg}}, `~/Library/Application Support/PortalLauncher` sur Mac{{/release.dmg}}{{#release.appimage}}, `~/.local/share/PortalLauncher` sous Linux{{/release.appimage}}.

{{#release.dmg}}Sur Mac, seuls les deux premiers s’appliquent. {{/release.dmg}}{{#release.appimage}}Sous Linux, l’AppImage accepte `--dir` et la variable d’environnement de la même façon : `PortalLauncher-Linux-x86_64.AppImage --dir ~/PortalData`.{{/release.appimage}}

Pour utiliser Portal depuis un disque externe ou une clé USB, [téléchargez le zip](/download), décompressez-le sur le disque, et créez un fichier vide appelé `portable.txt` à côté de `portallauncher.exe` avant le premier démarrage. Tout ce que Portal écrit reste alors dans ce dossier.

Pour déplacer des données que vous avez déjà, fermez Portal, copiez le contenu de `%APPDATA%\PortalLauncher` vers le nouvel emplacement, et lancez Portal de l’une des façons ci-dessus. Gardez l’ancien dossier jusqu’à ce que vous ayez vu vos instances dans le nouveau.

## Avant de supprimer quoi que ce soit

Vos mondes sont dans vos instances. [Mondes et sauvegardes](/help/worlds-and-backups) dit où, et [Mettre à jour ou désinstaller Portal](/help/update-or-remove) dit ce que la désinstallation laisse derrière elle.
