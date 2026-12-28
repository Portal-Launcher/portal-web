source: 1f3f801f
title: Mundos e backups
seo: Backup e restauração de mundos no Portal Launcher
section: Seu jogo
description: Onde ficam os seus mundos, como fazer backup de um e voltar para uma cópia anterior, e como passar um mundo de uma instância para outra.
keywords: backup, cópia de segurança, saves, arquivos de save, restaurar, mundo perdido, mundo corrompido, mundo excluído, mundo apagado, importar um mundo, copiar um mundo, pasta do mundo, mapa, quick play, jogo rápido
---
Cada instância tem os seus próprios mundos. Eles ficam na aba **Mundos** da instância, com o modo de jogo, o tamanho e quando você jogou neles pela última vez.

![A aba Mundos de uma instância, com um cartão para cada mundo. Cada cartão tem os botões Jogar e Fazer backup, e há um botão Importar um mundo acima deles.](worlds)

## Fazer backup de um mundo

Clique em **Fazer backup** no cartão do mundo. O Portal faz uma cópia do mundo como ele está agora e a guarda com a instância.

Um backup é um zip comum do mundo, então pode ser importado em qualquer lugar que aceite o zip de um mundo. Se o mundo não mudou desde o último backup, nenhuma cópia nova é feita.

## Fazer backup antes de cada inicialização

O Portal pode fazer isso por você. Vem desligado, e você liga em cada instância que quiser.

1. Abra a instância e vá na aba **Configurações** dela.
2. Em **Backups de mundos**, ligue **Fazer backup dos mundos antes de iniciar o jogo**.
3. Ajuste **Backups a manter** para 3, 5, 10 ou 20.

Só os mundos que mudaram desde o último backup são copiados. O número vale para cada mundo. Os backups mais antigos são excluídos para abrir espaço, menos os que você mesmo fez com **Fazer backup**.

## Voltar para um backup

1. Abra o menu do mundo no cartão dele e escolha **Restaurar um backup**.
2. Escolha para qual momento voltar.
3. Clique em **Restaurar**.

Antes, o mundo como está agora é salvo como um backup novo, então a própria restauração pode ser desfeita.

## Ir direto para um mundo

**Jogar** no cartão de um mundo inicia o jogo e abre esse mundo, sem passar pelo menu principal. Para entrar direto num mundo, a versão do Minecraft precisa ser nova o bastante para ter esse recurso. Numa versão mais antiga, abra o mundo pelo menu do próprio jogo.

Para uma instância sempre abrir o mesmo mundo, vá na aba **Configurações** dela e ajuste **Quando o jogo inicia** para **Um mundo**. Essa opção só aparece quando o Minecraft da instância tem esse recurso.

## Trazer um mundo

Clique em **Importar um mundo** e escolha um `.zip`, ou solte a pasta de um mundo ou um `.zip` em qualquer lugar da aba Mundos.

## Copiar um mundo para outra instância

Abra o menu do mundo e escolha **Copiar para outra instância**. O original fica onde está.

> Mundos abertos num Minecraft mais novo não podem voltar para um mais antigo. Antes de testar um mundo numa versão mais nova, faça uma cópia e guarde o original.

## Excluir um mundo

Escolha **Excluir** no menu do mundo. O mundo não é jogado fora: ele vai para os backups da instância, e o Portal oferece **Desfazer**. Mais tarde, o botão **Excluídos** na aba Mundos lista os mundos que você excluiu, com um **Restaurar** para cada um.

Um mundo não pode ser excluído enquanto o jogo está com ele aberto.

## Onde ficam os arquivos

| O quê | Onde |
|---|---|
| Mundos | A pasta `saves` dentro da pasta `minecraft` da instância, que em algumas instâncias se chama `.minecraft` |
| Backups | A pasta `backups\worlds` dentro da pasta da instância, uma pasta para cada mundo |

**Abrir pasta** no menu de um mundo vai direto para ela. Como os backups ficam dentro da instância, excluir a instância também os exclui. Para ter uma cópia a salvo disso, [exporte a instância](/help/export-and-import) com os mundos dela, ou copie os zips de backup para outro lugar.

**Configurações**, depois **Armazenamento**, mostra quanto espaço todos os seus backups ocupam.
{{#config.accounts}}{{#config.sharedWorlds}}

## Compartilhar um mundo com amigos

Você e seus amigos podem se revezar para hospedar um mesmo mundo, sem servidor. Veja [Compartilhar um mundo](/help/shared-worlds).
{{/config.sharedWorlds}}{{/config.accounts}}
