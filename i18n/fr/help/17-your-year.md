source: 37e007ab
title: Votre année : les statistiques de jeu
seo: Vos statistiques Minecraft dans Portal Launcher
section: Votre jeu
description: Ce que Portal garde de vos parties, dans vos mondes et sur les serveurs, comment voir votre année sur le site, et comment le désactiver ou le supprimer.
keywords: statistiques, stats, bilan de l’année, rétrospective, wrapped, temps de jeu, heures de jeu, série, blocs minés, serveurs, suivi, désactiver les statistiques, supprimer les statistiques
needs: accounts
---
Portal garde une trace de vos parties avec votre [compte Portal](/help/portal-account) et vous montre votre année dans Minecraft. Un nouveau compte commence avec cette fonction activée. Vous pouvez la désactiver, ou supprimer ce qui a été gardé, quand vous voulez.

## Ce qui est enregistré

- Quand vous avez joué et combien de temps, dans quel pack, quelle version de Minecraft et quel chargeur de mods, et les mods du pack.
- L’écart entre l’horloge de votre PC et l’UTC, pour qu’une soirée tardive compte comme la nuit là où vous êtes. Pas l’endroit où vous êtes.
{{^release.asksHelp}}- La façon dont une session s’est terminée, y compris par un plantage.
{{/release.asksHelp}}- Les serveurs publics que vous avez rejoints, et les amis avec qui vous avez joué.
- Les compteurs que Minecraft tient pour vous, comme les blocs minés, la distance parcourue à pied et les progrès obtenus, dans vos propres mondes et [sur les serveurs](#on-servers).
{{^release.asksHelp}}- Les fonctions de Portal que vous utilisez, et le type de PC sur lequel vous jouez.{{/release.asksHelp}}

Jamais les noms de mondes, les graines, les coordonnées ni le chat.

Vous pouvez tout voir sur ce site. L’admin de Portal aussi, pour comprendre pourquoi quelque chose ne marche pas : la [page de confidentialité](/privacy) dit ce que voit l’admin et comment chaque consultation est consignée.

{{#release.asksHelp}}Les fonctions de Portal que vous utilisez, le type de PC que vous avez, la façon dont les jeux démarrent et ce qui a planté n’en font pas partie. Cela relève de [Aider à améliorer Portal](#help-make-portal-better), un choix à part.

{{/release.asksHelp}}Les sessions jouées sans connexion attendent sur votre PC et sont envoyées avec la suivante.

## Sur les serveurs

Dans un monde sur votre PC, Minecraft écrit ses compteurs dans un fichier, et Portal lit ce fichier une fois le jeu fermé. Sur un serveur, c’est le serveur qui garde les compteurs : Portal ajoute donc un petit assistant à lui quand il lance le jeu. Il n’est ajouté qu’aux versions de Minecraft et aux chargeurs avec lesquels il a été testé. Partout ailleurs, rien n’est ajouté, et les statistiques de l’instance indiquent que les serveurs n’y sont pas comptés. L’assistant n’est pas un mod, et il ne va jamais dans votre dossier de mods.

L’assistant demande vos statistiques au serveur de la même façon que l’écran Statistiques du jeu : environ une minute après votre arrivée, puis toutes les 2 heures tant que vous restez, et chaque fois que vous ouvrez vous-même cet écran. Il n’envoie rien d’autre, et ne communique qu’avec le serveur sur lequel vous êtes. Ce que le serveur répond est gardé dans le dossier de l’instance et envoyé avec vos statistiques une fois le jeu fermé.

Les Realms ne sont pas encore comptés.

Pour laisser l’assistant de côté dans une instance, activez **Sans agent Portal** dans les paramètres de cette instance. Quand les statistiques sont désactivées, il est laissé de côté dans toutes les instances.

## Ce que montre la page

- **Time played** (Temps de jeu), le nombre de **Sessions**, votre **Longest sitting** (Plus longue partie) et votre **Longest streak** (Plus longue série) de jours d’affilée.
- **Through the year** (Au fil de l’année) : un carré pour chaque jour, plus ou moins foncé selon le temps de jeu.
- **When you play** (Quand vous jouez) : les jours de la semaine et les heures où vous jouez le plus.
- **What you played** (Ce à quoi vous avez joué), avec les **Minecraft versions** (Versions de Minecraft) et les **Mod loaders** (Chargeurs de mods), chacun selon le temps.
- **In the game** (Dans le jeu) : les compteurs du jeu lui-même, additionnés sur les mondes où vous avez joué cette année-là.

Ouvrez-la sur [votre année](/stats). Vous devez être connecté : voir [Votre compte Portal](/help/portal-account#sign-in-to-the-website).

## Désactiver ou activer

- **Dans le launcher :** **Paramètres**, puis {{^release.asksHelp}}**Compte Portal**{{/release.asksHelp}}{{#release.asksHelp}}**Compte**{{/release.asksHelp}}, puis **Garder mes statistiques de jeu**.
- **Sur ce site :** **Play statistics** (Statistiques de jeu) sur [la page de votre compte](/account), sous **Privacy** (Confidentialité), ou le bouton en bas de [votre année](/stats).
{{#release.asksStatistics}}- **Pendant l’installation :** désactivez **Statistiques de jeu** dans les **Options** de l’installateur, ou décochez **Play statistics** sur la page **Components** de l’installateur complet. Portal les désactive alors sur votre compte la première fois qu’il s’y connecte, avant que quoi que ce soit soit envoyé.{{/release.asksStatistics}}

Les désactiver arrête l’enregistrement, et le service des comptes refuse tout ce qui concerne vos parties tant qu’elles sont désactivées. Ce qui a été réuni jusque-là est gardé jusqu’à ce que vous le supprimiez.

Un compte créé avant Portal 2.1.0 garde le choix qu’il avait : ses statistiques restent donc désactivées jusqu’à ce que vous les activiez.

{{#release.asksHelp}}## Aider à améliorer Portal

Portal pose la question une seule fois, pendant la configuration, sans rien choisir à votre place. Si vous avez configuré Portal avant que la question n’existe, un message vous indique une fois où se trouve l’interrupteur. Si vous dites oui, Portal envoie combien de fois vous utilisez ses fonctions, le type de PC que vous avez, avec les noms de son processeur et de ses cartes graphiques, jusqu’où vous êtes allé sur ce PC, comment chaque démarrage du jeu s’est passé et combien de temps il a pris, si le PC ou Portal s’est arrêté pendant que vous jouiez, si les chiffres d’un serveur ont été pris en compte, la façon dont chaque session s’est terminée et, quand un jeu plante, sur quoi il tournait et quel mod était en cause. Les informations sur votre PC sont envoyées quand vous vous connectez, avant même que vous ayez joué à quoi que ce soit, puis quand elles changent. Tant que vous n’avez pas dit oui, rien de tout cela n’est envoyé. Jamais de fichiers, de journaux ni de chat, et jamais de numéro de série ni le nom de votre PC.

Les noms de votre processeur et de vos cartes graphiques peuvent être désactivés à part, avec **Nommer mon processeur et ma carte graphique** juste en dessous. Si vous avez dit oui avant que Portal demande ces noms, ils ne sont pas envoyés tant que vous n’avez pas activé ce réglage.

Cela n’a rien à voir avec vos statistiques de jeu : l’un peut être activé sans l’autre. Sans ces envois, votre année ne sait pas quelles sessions ont planté. Désactivez-le quand vous voulez : plus rien n’est envoyé, et ce qui l’a déjà été est supprimé immédiatement.

- **Dans le launcher :** **Paramètres**, puis **Compte**, puis **Aider à améliorer Portal**.
- **Sur ce site :** **Help make Portal better** (Aider à améliorer Portal) sur [la page de votre compte](/account), sous **Privacy** (Confidentialité).

Un compte créé avant que Portal pose la question avait un seul interrupteur pour les deux, et continue avec ce qu’il disait. Si cet interrupteur était activé, cela compte comme votre oui, même si vous n’y avez jamais touché.

{{/release.asksHelp}}## Supprimer ce qui a été réuni

Appuyez sur **Delete my statistics** (Supprimer mes statistiques) en bas de [votre année](/stats), ou sur **Supprimer mes statistiques** dans les paramètres {{^release.asksHelp}}**Compte Portal**{{/release.asksHelp}}{{#release.asksHelp}}**Compte**{{/release.asksHelp}} du launcher. Toutes les années réunies jusqu’ici sont effacées, et c’est irréversible.{{#release.asksHelp}} Ce qui a été envoyé pour aider à améliorer Portal est effacé aussi. Tant que cette option est activée, votre launcher renvoie peu après le type de PC que vous avez.{{/release.asksHelp}} L’interrupteur décide si de nouvelles statistiques sont gardées : désactivez-le aussi pour arrêter.

Supprimer tout votre compte supprime aussi vos statistiques. Voir [Télécharger ou supprimer les données de votre compte](/help/account-data).
