title: Memory and Java
seo: Memory and Java Settings in Portal Launcher
section: Your game
description: Give Minecraft more or less memory, for every instance or for one, and let Portal pick the right Java or choose your own.
keywords: ram, memory, allocate more ram, out of memory, xmx, xms, java, jdk, jre, java version, wrong java, temurin, zulu, jvm arguments, java arguments, garbage collector, lag
---
Minecraft runs on Java, and Java is told how much memory the game may use. Portal sets both for you. Change them when a pack asks for more memory, or when the game says it ran out.

## How much memory to give

The first time Portal starts, it sets the memory from what your PC has. It stays under three quarters of the PC's memory and never goes below 1 GB.

More is not always better. The setting's own advice is that big modpacks need more, and that giving the game far more than it needs does not make it faster.

## Change it for every instance

Open **Settings**, then **Minecraft**. The **Memory** group has:

| Setting | What it is |
|---|---|
| **Memory for the game** | The most memory Minecraft may use. This is the one to change. |
| **Memory to start with** | What Java takes the moment the game starts, before it grows towards the amount above. |
| **Warn when the PC is short on memory** | Before a launch, Portal checks that the PC has as much memory free as the game is given, and tells you when it does not. |

## Change it for one instance

A heavy modpack can have more than the rest.

1. Open the instance and go to its **Settings** tab.
2. Under **Java and memory**, change **Memory**. Portal shows a recommended amount beside it.

A row you change is set for this instance only. The arrow beside it puts the row back to what **Settings** says.

When you make an instance, **Advanced** in the **New instance** window has **Give this instance its own limit** for the same thing.

## When there is not enough

- If the game crashed because it ran out of memory, the instance's Overview says so and offers to give it more. See [Fix a crash](/help/fix-a-crash).
- If the PC does not have that much memory free when you press **Play**, Portal asks first, and offers to start with less.

## Java

Leave **Let Portal manage Java** on. Portal then downloads the right Java for each Minecraft version and keeps it updated. Different Minecraft versions need different Java versions, and this is the part that most often goes wrong when it is set by hand.

The other choices are in **Settings**, under **Minecraft**, in the **Java** group:

| Setting | What it does |
|---|---|
| **Download Java when none fits** | Lets Portal fetch a Java when none of the ones on the PC suits the Minecraft version. |
| **Use this Java instead** | Picks one Java for every instance. Portal can look for the ones already on this PC, or you can **Browse** to one. |
| **Get another Java** | Downloads one particular Java into Portal's own folder, for a pack that asks for a version or a maker Portal would not pick. Eclipse Temurin and Azul Zulu are offered. |
| **Java arguments** | Extra options for the command that starts the game. Leave `-Xmx` and `-Xms` out: the memory settings above write those. |
| **Skip the Java version check** | Lets a game start on a Java its Minecraft version does not support. It usually crashes. Some old modpacks need it. |

Some of these rows only show when **Advanced settings** is switched on, at the bottom of the Settings list.

## A different Java for one instance

On the instance's **Settings** tab, under **Java and memory**, press **Use another** beside **Java**, or **Browse** to one. The instance then always starts with the Java you picked, and Portal does not update or replace it.

## Where Java is kept

The Java versions Portal downloads are unpacked in the **Java folder**. It is set in **Settings**, under **Folders**, and starts out as the `java` folder inside Portal's data folder.

## Tuning

**Steadier frames** and **Garbage collector** change how Java cleans up memory while the game runs. [Runtime boost](/help/runtime-boost) covers them, together with the switch that sets them for you.

## How much to give

Plain Minecraft is fine with 2 to 4 GB, and large packs want 6 to 8 GB. [How much RAM Minecraft needs](/allocate-more-ram-to-minecraft)
