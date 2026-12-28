source: cb7b5ed2
title: Espaço em disco
seo: Como o Portal Launcher economiza espaço em disco
section: Mods e packs
description: O Portal guarda uma só cópia de um arquivo que várias instâncias usam. Veja como isso funciona, quanto economizou e como recuperar mais espaço.
keywords: armazenamento, espaço, espaço em disco, disco cheio, hd, ssd, arquivos duplicados, arquivos compartilhados, links, cache, limpar cache, arquivar, onedrive, outro disco, liberar espaço
---
Quando duas instâncias têm exatamente o mesmo arquivo, a maioria dos launchers o guarda duas vezes no disco. O Portal guarda uma vez só e cria um link dele em cada instância que o usa.

Isso só vale para arquivos idênticos, byte por byte. Duas instâncias com a mesma versão de um mod dividem uma cópia. Duas instâncias com versões diferentes desse mod guardam cada uma a sua, porque são arquivos diferentes.

Você não precisa fazer nada. O Portal confere a sua biblioteca um pouco depois de abrir, e de novo sempre que chegam arquivos numa instância. Isso vale para mods, pacotes de recursos e pacotes de shaders.

## Nada mais muda

Cada instância continua com o próprio arquivo, com o próprio nome, na própria pasta `mods`. Ativar ou desativar um mod, atualizá-lo ou excluí-lo numa instância não mexe nas outras. Se você atualiza um mod numa instância, ela recebe o arquivo novo e as outras continuam com o antigo.

Um arquivo só é trocado por um compartilhado depois que os bytes dele foram comparados, e o Portal não mexe em nada enquanto o jogo daquela instância está rodando.

## Quanto economizou

**Configurações**, depois **Armazenamento**, mostra quanto espaço o Portal usa, quanto as cópias compartilhadas economizam e quanto cada instância ocupa. **Verificar de novo** confere todas as instâncias agora, em vez de esperar.

Os arquivos que nenhuma instância usa mais são excluídos automaticamente. O Portal os guarda um pouco mais se eles ainda puderem ser necessários para desfazer algo ou restaurar da Lixeira.

## Instâncias que guardam as próprias cópias

Esses links só funcionam dentro de um mesmo disco, e nem em todos. Uma instância guarda cópias completas dos arquivos dela, como faria em qualquer launcher, quando a pasta dela está:

- num disco diferente do resto,
- dentro do OneDrive,
- num disco que não consegue dar dois nomes a um arquivo, como FAT, exFAT e unidades de rede.

A página Armazenamento mostra as pastas em que isso acontece e diz por quê.

## Recuperar mais espaço

A mesma página tem mais:

- **Arquivar** empacota uma instância que você não está jogando num único arquivo e a tira da sua biblioteca. **Restaurar** traz de volta do jeito que estava.
- **Liberar espaço** limpa o que o Portal pode baixar de novo: packs e imagens baixados, listas de versões e registros com mais de 30 dias.
- **Verificar arquivos guardados** lê cada arquivo compartilhado e o compara com o que foi baixado. Um arquivo danificado é baixado de novo.
