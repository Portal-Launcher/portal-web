source: c53a2217
title: Boost de performances
seo: Boost de performances : démarrer Minecraft plus vite
section: Votre jeu
description: Un interrupteur sur chaque instance règle Java, le choix de la carte graphique et le processus du jeu, et mesure le temps de démarrage de Minecraft.
keywords: fps, lag, lent, saccades, ralentissements, performance, optimiser minecraft, plus rapide, sodium, lithium, mods de performance, carte graphique, gpu, pc portable, temps de démarrage, ramasse-miettes, garbage collector, images plus régulières, portal runtime, fps bas, plus de fps, augmenter fps minecraft
---
Le **Boost de performances** est un interrupteur, désactivé tant que vous ne l’activez pas. Quand il est activé, Portal règle quelques éléments à chaque démarrage du jeu, et mesure la durée du démarrage. Le journal l’appelle Portal Runtime.

Portal ne promet aucun chiffre. Le gain dépend de votre PC et du pack : essayez-le sur une instance et jugez par vous-même.

## L’activer

Ouvrez l’instance. Le **Boost de performances** se trouve dans le panneau à droite de l’**Aperçu**, avec un interrupteur.

![L’Aperçu d’une instance. Le panneau de droite liste Contenu, Partage, Mémoire et Boost de performances, qui est désactivé.](crash)

L’interrupteur pour toutes les instances à la fois est dans les **Paramètres** de Portal, sous **Performances**. Une instance peut avoir son propre réglage dans son onglet **Paramètres**, sous **Performances**.

## Ce qu’il fait

Avec l’interrupteur activé, chaque lancement de cette instance bénéficie de ce qui suit.

| Quoi | En détail |
|---|---|
| Réglages de Java | Portal choisit la mémoire et le ramasse-miettes selon le nombre de mods de l’instance et la mémoire du PC. Il laisse une bonne part de la mémoire à Windows. Tout ce que vous avez réglé vous-même pour l’instance, comme sa mémoire ou vos propres arguments Java pour le ramasse-miettes, n’est pas touché. |
| La meilleure carte graphique | Sur un PC avec deux cartes graphiques, comme beaucoup de PC portables, Portal règle la préférence Windows qui envoie Java vers la carte hautes performances. C’est le même réglage par application que Windows propose sous Graphiques, écrit pour votre utilisateur seulement. |
| Le processus du jeu | Minecraft tourne avec une priorité légèrement plus élevée, est tenu à l’écart de l’économie d’énergie de Windows pour les applications en arrière-plan, et préfère les cœurs les plus rapides sur les processeurs qui en ont de deux sortes. |
| Mods de performance | Portal demande à Modrinth quels mods d’une courte liste conviennent à la version de Minecraft et au chargeur de l’instance, et les télécharge. La liste contient des mods connus comme Sodium, Lithium, FerriteCore, Entity Culling, ImmediatelyFast et ModernFix, et leurs équivalents pour Forge et NeoForge. |
| Durée du lancement | Portal chronomètre le démarrage. Après un lancement chronométré, l’Aperçu affiche une ligne **Démarrage**, comme « 12 s jusqu’à l’écran titre », et la compare à la durée habituelle. |

## À propos des mods qu’il ajoute

- Ils sont gardés dans le propre dossier de Portal, pas dans le dossier `mods` de l’instance : les fichiers de l’instance ne sont donc pas modifiés.
- Un mod que l’instance a déjà n’est pas ajouté une deuxième fois, et un mod qui entre en conflit avec l’un des vôtres est ignoré.
- Une instance simple sans chargeur de mods n’en reçoit aucun.
- Pour un chargeur ou une version où Portal n’a pas de moyen vérifié de transmettre des mods depuis l’extérieur du dossier `mods`, aucun n’est ajouté, et le journal le dit.

L’onglet **Journaux** liste tout ce que le boost a fait pour un lancement, dans des lignes qui commencent par « Portal Runtime » : les arguments Java qu’il a choisis, le réglage de la carte graphique, et chaque mod qu’il a transmis.

## Rien ici ne peut empêcher le jeu de démarrer

Si une étape échoue, par exemple si Modrinth ne répond pas, Portal saute cette étape et démarre quand même le jeu.

## Si quelque chose ne va pas

Désactivez l’interrupteur et relancez le jeu. Si le problème a disparu, le boost y était pour quelque chose, et le journal du lancement où il était activé dit ce qu’il a ajouté. C’est aussi la première chose à essayer quand un mod fait des siennes dans une instance où le boost est activé.

## FPS plus stables

Sous le même titre **Performances**, **FPS plus stables** règle le ramasse-miettes de Java pour des pauses courtes : le jeu saccade moins pendant qu’il libère de la mémoire. **Ramasse-miettes** permet ensuite de choisir entre deux :

- **G1**, avec des réglages adaptés à Minecraft. Il fonctionne avec toutes les versions de Java.
- **Shenandoah**, qui fait les pauses les plus courtes. Il demande Java 11 ou plus récent.

Tant que le boost de performances est activé, c’est lui qui choisit le ramasse-miettes, et ces deux réglages ne sont pas utilisés. Ils peuvent aussi être définis pour toutes les instances à la fois, dans **Paramètres**, sous **Minecraft**.

## Plus de mémoire

La mémoire est un réglage à part, et souvent celui qui compte le plus pour un gros pack. Voir [Mémoire et Java](/help/memory-and-java).
