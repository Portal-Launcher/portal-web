source: 6e3ca1e4
title: Demandes d’ami et confidentialité
seo: Demandes d’ami, confidentialité et blocage - Portal
section: Comptes et amis
description: Ajoutez des amis par leur pseudo Minecraft, répondez aux demandes, retirez ou bloquez quelqu’un, et ce que vos amis peuvent voir de vous.
keywords: ajouter un ami, demande d’ami, accepter, refuser, retirer un ami, supprimer un ami, bloquer, débloquer, nom minecraft, pseudo, statut en ligne, rejoindre un ami, monde d’un ami, adresse ip, harcèlement
needs: accounts
---
Les amis de votre [compte Portal](/help/portal-account) s’ajoutent par leur pseudo Minecraft. Vous pouvez les voir et les gérer sur [la page de votre compte](/account), sous **Amis**.

## Ajouter un ami

1. Ouvrez [la page de votre compte](/account).
2. Sous **Amis**, saisissez son pseudo Minecraft. Un pseudo compte 16 caractères au plus : lettres, chiffres et tirets bas.
3. Cliquez sur **Ajouter un ami**.

Portal envoie la demande. Si cette personne vous en avait déjà envoyé une, vous devenez amis tout de suite.

La demande fonctionne pour les joueurs qui n’ont pas encore Portal. Elle les attend. Portal ne vous dit jamais si quelqu’un a Portal ou non : une demande sans réponse ne dit donc rien sur cette personne.

## Les demandes

| Titre sur la page | Ce que c’est |
|---|---|
| **Vous demande en ami** | Quelqu’un vous a envoyé une demande. Cliquez sur **Accepter** ou **Refuser**. |
| **En attente d’une réponse** | Vous avez envoyé une demande à quelqu’un. La croix l’annule. |
| **Amis Modrinth, pas encore sur Portal** | Des amis d’un compte Modrinth que vous avez associé. Vous devenez amis ici dès qu’ils associent Modrinth eux aussi. |

## Ce que voient vos amis

Quand **Montrer à mes amis ce que je fais** est activé, un ami voit l’un de ces états pour vous :

- que vous êtes hors ligne,
- que le launcher est ouvert,
- que vous jouez, et depuis quand, avec le nom de l’instance, sa version de Minecraft, son chargeur de mods et la version du chargeur,
- où le pack peut être téléchargé, quand il vient d’un site de packs comme Modrinth, pour qu’un ami puisse récupérer le même,
- si vous avez un monde ouvert aux amis, et s’il faut d’abord demander pour y entrer.

Désactivez l’interrupteur sur la page de votre compte, sous **Confidentialité**, et vos amis ne voient plus rien de tout cela.

## Ce que vos amis ont fait dernièrement

Dans Portal, **Amis** montre ce que vos amis ont fait dernièrement : un nouveau skin, quelque chose qu’ils recommandent, ou un commentaire sur votre profil. Vous n’y voyez que ce qu’ils montrent à leurs amis.{{#config.messages}}

## Les messages

Vous pouvez écrire à un ami une fois que vous vous êtes ajoutés tous les deux dans le launcher. Cliquez sur le bouton de message à côté de son nom, dans Portal ou sur [la page de votre compte](/account#messages).

- S’il est sur Portal, il le reçoit tout de suite. Sinon, le message l’attend jusqu’à 30 jours.
- **Envoyé** signifie que Portal a votre message. **Distribué** signifie que son launcher l’a reçu.
- Vos messages sont gardés sur votre PC et sur celui de votre ami. Pour voir les plus anciens sur le site, Portal doit être ouvert sur votre PC.
- **Mettre en sourdine** arrête les notifications quand cet ami vous écrit. **Signaler des messages** envoie à l’équipe de Portal ceux que vous choisissez, et rien d’autre.
- Si vous ne voulez pas de messages, désactivez **Messages** sous **Confidentialité**.

N’envoyez jamais de mot de passe ni de code de connexion à qui que ce soit, même à vos amis. Personne chez Portal ne vous en demandera jamais.{{/config.messages}}

## Retirer un ami

Ouvrez le menu sur sa ligne et choisissez **Retirer des amis**. Vous ne vous voyez plus en ligne l’un l’autre, et les commentaires que chacun a laissés sur le profil de l’autre sont supprimés. Vous pourrez l’ajouter à nouveau plus tard.

## Bloquer quelqu’un

Ouvrez le menu sur sa ligne et choisissez **Bloquer**. La personne est retirée de vos amis et ne peut plus vous envoyer de demandes ni d’invitations. Elle n’en est pas informée.

Les personnes que vous avez bloquées sont listées dans la même partie de la page, chacune avec un bouton pour la débloquer.

## Arrêter les demandes d’inconnus

Désactivez **Demandes d’ami** sous **Confidentialité**. Les demandes envoyées pendant que c’est désactivé sont masquées, et l’expéditeur n’en est pas informé. Vous les verrez si vous réactivez cette option.

## Rejoindre le monde d’un ami

Un monde est fermé jusqu’à ce que la personne qui l’héberge l’ouvre dans son launcher et choisisse pour qui. Seuls des amis peuvent le rejoindre, quel que soit son choix.

- Le monde n’a pas d’adresse à faire circuler. Portal vérifie que vous êtes amis, puis donne aux deux launchers un laissez-passer valable une seule fois.
- Les deux launchers se connectent directement l’un à l’autre, et la connexion est chiffrée. Le jeu lui-même ne passe pas par Portal.
- Comme la connexion est directe, vous pouvez voir l’adresse IP l’un de l’autre, comme dans tout jeu auquel on joue sans serveur entre les deux. Le launcher vous le dit avant la première fois.
- Fermer le monde, quitter le jeu, retirer un ami ou le bloquer lui coupe l’accès immédiatement.

Certains réseaux n’autorisent pas de connexion directe. Le launcher peut alors utiliser un relais géré par Cloudflare pour la faire passer.{{#config.sharedWorlds}}

Le monde d’un ami n’est ouvert que tant que cet ami joue. Pour jouer en son absence, voir [Partager un monde](/help/shared-worlds).{{/config.sharedWorlds}}
