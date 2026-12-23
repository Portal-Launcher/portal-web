source: 373771a6
title: Mondes et sauvegardes
seo: Sauvegarder et restaurer ses mondes Minecraft - Portal
section: Votre jeu
description: Où sont vos mondes, comment en sauvegarder un et revenir à une copie antérieure, et comment déplacer un monde d’une instance à une autre.
keywords: sauvegarde, backup, saves, fichiers de sauvegarde, restaurer, monde perdu, monde corrompu, monde supprimé, importer un monde, copier un monde, dossier du monde, map, carte, partie rapide, quick play
---
Chaque instance a ses propres mondes. Ils sont dans l’onglet **Mondes** de l’instance, avec leur mode de jeu, leur taille et la date de votre dernière partie.

![L’onglet Mondes d’une instance, avec une carte pour chaque monde. Chaque carte a les boutons Jouer et Sauvegarder, et un bouton Importer un monde se trouve au-dessus.](worlds)

## Sauvegarder un monde

Appuyez sur **Sauvegarder** sur la carte du monde. Portal fait une copie du monde tel qu’il est maintenant et la garde avec l’instance.

Une sauvegarde est un simple zip du monde : elle peut donc être importée partout où un zip de monde peut l’être. Si le monde n’a pas changé depuis sa dernière sauvegarde, aucune nouvelle copie n’est faite.

## Sauvegarder avant chaque lancement

Portal peut le faire pour vous. C’est désactivé tant que vous ne l’activez pas, pour chaque instance qui doit en profiter.

1. Ouvrez l’instance et allez dans son onglet **Paramètres**.
2. Sous **Sauvegardes des mondes**, activez **Sauvegarder les mondes avant chaque lancement**.
3. Réglez **Sauvegardes à conserver** sur 3, 5, 10 ou 20.

Seuls les mondes qui ont changé depuis leur dernière sauvegarde sont copiés. Le nombre vaut pour chaque monde. Les sauvegardes plus anciennes sont supprimées pour faire de la place, sauf celles que vous avez faites vous-même avec **Sauvegarder**.

## Revenir à une sauvegarde

1. Ouvrez le menu du monde sur sa carte et choisissez **Restaurer une sauvegarde**.
2. Choisissez le moment où revenir.
3. Appuyez sur **Restaurer**.

Le monde tel qu’il est maintenant est d’abord enregistré comme une nouvelle sauvegarde : la restauration peut donc elle-même être annulée.

## Jouer à un monde tout de suite

**Jouer** sur la carte d’un monde lance le jeu et ouvre ce monde, sans passer par l’écran titre. Entrer directement dans un monde demande une version de Minecraft assez récente pour accepter la demande. Dans une version plus ancienne, ouvrez le monde depuis le menu du jeu.

Pour qu’une instance ouvre toujours le même monde, allez dans son onglet **Paramètres** et réglez **Au démarrage du jeu** sur **Un monde**. Ce choix n’est proposé que si le Minecraft de l’instance le permet.

## Faire entrer un monde

Appuyez sur **Importer un monde** et choisissez un `.zip`, ou déposez un dossier de monde ou un `.zip` n’importe où dans l’onglet Mondes.

## Copier un monde vers une autre instance

Ouvrez le menu du monde et choisissez **Copier vers une autre instance**. L’original reste où il est.

> Un monde ouvert dans une version plus récente de Minecraft ne peut pas revenir à une plus ancienne. Copiez-le, et gardez l’original, avant de l’essayer dans une version plus récente.

## Supprimer un monde

Choisissez **Supprimer** dans le menu du monde. Le monde n’est pas jeté : il est déplacé dans les sauvegardes de l’instance, et Portal propose **Annuler**. Plus tard, le bouton **Supprimés** de l’onglet Mondes liste les mondes que vous avez supprimés, avec un **Restaurer** pour chacun.

Un monde ne peut pas être supprimé tant que le jeu l’a ouvert.

## Où sont les fichiers

| Quoi | Où |
|---|---|
| Mondes | Le dossier `saves` dans le dossier `minecraft` de l’instance, qui s’appelle `.minecraft` dans certaines instances |
| Sauvegardes | Le dossier `backups\worlds` dans le dossier de l’instance, avec un dossier pour chaque monde |

**Ouvrir le dossier** dans le menu d’un monde y mène directement. Comme les sauvegardes sont dans l’instance, supprimer l’instance les supprime aussi. Pour une copie à l’abri de ça, [exportez l’instance](/help/export-and-import) avec ses mondes, ou copiez les zips de sauvegarde ailleurs.

**Paramètres**, puis **Stockage**, montre combien de place prennent toutes vos sauvegardes.
{{#config.accounts}}{{#config.sharedWorlds}}

## Partager un monde avec des amis

Des amis peuvent jouer à tour de rôle dans un même monde, sans serveur. Voir [Continuer un monde ensemble](/help/shared-worlds).
{{/config.sharedWorlds}}{{/config.accounts}}
