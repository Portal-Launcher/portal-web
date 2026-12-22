source: 8e32085d
title: {{#os.every}}Mac, Linux и другие системы{{/os.every}}{{^os.every}}Не на Windows{{/os.every}}
seo: Portal Launcher на Mac, Linux, Bedrock и консолях
section: С чего начать
description: На каких компьютерах работает Portal, что это значит для Bedrock, консолей и телефонов и как играть с друзьями, у которых другие лаунчеры.
keywords: mac, macos, apple, linux, steam deck, chromebook, хромбук, android, ios, телефон, bedrock, бедрок, консоль, xbox, playstation, switch, windows 10 edition, другие платформы, майнкрафт на mac, майнкрафт на linux
---
{{#os.every}}Portal Launcher работает на Windows 10 и 11, на macOS 13 и новее (Mac с Apple silicon и Intel) и на Linux — в виде AppImage для 64-битных компьютеров x86 и Steam Deck. На всех трёх системах это один и тот же лаунчер. [Скачайте его](/download) или посмотрите статью [Установка Portal](/help/install) для каждой системы.

## Хромбуки и ARM

Portal для ChromeOS нет, как нет и версии для Windows или Linux на процессорах ARM. На Mac одно и то же приложение работает и на Apple silicon, и на Intel.

{{/os.every}}{{^os.every}}Начиная с версии 2.0 Portal Launcher выходит только для Windows 10 и Windows 11. Версии для macOS и Linux вернутся, но пока не вышли. Старые сборки 1.0 для Mac и Linux не получают обновлений, и [страница загрузки](/download) их не предлагает.

## Mac и Linux — до тех пор

Portal основан на [Prism Launcher](https://prismlauncher.org), у которого есть версии для Mac и Linux. Это отдельный проект со своей справкой, и он умеет открывать экземпляр, экспортированный из Portal.

{{/os.every}}## Bedrock, консоли и телефоны

Portal запускает Minecraft: Java Edition. Он не запускает Bedrock Edition — это Minecraft на консолях, телефонах и планшетах, а также тот, что называется Minecraft для Windows. Моды и сборки из Modrinth и CurseForge сделаны для Java Edition.

На вашей учётной записи Microsoft должна быть куплена Java Edition. См. [Учётные записи Minecraft](/help/minecraft-accounts).

## Игра с друзьями из других лаунчеров

{{#os.every}}Друг на любой системе тоже может пользоваться Portal. А друг с другим лаунчером всё равно может получить вашу сборку, если он играет в Java Edition.{{/os.every}}{{^os.every}}Друг на Mac или Linux всё равно может получить вашу сборку, если он играет в Java Edition.{{/os.every}}

- **Поделитесь ею.** Сборка, которой вы делитесь из Portal, использует сервис общих экземпляров Modrinth (Shared Instances), и та же ссылка-приглашение открывается в Modrinth App. См. [Поделиться сборкой](/help/share-a-pack).
- **Отправьте файл.** Экспортируйте экземпляр как **Сборка Modrinth** — файл `.mrpack`, который открывают Modrinth и другие лаунчеры, — или как **Архив Portal**, который могут импортировать Prism Launcher и MultiMC. См. [Экспорт и импорт сборки](/help/export-and-import).

Самому Minecraft всё равно, какой лаунчер его запустил. Друзья из любого из них могут зайти на один и тот же сервер, если у них одна и та же версия Minecraft и одни и те же моды.

Играете на Steam Deck? [Настройте на нём Minecraft с модами](/minecraft-steam-deck-controller) — с контроллером и запуском из Steam.
