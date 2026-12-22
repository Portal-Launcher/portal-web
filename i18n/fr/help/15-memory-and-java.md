source: 264dc9a8
title: Mémoire et Java
seo: Régler la mémoire et Java dans Portal Launcher
section: Votre jeu
description: Donnez à Minecraft plus ou moins de mémoire, pour toutes les instances ou pour une seule, et laissez Portal choisir le bon Java ou choisissez le vôtre.
keywords: ram, mémoire, allouer plus de ram, mettre plus de ram minecraft, manque de mémoire, out of memory, xmx, xms, java, jdk, jre, version de java, mauvais java, temurin, zulu, arguments jvm, arguments java, ramasse-miettes, garbage collector, lag
---
Minecraft tourne sur Java, et on indique à Java combien de mémoire le jeu peut utiliser. Portal règle les deux pour vous. Changez-les quand un pack demande plus de mémoire, ou quand le jeu dit qu’il en a manqué.

## Combien de mémoire donner

Au premier démarrage, Portal règle la mémoire selon ce que votre PC possède. Il reste sous les trois quarts de la mémoire du PC et ne descend jamais sous 1 Go.

Plus n’est pas toujours mieux. Le réglage lui-même le dit : les gros packs de mods ont besoin de plus, et donner au jeu bien plus que ce dont il a besoin ne le rend pas plus rapide.

## La changer pour toutes les instances

Ouvrez **Paramètres**, puis **Minecraft**. Le groupe **Mémoire** contient :

| Réglage | Ce que c’est |
|---|---|
| **Mémoire pour le jeu** | Le maximum de mémoire que Minecraft peut utiliser. C’est celui-ci qu’il faut changer. |
| **Mémoire de départ** | Ce que Java prend dès le démarrage du jeu, avant de grandir vers la quantité ci-dessus. |
| **Avertir quand le PC manque de mémoire** | Avant un lancement, Portal vérifie que le PC a autant de mémoire libre que celle donnée au jeu, et vous prévient si ce n’est pas le cas. |

## La changer pour une seule instance

Un pack de mods lourd peut avoir plus que les autres.

1. Ouvrez l’instance et allez dans son onglet **Paramètres**.
2. Sous **Java et mémoire**, changez **Mémoire**. Portal affiche une quantité recommandée à côté.

Une ligne que vous changez ne vaut que pour cette instance. La flèche à côté remet la ligne à ce que disent les **Paramètres**.

Quand vous créez une instance, **Avancé** dans la fenêtre **Nouvelle instance** propose **Donner à cette instance sa propre limite** pour la même chose.

## Quand il n’y en a pas assez

- Si le jeu a planté parce qu’il a manqué de mémoire, l’Aperçu de l’instance le dit et propose de lui en donner plus. Voir [Résoudre un plantage](/help/fix-a-crash).
- Si le PC n’a pas autant de mémoire libre quand vous appuyez sur **Jouer**, Portal vous demande d’abord, et propose de démarrer avec moins.

## Java

Laissez **Laisser Portal gérer Java** activé. Portal télécharge alors le bon Java pour chaque version de Minecraft et le tient à jour. Les différentes versions de Minecraft ont besoin de différentes versions de Java, et c’est ce qui se passe le plus souvent mal quand on le règle à la main.

Les autres choix sont dans **Paramètres**, sous **Minecraft**, dans le groupe **Java** :

| Réglage | Ce qu’il fait |
|---|---|
| **Télécharger Java si aucun ne convient** | Permet à Portal de récupérer un Java quand aucun de ceux présents sur le PC ne convient à la version de Minecraft. |
| **Utiliser plutôt ce Java** | Choisit un seul Java pour toutes les instances. Portal peut chercher ceux déjà présents sur ce PC, ou vous pouvez en choisir un avec **Parcourir**. |
| **Obtenir un autre Java** | Télécharge un Java précis dans le dossier de Portal, pour un pack qui demande une version ou un éditeur que Portal ne choisirait pas. Eclipse Temurin et Azul Zulu sont proposés. |
| **Arguments Java** | Des options en plus pour la commande qui lance le jeu. N’y mettez pas `-Xmx` ni `-Xms` : les réglages de mémoire ci-dessus les écrivent. |
| **Ignorer la vérification de la version de Java** | Permet de lancer un jeu sur un Java que sa version de Minecraft ne prend pas en charge. En général, il plante. Certains vieux packs de mods en ont besoin. |

Certaines de ces lignes n’apparaissent que si **Paramètres avancés** est activé, en bas de la liste des paramètres.

## Un autre Java pour une seule instance

Dans l’onglet **Paramètres** de l’instance, sous **Java et mémoire**, appuyez sur **En utiliser un autre** à côté de **Java**, ou choisissez-en un avec **Parcourir**. L’instance démarre alors toujours avec le Java que vous avez choisi, et Portal ne le met pas à jour et ne le remplace pas.

## Où Java est rangé

Les versions de Java que Portal télécharge sont décompressées dans le **Dossier Java**. Il se règle dans **Paramètres**, sous **Dossiers**, et c’est au départ le dossier `java` dans le dossier de données de Portal.

## Réglages fins

**Images plus régulières** et **Ramasse-miettes** changent la façon dont Java libère la mémoire pendant que le jeu tourne. [Boost d’exécution](/help/runtime-boost) les explique, avec l’interrupteur qui les règle pour vous.

## Combien en donner

Minecraft sans mods se contente de 2 à 4 Go, et les gros packs en demandent 6 à 8. [De combien de RAM Minecraft a besoin](/allocate-more-ram-to-minecraft)
