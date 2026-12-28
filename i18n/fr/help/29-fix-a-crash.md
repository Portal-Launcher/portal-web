source: 8948f9a7
title: Résoudre un plantage
seo: Plantages dans Portal Launcher : à quoi sert chaque bouton
section: Aide et sécurité
description: Ce que fait Portal quand le jeu plante, et comment trouver le mod fautif quand le journal ne dit rien.
keywords: plantage, crash, minecraft plante, le jeu ne se lance pas, minecraft se ferme, code de sortie, exit code, erreur, mod cassé, dépendance manquante, manque de mémoire, out of memory, mauvais java, bisect, trouver le mod fautif, rapport de plantage, crash report, journal, log
---
Quand Minecraft plante, ouvrez l’instance. L’Aperçu affiche **A planté la dernière fois que vous avez joué**, avec ce qui s’est mal passé en une phrase et la solution sur un bouton.

![L’Aperçu après un plantage. Il indique qu’un mod requis manque, et propose un bouton pour récupérer ce mod et un menu appelé Autres moyens.](p-crash)

## Ce qu’il peut vous dire

| Ce qui s’est mal passé | Ce que Portal propose |
|---|---|
| Un mod a besoin d’un autre mod qui manque ou qui est trop ancien | Le récupérer. |
| Pas assez de mémoire | En donner plus à l’instance. |
| Le mauvais Java pour ce Minecraft | Passer au bon. |
| Un mod n’est pas à jour | Le mettre à jour. |
| Ça marchait avant la dernière mise à jour | Annuler cette mise à jour. |
| Ça marchait avant que vous changiez plusieurs choses | Revenir aux derniers mods fonctionnels. |
| Un mod est nommé dans le plantage | Désactiver ce mod. |

**Autres moyens**, à côté du bouton principal, liste tout ce qui pourrait aussi s’appliquer.

## Quand le journal ne dit rien

Cliquez sur **Trouver le mod fautif**. Portal désactive la moitié de vos mods et vous demande de cliquer sur Jouer. En général, il voit tout seul si le jeu a planté. Quand il ne peut pas, c’est vous qui le dites : **Ça a planté** ou **Ça a marché**. Ensuite, il divise encore par deux. Un pack de 200 mods se réduit à un seul nom en neuf essais environ.

Quand c’est fini, tous les mods sont réactivés, y compris celui qu’il a trouvé. C’est vous qui choisissez ce qu’il devient : le laisser désactivé, le mettre à jour s’il existe une version plus récente, ou le laisser tel quel.

## Toujours bloqué

Si l’instance a le [Boost de performances](/help/runtime-boost) activé, désactivez-le et réessayez une fois, pour écarter cette piste.

L’onglet **Journaux** contient tout ce que le jeu a affiché. Si vous [demandez de l’aide](/help/get-help), c’est ce journal qui permet de résoudre le problème.

Vous n’utilisez pas Portal, ou vous préférez lire le journal vous-même ? [Collez-le dans le lecteur de plantages](/fix-minecraft-modpack-crash#read).
