source: ed330f43
title: Mettre à jour ou désinstaller Portal
seo: Mettre à jour ou désinstaller Portal Launcher
section: Aide et sécurité
description: Mettez Portal Launcher à jour d’une pression, choisissez quand, et désinstallez-le sous Windows, Mac ou Linux sans perdre vos mondes Minecraft.
keywords: mise à jour, mettre à jour, nouvelle version, rechercher des mises à jour, mise à jour automatique, désinstaller, supprimer, supprimer portal, réinstaller, garder mes mondes, fichiers restants, mac, appimage, linux, corbeille
---
## Mettre à jour

Portal vérifie une fois par jour s’il existe une nouvelle version, et vous prévient quand il y en a une. Rien n’est installé sans vous demander. La mise à jour remplace le launcher et ne touche pas à vos instances, vos paramètres ni vos comptes.

Pour vérifier à la main, appuyez sur **Ctrl K**, tapez **nouvelle version**, et choisissez **Rechercher une nouvelle version de Portal**. Cela ouvre les Paramètres, où vous appuyez sur **Vérifier maintenant**.

La fréquence à laquelle Portal vérifie, et s’il reçoit les versions finales ou les versions en avance, se règlent dans **Paramètres**, sous **Général**. Voir [Recevoir les nouvelles versions en avance](/help/beta-channel).

{{#release.dmg}}**Sur Mac,** Portal vous prévient quand une nouvelle version sort, et **Rechercher des mises à jour** dans **Paramètres**, sous **Général**, télécharge son image disque. Ouvrez-la, faites de nouveau glisser Portal Launcher dans **Applications**, et choisissez **Remplacer**. Vos instances restent où elles sont.

{{/release.dmg}}{{#release.appimage}}**Sous Linux,** l’AppImage se met à jour elle-même : Portal ne récupère que les parties de la nouvelle version qui ont changé, dans le même fichier.

{{/release.appimage}}> **Depuis la version 2.0.1 ou plus ancienne,** l’outil de mise à jour intégré ne peut pas installer la 2.0.2 ou plus récente. [Téléchargez l’installateur]({{release.setup.url}}) et lancez-le une fois. Voir [Installer Portal](/help/install).

## Désinstaller

Ouvrez les **Paramètres** de Windows, puis **Applications**, puis **Applications installées**. Trouvez Portal Launcher et choisissez **Désinstaller**. Cela supprime le programme, ses raccourcis et son entrée dans la liste des applications installées.

La désinstallation laisse vos données en place. Vos instances, vos mondes, vos paramètres et vos comptes restent dans `%APPDATA%\PortalLauncher` jusqu’à ce que vous supprimiez vous-même ce dossier.
{{#release.dmg}}
**Sur Mac,** faites glisser Portal Launcher depuis **Applications** vers la Corbeille. Vos données restent dans `~/Library/Application Support/PortalLauncher` jusqu’à ce que vous supprimiez ce dossier.
{{/release.dmg}}{{#release.appimage}}
**Sous Linux,** supprimez l’AppImage, ainsi que son entrée de menu, `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`. Vos données restent dans `~/.local/share/PortalLauncher` jusqu’à ce que vous supprimiez ce dossier.
{{/release.appimage}}
## Garder vos mondes

Vos instances, avec leurs mondes, se trouvent dans `%APPDATA%\PortalLauncher`. Avant de supprimer ce dossier, copiez tout ce que vous voulez garder. Les mondes d’une instance sont dans son dossier `saves`. Si vous gardez aussi des instances dans d’autres dossiers, **Paramètres**, sous **Dossiers**, les liste : voir [Déplacer vos instances et vos données](/help/folders).

Si vous avez utilisé le zip au lieu de l’installateur, il n’y a rien à désinstaller : supprimez le dossier que vous avez décompressé. Vos données sont aussi dans `%APPDATA%\PortalLauncher` dans ce cas.
