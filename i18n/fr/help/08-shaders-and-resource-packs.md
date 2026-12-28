source: 5dc5b1f9
title: Shaders et packs de ressources
seo: Ajouter des shaders et des textures dans Portal Launcher
section: Mods et packs
description: Ajoutez des packs de shaders et des packs de ressources à une instance, et ce dont un pack de shaders a besoin avant d’apparaître dans le jeu.
keywords: shaders, packs de shaders, iris, optifine, packs de textures, texture pack, textures, pack de ressources, resourcepacks, shaderpacks, packs de données, data packs, zip
---
Les packs de ressources et les packs de shaders s’ajoutent de la même façon que les mods, dans l’onglet **Contenu** de l’instance. L’onglet a quatre listes : **Mods**, **Packs de ressources**, **Shaders** et **Packs de données**.

![L’onglet Contenu d’une instance, avec Mods, Packs de ressources, Shaders et Packs de données en haut et un bouton Ajouter du contenu à droite.](content)

## En ajouter un

1. Ouvrez l’instance et allez dans **Contenu**.
2. Choisissez **Packs de ressources** ou **Shaders**.
3. Cliquez sur **Ajouter du contenu** pour parcourir Modrinth et CurseForge pour cette instance, ou faites glisser sur la liste un `.zip` que vous avez déjà.

**Découvrir** a aussi des onglets **Packs de ressources** et **Shaders**, si vous préférez parcourir d’abord et choisir l’instance ensuite.

## Les shaders ont besoin d’un mod de shaders

Minecraft ne sait pas afficher les packs de shaders tout seul. Un pack de shaders a besoin d’Iris ou d’OptiFine, installé comme mod dans la même instance.

- **Iris** est sur Modrinth et CurseForge. Ajoutez-le depuis la liste **Mods** comme n’importe quel autre mod.
- **OptiFine** n’est publié ni sur Modrinth ni sur CurseForge, donc Portal ne peut pas le récupérer pour vous. Si vous l’utilisez, ajoutez son `.jar` à la main : voir [Ajouter des mods](/help/add-mods#a-file-you-already-have).

Une instance sans chargeur de mods doit d’abord en avoir un. Son onglet Contenu propose **Installer un chargeur de mods**.

Ensuite, lancez le jeu et choisissez le pack de shaders dans les paramètres du mod de shaders.

## Packs de ressources

Un pack de ressources doit être sélectionné dans le jeu avant de changer quoi que ce soit. Vous pouvez le faire depuis Portal : ouvrez le menu du pack sur sa ligne et choisissez **Sélectionner dans le jeu**. **Désélectionner dans le jeu** annule ce choix. Le choix est écrit dans les options du jeu lui-même : il n’apparaît donc que si vous avez déjà joué à l’instance au moins une fois.

Chaque ligne a aussi un interrupteur, comme pour les mods. Un pack désactivé reste dans l’instance, mais le jeu ne le voit pas.

## Où sont les fichiers

Les packs de ressources sont dans le dossier `resourcepacks` de l’instance et les packs de shaders dans son dossier `shaderpacks`. **Afficher le fichier dans le dossier**, dans le menu d’une ligne, ouvre le bon.

Portal garde une seule copie d’un pack sur le disque, quel que soit le nombre d’instances qui l’utilisent. Voir [Espace disque](/help/disk-space).

## Les mêmes packs partout

La [synchronisation](/help/sync-options) peut copier l’ordre des packs de ressources et vos réglages de shaders d’une instance à l’autre. Un [pack partagé](/help/share-a-pack) apporte ses packs de ressources à tous ceux qui en font partie.
