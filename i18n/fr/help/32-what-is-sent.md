source: 32f98984
title: Ce que Portal envoie, et à qui
seo: Ce que Portal Launcher envoie, et à qui
section: Aide et sécurité
description: Tous les services avec lesquels le launcher communique, ce que chacun reçoit, ce que vos amis peuvent voir, et comment désactiver les parties facultatives.
keywords: confidentialité, vie privée, télémétrie, pistage, mesure d’audience, collecte de données, réseau, hôtes, pare-feu, serveurs contactés, logiciel espion, spyware, présence, ce que voient mes amis, jeton, mot de passe, cloudflare, open source, privacy
---
Portal n’a ni publicité ni outil de mesure d’audience tiers.{{^accounts}} Rien ne compte ce sur quoi vous cliquez ni ne le rapporte à ceux qui font Portal.{{/accounts}}{{#accounts}} Sans [compte Portal](/help/portal-account), rien ne compte ce que vous faites ni ne le rapporte à ceux qui font Portal. Avec un compte, vos statistiques de jeu y sont gardées jusqu’à ce que vous les désactiviez : [le service de comptes Portal](#the-portal-account-service) explique ce que cela veut dire.{{/accounts}}

Portal communique bien avec d’autres ordinateurs pour faire son travail, et une chose est partagée avec d’autres personnes sans que Portal vous le demande à part : dès que vous vous connectez à Modrinth, vos amis Modrinth peuvent voir que Portal est ouvert et le nom de l’instance à laquelle vous jouez. [Ce que vos amis peuvent voir](#what-your-friends-can-see) explique comment le désactiver.

Les tableaux ci-dessous listent tout ce que le launcher contacte.

## Chaque fois que Portal est ouvert

| Qui | Adresse | Pour quoi |
|---|---|---|
| Les serveurs de Prism Launcher | `meta.prismlauncher.org` | Les listes des versions de Minecraft, des chargeurs de mods et de Java. |
| GitHub | `api.github.com`, `github.com` | Vérifier s’il existe une nouvelle version de Portal, et la télécharger. |
| Modrinth | `api.modrinth.com`, `cdn.modrinth.com` | Rechercher et télécharger des mods et des packs, et demander lesquels de vos mods ont des mises à jour. |
| CurseForge | `api.curseforge.com`, `edge.forgecdn.net`, `mediafilez.forgecdn.net` | La même chose, pour CurseForge. |
{{#accounts}}| Portal | `api.portallauncher.com` | La page d’accueil de Découvrir pour la journée, quand vous ouvrez Découvrir. C’est une seule liste, la même pour tout le monde. Le launcher ne dit pas qui la demande. |
{{/accounts}}| Ceux qui hébergent les images d’un projet | N’importe quelle adresse | La page d’un projet dans Découvrir affiche la description écrite par son auteur. Les images qu’elle contient se chargent depuis l’endroit où l’auteur les a mises, et les vidéos depuis YouTube ou Vimeo. |

Demander les mises à jour revient à dire à Modrinth et à CurseForge quels fichiers de mods vous avez. Vous pouvez désactiver la vérification au démarrage dans **Paramètres**, sous **Mods et packs**, et la vérification des mises à jour de Portal lui-même sous **Général**.

## Quand vous vous connectez et jouez

| Qui | Adresse | Pour quoi |
|---|---|---|
| Microsoft | `login.microsoftonline.com`, `user.auth.xboxlive.com`, `xsts.auth.xboxlive.com` | Vous connecter. Vous saisissez le code sur `microsoft.com/link` dans votre navigateur. |
| Mojang | `api.minecraftservices.com`, `sessionserver.mojang.com`, `textures.minecraft.net` | Vérifier que le compte possède le jeu, votre pseudo, vos skins et capes, et le jour où votre profil Minecraft a été créé. Quand vous cherchez un joueur par son pseudo ou ouvrez son profil : son ID Minecraft, son pseudo, son skin et sa cape. |
| Mojang | `piston-meta.mojang.com`, `resources.download.minecraft.net`, `libraries.minecraft.net`, `s3.amazonaws.com` | Télécharger le jeu et le Java dont il a besoin. La dernière adresse contient les fichiers de sons et de langues des très anciennes versions. |
| Les serveurs de téléchargement nommés dans les listes de versions | Divers | Les chargeurs de mods sont récupérés sur les propres serveurs de leurs auteurs. De même pour un Java que vous choisissez vous-même chez Eclipse Temurin ou Azul Zulu. |
| Les serveurs de Prism Launcher | `files.prismlauncher.org` | Les anciennes bibliothèques de Forge, uniquement pour Minecraft 1.5.2 et plus ancien. |
| Les serveurs de votre liste de serveurs | Leurs propres adresses | Pour afficher s’ils sont en ligne, comme le fait le jeu lui-même. |

Une fois Minecraft lancé, le jeu et ses mods établissent leurs propres connexions, par exemple vers le serveur que vous rejoignez. Celles-là ne sont pas le fait de Portal.

## Seulement quand vous utilisez la fonctionnalité

| Qui | Adresse | Quand |
|---|---|---|
| Modrinth | `api.modrinth.com`, `shared-instances.modrinth.com` | Si vous vous connectez à Modrinth : votre liste d’amis, une connexion en direct qui transmet qui est en ligne, et les packs partagés. |
| Les adresses listées dans un fichier de pack | En général `cdn.modrinth.com` | Un fichier `.mrpack` indique d’où chacun de ses fichiers est téléchargé. Un fichier de pack qui ne vient pas de Modrinth peut indiquer d’autres adresses. |
| Un site de partage de journaux | `api.mclo.gs`, sauf si vous en avez choisi un autre | Seulement quand vous cliquez sur **Envoyer** sur un journal, et après que Portal vous l’a demandé. **Paramètres**, sous **Réseau**, permet de passer à 0x0.st, hst.sh ou paste.gg. |
| Une adresse que vous donnez | Cette adresse | Quand vous ajoutez un skin depuis un lien, ou créez une instance depuis un lien. |
| Modrinth | `api.modrinth.com` | Si le [Boost de performances](/help/runtime-boost) est activé pour une instance : demander quels mods de performance conviennent, et les télécharger. |
| Discord, sur votre propre PC | Aucune adresse | Seulement si vous activez **Montrer sur Discord que je joue**. Portal communique avec l’app Discord de votre PC, pas avec les serveurs de Discord. |
{{#config.googleDrive}}| Google | `accounts.google.com`, `oauth2.googleapis.com`, `www.googleapis.com` | Si vous connectez Google Drive : vous connecter, et y garder les mondes que vous partagez. Aussi quand vous récupérez un monde partagé dans le Drive d’un ami. |
{{/config.googleDrive}}| Mojang | `launchercontent.mojang.com` | Pendant la configuration du premier démarrage : l’image de la dernière version de Minecraft, tirée des notes de mise à jour de Mojang. |
| Microsoft | `aka.ms` | Pendant l’installation, si **Visual Studio Runtime** est coché : l’installateur télécharge le runtime Visual C++ de Microsoft. |

La [fenêtre classique](/help/find-your-way#the-classic-window) a quelques fonctionnalités que la fenêtre principale n’a pas. Si vous les y utilisez, Portal contacte aussi Imgur (`api.imgur.com`) pour envoyer une capture d’écran, et Feed The Beast, ATLauncher et Technic (`api.feed-the-beast.com`, `dist.creeper.host`, `api.atlauncher.com`, `download.nodecdn.net`, `api.technicpack.net`) pour parcourir et installer leurs packs.

## Ce que vos amis peuvent voir

Cela s’applique dès que vous êtes connecté à Modrinth. Sans connexion Modrinth, personne ne voit rien.

- **Que Portal est ouvert.** Toujours, tant que vous êtes connecté.
- **Le nom de l’instance à laquelle vous jouez.** Activé par défaut. Désactivez **Ce à quoi je joue** dans **Paramètres**, sous **Partage et confidentialité**. Vos amis voient alors seulement que vous êtes en ligne.

Pour ne pas être vu du tout, déconnectez-vous de Modrinth, sur la page Amis ou dans **Paramètres**, sous **Compte**.

## Ce que Portal ajoute au jeu

Quand vous jouez, Portal attache à Minecraft son propre petit module. Il lit la liste des joueurs d’une partie multijoueur, pour que la page Amis puisse montrer les personnes que vous avez croisées. Il la lit sur votre PC uniquement et n’ouvre lui-même aucune connexion.{{#accounts}}

Tant que vos statistiques de jeu sont activées, un deuxième module demande vos statistiques au serveur sur lequel vous jouez, comme le fait l’écran Statistiques du jeu, environ une minute après votre arrivée puis toutes les 2 heures. Il ne communique avec rien d’autre que ce serveur. Voir [Statistiques de jeu](/help/play-statistics#on-servers).{{/accounts}}

## Votre compte Microsoft

Portal ne voit jamais votre mot de passe. Vous vous connectez sur la page de Microsoft elle-même, dans votre navigateur, et Microsoft remet un jeton à Portal. Le jeton est gardé sur votre PC, dans le dossier de données du launcher.

## Votre compte Modrinth

La connexion se fait aussi dans votre navigateur. Le jeton est gardé dans `portallauncher.cfg`, dans le dossier de données, et n’est envoyé qu’aux serveurs de Modrinth.

## Changer les serveurs que Portal contacte

**Paramètres**, sous **Réseau**, propose un réglage de proxy, et permet de changer le serveur des listes de versions, le serveur des ressources du jeu et l’endroit où les journaux sont envoyés. Ne touchez pas aux adresses des serveurs, sauf si vous savez pourquoi vous les changez.
{{#accounts}}

## Le service de comptes Portal

Votre [compte Portal](/help/portal-account) est hébergé sur un service propre à Portal, à l’adresse `api.portallauncher.com`. Il tourne sur Cloudflare. Voici ce qu’il reçoit et ce qu’il garde.

| Quoi | En détail |
|---|---|
| Qui vous êtes | Votre ID et votre pseudo Minecraft. Ni mot de passe, ni adresse e-mail. Depuis le launcher, votre connexion Microsoft et Minecraft ne va jamais à Portal. Si vous vous connectez au site avec Microsoft, Microsoft donne à Portal une connexion qui ne fonctionne qu’avec Xbox Live. Portal l’utilise une seule fois, pour connaître votre ID Minecraft, et ne la garde pas. |
| Un signal quotidien | Une fois par jour, le launcher indique son système d’exploitation et sa version de Portal. Portal en tire des totaux quotidiens sans aucun nom : comptes actifs et nouveaux, systèmes d’exploitation et versions du launcher. Si vous {{^release.asksHelp}}gardez les statistiques de jeu{{/release.asksHelp}}{{#release.asksHelp}}aidez à améliorer Portal{{/release.asksHelp}}, votre version de Portal et le pays depuis lequel vous vous connectez sont aussi gardés avec elles. |
| Les appareils connectés | Le nom que le launcher a donné à chacun et la date de sa dernière utilisation. Les jetons de connexion ne sont stockés que sous forme de hachage. Aucune adresse IP n’est conservée. |
| Les amis | Vos amis, demandes et blocages. Les invitations sont gardées 30 minutes, et les invitations à un pack 7 jours. |
| Ce que voient vos amis | Si vous êtes en ligne et à quoi vous jouez, sauf si vous désactivez **Montrer à mes amis ce que je fais**. |
| Un monde ouvert | Qu’un monde est ouvert et qui le rejoint, seulement tant qu’il est ouvert. Portal ne détient aucune adresse pour ce monde, et le jeu lui-même ne passe pas par Portal. |
{{#config.sharedWorlds}}| Les mondes partagés | Le nom du monde et sa version de Minecraft, qui peut le rejoindre ou l’héberger, qui l’a ouvert, et qui a fait les 200 dernières sauvegardes et quand. Quels PC en ont une copie, sous forme de mots aléatoires. Jamais le monde. Voir [Partager un monde](/help/shared-worlds). |
{{/config.sharedWorlds}}| Ce que vous synchronisez | Les paramètres et les listes que vous choisissez de garder identiques entre vos PC. |
| Modrinth | Si vous l’associez : votre ID et votre pseudo Modrinth. La connexion sert une seule fois à demander à Modrinth à qui elle appartient, et n’est pas gardée. Si vous demandez le badge Créateur, Portal regarde ce que vous y avez publié et que tout le monde peut voir, et combien de fois cela a été téléchargé. |
| Avis | Ce que vous avez répondu, votre texte, qui peut le lire, combien de temps vous aviez joué et sur quelle version. Une réponse que personne ne peut lire est gardée aussi, car elle compte dans la note. Les avis que vous avez marqués comme utiles ou signalés sont gardés, et ne sont pas montrés aux autres. |
| Créateurs que vous suivez | La liste, pour qu’elle soit la même sur tous vos PC. |
| Votre profil | Ce que vous y avez écrit (une description, votre surnom, vos pronoms, un lieu), qui peut voir chaque partie, vos [badges](/help/badges) et ceux que vous affichez, les noms, les capes et les skins que Portal a vus, le jour où votre profil Minecraft a été créé, que le launcher demande à Minecraft, et un résumé pour vos amis : toutes vos heures de jeu par année, ce que vous faites le plus, et les packs auxquels vous jouez le plus. Le jour où vous avez fait quelque chose pour la première fois, comme trouver des diamants, est enregistré avec ce résumé, mais n’est pas montré sur votre profil. Le résumé est envoyé tous les trois jours au plus, seulement tant que d’autres que vous peuvent voir votre page, et ne dit jamais combien de temps vous étiez absent. Voir [Votre profil](/help/your-profile). |
| Les comptes que vous avez connectés | Pour votre profil, seulement si vous les connectez : le site, votre nom là-bas et le numéro sous lequel le site vous connaît. Si vous connectez Discord, Portal garde aussi les comptes vérifiés que vous y avez reliés. La connexion sert une fois, pour demander à qui est le compte, et n’est pas conservée. Pour Twitch et Bluesky, Portal demande aussi au site si le compte est certifié : quand vous le connectez, puis environ une fois par semaine. |
| Le relevé de toutes vos heures | Tant que les statistiques de jeu sont activées, même si vous ne synchronisez rien : vos heures pour chaque mois et chaque instance, les heures et les compteurs de chaque monde, vos premières fois, et deux totaux pour chaque PC : combien de temps vous étiez au clavier et combien de temps absent. Il sert à garder un total d’heures exact d’un PC à l’autre. Aucun autre joueur ne le voit, et il disparaît quand vous supprimez vos statistiques. |
| Les skins de votre profil | Quel skin vous portiez à partir de quel jour, et les plus anciens que vous avez ajoutés. Tout le monde peut les voir, sauf ceux que vous masquez. Portal garde le nom que Mojang a donné à l’image, jamais l’image elle-même. |
| Commentaires | Les commentaires que vous avez écrits et ceux de votre profil, avec le jour et leur auteur. |
{{#config.messages}}| Messages à vos amis | Seulement pendant qu’un message attend un ami absent, 30 jours au maximum, ou votre propre PC si vous l’avez écrit sur le site. La conversation se trouve sur votre PC et sur celui de votre ami. Si vous signalez des messages : ceux que vous avez choisis. |
{{/config.messages}}| Personnes | Qui vous suivez et qui vous suit. |
| Joueurs que vous recherchez | Quand vous ouvrez le profil d’un joueur de Minecraft en étant connecté, Portal récupère le nom, le skin et la cape de ce joueur, signés par Mojang, pour garder un historique de ce qui a changé. Portal ne garde pas qui a regardé. Votre propre historique fait partie de votre profil. Tout le monde peut le voir, sauf les noms et les skins que vous masquez. |
| Signalements | Si vous signalez ce que quelqu’un a écrit ou un skin : ce que c’était, pourquoi, et que c’était vous. La personne n’en est pas informée. |
{{^release.asksHelp}}| Les statistiques de jeu | Activées pour un nouveau compte jusqu’à ce que vous les désactiviez : chaque session, quand et combien de temps, le pack et ses mods, comment elle s’est terminée, les serveurs publics que vous avez rejoints et les amis avec qui vous avez joué, les compteurs que Minecraft tient lui-même dans vos mondes et sur les serveurs, les fonctionnalités de Portal que vous utilisez et le type de PC que vous avez. Aussi le temps de démarrage du jeu, la quantité de mémoire et le Java qui lui ont été donnés, le nombre de captures d’écran que vous avez prises et le nombre d’autres personnes présentes dans une session. Pour chaque instance : sa version de Minecraft, son chargeur, ses mods, combien de packs de ressources et de shaders elle contient, et le shader activé. Pour un plantage : son code de sortie, le mod que le rapport de plantage a mis en cause et si la solution proposée a marché. Jamais de noms de mondes, de graines, de coordonnées ni de tchat. Voir [Statistiques de jeu](/help/play-statistics). |
{{/release.asksHelp}}{{#release.asksHelp}}| Les statistiques de jeu | Activées pour un nouveau compte jusqu’à ce que vous les désactiviez : chaque session, quand et combien de temps, le pack et ses mods, les serveurs publics que vous avez rejoints et les amis avec qui vous avez joué, et les compteurs que Minecraft tient lui-même dans vos mondes et sur les serveurs. Aussi le temps de démarrage du jeu et le nombre de captures d’écran que vous avez prises. Pour chaque instance : sa version de Minecraft, son chargeur, ses mods, combien de packs de ressources et de shaders elle contient, et le shader activé. Jamais de noms de mondes, de graines, de coordonnées ni de tchat. Voir [Statistiques de jeu](/help/play-statistics). |
| Ce qui aide à améliorer Portal | {{^release.helpsFromStart}}Seulement après que vous avez dit oui, pendant la configuration ou dans les Paramètres : {{/release.helpsFromStart}}{{#release.helpsFromStart}}Activé tant que vous ne le désactivez pas, pendant la configuration ou dans les Paramètres : {{/release.helpsFromStart}}combien de fois par jour vous utilisez les fonctionnalités de Portal, le type de PC que vous avez (les noms de son processeur et de ses cartes graphiques et celle sur laquelle le jeu a tourné, système, mémoire, cœurs du processeur, écrans, ainsi que la mémoire et le Java donnés au jeu), quand vous avez eu votre première instance, cliqué sur Jouer et vu le jeu apparaître pour la première fois, ou ce qui l’en a empêché, comment chaque démarrage du jeu s’est passé et combien de temps il a pris, si le PC ou Portal s’est arrêté pendant que vous jouiez, si les chiffres d’un serveur ont été pris en compte, la façon dont chaque session s’est terminée et, pour un plantage, quand il a eu lieu, la version de Minecraft, le chargeur, son code de sortie, le mod que le rapport de plantage a mis en cause et si la solution proposée a marché. {{#release.helpsFromStart}}Portal envoie aussi le nombre d’images par seconde, le nombre de mods du jeu, le type de plantage, à quel endroit de Découvrir vous avez installé quelque chose, combien de fois une recherche n’a rien trouvé (jamais ce que vous avez cherché), et quelles installations, mises à jour, importations, connexions et tentatives de rejoindre un ami ont échoué, et pourquoi. Tant que vous gardez vos statistiques de jeu, Portal indique aussi quel pack a été lancé à chaque démarrage. Le launcher récupère aussi une liste du temps que les packs mettent à démarrer, la même pour tout le monde, pour l’afficher à côté de vos temps. {{/release.helpsFromStart}}Les informations sur votre PC sont envoyées quand vous vous connectez et quand elles changent. Les noms peuvent être désactivés à part. Un compte créé avant que Portal pose la question n’avait qu’un seul interrupteur pour cela et pour les statistiques : s’il était activé, cela vaut un oui de votre part. Jamais de fichiers, de journaux ni de tchat, et jamais de numéro de série ni le nom de votre PC. |
{{/release.asksHelp}}

Les amis qui rejoignent le monde l’un de l’autre se connectent directement : ils peuvent donc voir l’adresse IP l’un de l’autre. Si une connexion directe n’est pas possible, le launcher peut utiliser un relais géré par Cloudflare.

Portal a un seul administrateur, la personne qui le développe. L’administrateur peut voir les noms, qui est en ligne, ce qui est joué, quels mondes sont ouverts, les statistiques de chaque joueur et ce qu’il envoie pour aider à améliorer Portal. Chaque recherche d’une personne, chaque ouverture de son compte et chaque consultation de ses statistiques est notée dans un journal.

Vous pouvez tout voir, tout télécharger et tout supprimer. Voir [Télécharger ou supprimer les données de votre compte](/help/account-data).
{{/accounts}}

## Ce site

Le site compte les visites sans cookies, par l’intermédiaire de son hébergeur, Vercel. Ses polices, images et sons viennent du site lui-même. La couleur et le thème que vous choisissez sont retenus dans votre propre navigateur, et nulle part ailleurs.{{#accounts}} Si vous vous connectez au site, il garde un cookie pour cette connexion, que les scripts de la page ne peuvent pas lire, et un autre pour la langue que vous choisissez, si vous en choisissez une.{{/accounts}}{{^accounts}} Son seul cookie contient la langue que vous choisissez, et seulement si vous en choisissez une.{{/accounts}} Plus de détails sur la [page Confidentialité](/privacy).

## Lire le code

Portal est open source sous GPL-3.0. Tout ce qui précède peut être vérifié dans le [code source](https://github.com/{{config.repo}}).
