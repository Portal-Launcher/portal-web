source: 2a2112f6
title: Statistiques de jeu
seo: Vos statistiques Minecraft dans Portal Launcher
section: Votre jeu
description: Ce que Portal garde de vos parties, dans vos mondes et sur les serveurs, et comment le désactiver ou le supprimer.
keywords: statistiques, stats, temps de jeu, heures de jeu, série, blocs minés, serveurs, suivi, désactiver les statistiques, supprimer les statistiques
needs: accounts
---
Portal garde une trace de vos parties avec votre [compte Portal](/help/portal-account). Les heures et les chiffres de [votre profil](/help/your-profile) en viennent. C’est activé par défaut sur un nouveau compte. Vous pouvez le désactiver, ou supprimer ce qui a été gardé, quand vous voulez.

## Ce qui est enregistré

- Quand vous avez joué et combien de temps, dans quel pack, quelle version de Minecraft et quel chargeur de mods, et les mods du pack.
- L’écart entre l’horloge de votre PC et l’UTC, pour qu’une partie tard le soir compte comme une partie de nuit là où vous êtes. Cela ne dit pas où vous êtes.
{{^release.asksHelp}}- La façon dont une session s’est terminée, y compris par un plantage.
{{/release.asksHelp}}- Les serveurs publics que vous avez rejoints, et les amis avec qui vous avez joué.
- Les compteurs que Minecraft tient pour vous, comme les blocs minés, la distance parcourue à pied et les progrès obtenus, dans vos propres mondes et [sur les serveurs](#on-servers).
{{^release.asksHelp}}- Les fonctionnalités de Portal que vous utilisez, et le type de PC sur lequel vous jouez.{{/release.asksHelp}}

Jamais les noms de mondes, les graines, les coordonnées ni le tchat.

**Télécharger mes données**, sur [la page de votre compte](/account), vous donne le tout dans un seul fichier. L’administrateur de Portal peut aussi le voir, pour comprendre pourquoi quelque chose ne marche pas : la [page de confidentialité](/privacy) dit ce que voit l’administrateur et comment chaque consultation est consignée.

{{#release.asksHelp}}Les fonctionnalités de Portal que vous utilisez, le type de PC que vous avez, la façon dont les jeux démarrent et ce qui a planté n’en font pas partie. Cela relève de [Aider à améliorer Portal](#help-make-portal-better), un choix à part.

{{/release.asksHelp}}Les sessions jouées sans connexion attendent sur votre PC et sont envoyées avec la suivante.

## Sur les serveurs

Dans un monde sur votre PC, Minecraft écrit ses compteurs dans un fichier, et Portal lit ce fichier une fois le jeu fermé. Sur un serveur, c’est le serveur qui garde les compteurs : Portal ajoute donc son propre petit module quand il lance le jeu. Il n’est ajouté qu’aux versions de Minecraft et aux chargeurs avec lesquels il a été testé. Partout ailleurs, rien n’est ajouté, et les statistiques de l’instance indiquent que les serveurs n’y sont pas comptés. Ce module n’est pas un mod, et il ne va jamais dans votre dossier de mods.

Le module demande vos statistiques au serveur de la même façon que l’écran Statistiques du jeu : environ une minute après votre arrivée, puis toutes les 2 heures tant que vous restez, et chaque fois que vous ouvrez vous-même cet écran. Il n’envoie rien d’autre, et ne communique qu’avec le serveur sur lequel vous êtes. Ce que le serveur répond est gardé dans le dossier de l’instance et envoyé avec vos statistiques une fois le jeu fermé.

Les Realms ne sont pas encore comptés.

Pour laisser le module de côté dans une instance, activez **Démarrer sans l’agent Portal** dans les paramètres de cette instance. Quand les statistiques sont désactivées, il est laissé de côté dans toutes les instances.

## Désactiver ou activer

- **Dans le launcher :** **Paramètres**, puis {{^release.asksHelp}}**Compte Portal**{{/release.asksHelp}}{{#release.asksHelp}}**Compte**{{/release.asksHelp}}, puis **Garder mes statistiques de jeu**.
- **Sur ce site :** **Statistiques de jeu** sur [la page de votre compte](/account), sous **Confidentialité**.
{{#release.asksStatistics}}- **Pendant l’installation :** désactivez **Statistiques de jeu** dans les **Options** de l’installateur, ou décochez **Play statistics** sur la page **Components** de l’installateur complet. Portal les désactive alors sur votre compte la première fois qu’il s’y connecte, avant que quoi que ce soit soit envoyé.{{/release.asksStatistics}}

Les désactiver arrête l’enregistrement, et le service des comptes refuse tout ce qui concerne vos parties tant qu’elles sont désactivées. Ce qui a été enregistré jusque-là est gardé jusqu’à ce que vous le supprimiez.

Un compte créé avant Portal 2.1.0 garde le choix qu’il avait : ses statistiques restent donc désactivées jusqu’à ce que vous les activiez.

{{#release.asksHelp}}## Aider à améliorer Portal

{{^release.helpsFromStart}}Portal pose la question une seule fois, pendant la configuration, sans rien choisir à votre place. Si vous avez configuré Portal avant que la question n’existe, un message vous indique une fois où se trouve l’interrupteur. Si vous dites oui, Portal envoie{{/release.helpsFromStart}}{{#release.helpsFromStart}}C’est activé tant que vous ne le désactivez pas. La configuration dit ce qui est envoyé, et vous pouvez y décocher la case. Si vous avez configuré Portal avant cela, un message vous indique une fois que c’est activé et où le désactiver. Rien n’est envoyé avant que vous ayez vu l’un des deux. Portal envoie{{/release.helpsFromStart}} combien de fois vous utilisez ses fonctionnalités, le type de PC que vous avez, avec les noms de son processeur et de ses cartes graphiques, les premières étapes franchies sur ce PC, comment chaque démarrage du jeu s’est passé et combien de temps il a pris, si le PC ou Portal s’est arrêté pendant que vous jouiez, si les chiffres d’un serveur ont été pris en compte, la façon dont chaque session s’est terminée et, quand un jeu plante, sur quoi il tournait et quel mod était en cause. Les informations sur votre PC sont envoyées quand vous vous connectez, avant même que vous ayez joué à quoi que ce soit, puis quand elles changent. {{^release.helpsFromStart}}Tant que vous n’avez pas dit oui, rien de tout cela n’est envoyé. {{/release.helpsFromStart}}{{#release.helpsFromStart}}Portal envoie aussi le nombre d’images par seconde, le nombre de mods du jeu, le type de plantage, à quel endroit de Découvrir vous avez installé quelque chose, combien de fois une recherche n’a rien trouvé (jamais ce que vous avez cherché), et quelles installations, mises à jour, importations, connexions et tentatives de rejoindre un ami ont échoué, et pourquoi. Tant que vous gardez vos statistiques de jeu, Portal indique aussi quel pack a été lancé à chaque démarrage. {{/release.helpsFromStart}}Jamais de fichiers, de journaux ni de tchat, et jamais de numéro de série ni le nom de votre PC.

{{#release.helpsFromStart}}En échange, les statistiques d’une instance montrent combien de temps les packs de la même taille mettent à démarrer sur les PC avec autant de mémoire que le vôtre, dès que ce chiffre repose sur assez de joueurs.

{{/release.helpsFromStart}}Les noms de votre processeur et de vos cartes graphiques peuvent être désactivés à part, avec **Indiquer mon processeur et ma carte graphique** juste en dessous. Si vous avez dit oui avant que Portal demande ces noms, ils ne sont pas envoyés tant que vous n’avez pas activé ce réglage.

Cela n’a rien à voir avec vos statistiques de jeu : l’un peut être activé sans l’autre. Désactivez-le quand vous voulez : plus rien n’est envoyé, et ce qui l’a déjà été est supprimé immédiatement.

- **Dans le launcher :** **Paramètres**, puis **Compte**, puis **Aider à améliorer Portal**.
- **Sur ce site :** **Aider à améliorer Portal** sur [la page de votre compte](/account), sous **Confidentialité**.

Un compte créé avant que Portal pose la question n’avait qu’un seul interrupteur pour les deux, et garde ce réglage. Si cet interrupteur était activé, cela vaut un oui de votre part, même si vous n’y avez jamais touché.

{{/release.asksHelp}}## Supprimer ce qui a été enregistré

Cliquez sur **Supprimer mes statistiques** sous **Vos données**, sur [la page de votre compte](/account), ou sur **Supprimer mes statistiques** dans les paramètres {{^release.asksHelp}}**Compte Portal**{{/release.asksHelp}}{{#release.asksHelp}}**Compte**{{/release.asksHelp}} du launcher. Toutes les années enregistrées jusqu’ici sont effacées, et c’est irréversible.{{#release.asksHelp}} Ce qui a été envoyé pour aider à améliorer Portal est effacé aussi. Tant que cette option est activée, votre launcher renvoie peu après le type de PC que vous avez.{{/release.asksHelp}} C’est l’interrupteur qui décide si de nouvelles statistiques sont enregistrées : pour tout arrêter, désactivez-le aussi.

Supprimer tout votre compte supprime aussi vos statistiques. Voir [Télécharger ou supprimer les données de votre compte](/help/account-data).
