source: 32184875
title: Espace disque
seo: Comment Portal Launcher économise l’espace disque
section: Mods et packs
description: Portal garde une seule copie d’un fichier que plusieurs instances utilisent. Voici comment ça marche, ce que ça vous a fait gagner, et comment récupérer encore de la place.
keywords: stockage, espace, place, disque dur, ssd, disque plein, fichiers en double, doublons, fichiers partagés, liens, cache, vider le cache, archiver, onedrive, autre disque
---
Quand deux instances contiennent exactement le même fichier, la plupart des launchers le gardent deux fois sur le disque. Portal le garde une seule fois, et le relie à chaque instance qui l’utilise.

Cela ne vaut que pour les fichiers identiques, octet pour octet. Deux instances avec la même version d’un mod partagent une seule copie. Deux instances avec des versions différentes de ce mod gardent chacune la leur, parce que ce sont des fichiers différents.

Vous n’avez rien à faire. Portal passe votre bibliothèque en revue peu après son démarrage, et de nouveau chaque fois que des fichiers arrivent dans une instance. Cela concerne les mods, les packs de ressources et les packs de shaders.

## Rien d’autre ne change

Chaque instance a toujours son propre fichier, sous son nom, dans son propre dossier `mods`. Activer ou désactiver un mod, le mettre à jour ou le supprimer dans une instance ne touche pas aux autres. Si vous mettez un mod à jour dans l’une, cette instance reçoit le nouveau fichier et les autres gardent l’ancien.

Un fichier n’est remplacé par un fichier partagé qu’après comparaison de ses octets, et rien n’est touché tant que le jeu de cette instance tourne.

## Ce que ça vous a fait gagner

**Paramètres**, puis **Stockage**, montre combien de place utilise Portal, combien les copies partagées en font gagner, et combien prend chaque instance. **Chercher à nouveau** passe tout de suite chaque instance en revue au lieu d’attendre.

Les fichiers qu’aucune instance n’utilise plus sont libérés d’eux-mêmes. Un fichier est gardé un peu plus longtemps quand une annulation ou la corbeille pourrait encore le ramener.

## Les instances qui gardent leurs propres copies

Ce genre de liens ne fonctionne qu’à l’intérieur d’un même disque, et pas partout. Une instance garde des copies complètes de ses fichiers, comme dans n’importe quel launcher, quand son dossier est :

- sur un autre disque que le reste,
- dans OneDrive,
- sur un disque qui ne peut pas donner deux noms à un fichier, comme les disques FAT, exFAT et réseau.

La page Stockage nomme chaque dossier concerné, et dit pourquoi.

## Récupérer plus de place

La même page propose encore :

- **Archiver** réunit une instance à laquelle vous ne jouez pas dans un seul fichier et la retire de votre bibliothèque. **Restaurer** la ramène telle qu’elle était.
- **Récupérer de l’espace** efface ce que Portal peut retélécharger : les packs et les images téléchargés, les listes de versions, et les journaux de plus de 30 jours.
- **Vérifier les fichiers stockés** lit chaque fichier partagé et le compare à ce qui a été téléchargé. Un fichier abîmé est téléchargé de nouveau.
