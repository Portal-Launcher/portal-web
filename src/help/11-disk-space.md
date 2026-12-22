title: Disk space
seo: How Portal Launcher Saves Disk Space
section: Mods and packs
description: Portal keeps one copy of a file that several instances use. Here is how that works, what it saved, and how to get more room back.
keywords: storage, space, hard drive, ssd, full disk, duplicate files, shared files, links, cache, clear cache, archive, onedrive, another drive
---
When two instances hold exactly the same file, most launchers keep it on disk twice. Portal keeps it once, and links it into each instance that uses it.

This only applies to files that are identical, byte for byte. Two instances with the same version of a mod share one copy. Two instances with different versions of that mod each keep their own, because those are different files.

You do not have to do anything. Portal looks over your library a little after it starts, and again whenever files arrive in an instance. It covers mods, resource packs and shader packs.

## Nothing else changes

Every instance still has its own file, by name, in its own `mods` folder. Turning a mod on or off, updating it or deleting it in one instance does not touch the others. If you update a mod in one, that instance gets the new file and the rest keep the old one.

A file is only replaced by a shared one after its bytes have been compared, and nothing is touched while that instance's game is running.

## What it saved

**Settings**, then **Storage**, shows how much room Portal uses, how much the shared copies save, and how much each instance takes. **Look again** goes over every instance now instead of waiting.

Files that no instance uses any more are let go by themselves. A file is kept a while longer when an undo or the recycle bin could still bring it back.

## Instances that keep their own copies

Links like these only work inside one drive, and not everywhere. An instance keeps full copies of its files, as it would in any launcher, when its folder is:

- on a different drive from the rest,
- inside OneDrive,
- on a drive that cannot give a file two names, such as FAT, exFAT and network drives.

The Storage page names any folder this applies to, and says why.

## Getting more room back

The same page has more:

- **Archive** packs an instance you are not playing into one file and takes it out of your library. **Restore** brings it back as it was.
- **Get space back** clears things Portal can download again: downloaded packs and pictures, version lists, and logs older than 30 days.
- **Check stored files** reads every shared file and compares it with what was downloaded. A damaged file is fetched again.
