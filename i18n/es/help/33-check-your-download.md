source: 003ba861
title: Comprueba tu descarga
seo: Comprueba que tu descarga de Portal Launcher es auténtica
section: Ayuda y seguridad
description: Comprueba que el archivo que descargaste se compiló a partir del código fuente público de Portal y que no se ha modificado desde entonces.
keywords: es seguro, virus, malware, antivirus, smartscreen, checksum, suma de comprobación, sha256, hash, verificar, attestation, procedencia, firma, sin firmar, firma de código, descarga falsa, seguro, confianza, portal es seguro
---
No tienes que fiarte de la palabra de nadie sobre lo que hay en el instalador de Portal. Cada versión se compila en público con GitHub Actions a partir de un commit que puedes leer, y cada uno de sus archivos lleva un registro firmado de ello, llamado atestación de procedencia de la compilación (build provenance attestation).

El instalador pequeño que hay detrás del botón Descargar, `{{config.installer.name}}`, todavía no tiene ese registro. Su suma de comprobación está en la [página de descarga](/download), y el instalador comprueba todo lo que descarga antes de instalarlo. Si quieres el registro del archivo que ejecutas, elige el instalador completo.

## Con la GitHub CLI

Instala la [GitHub CLI](https://cli.github.com) y luego ejecuta esto en la carpeta donde está la descarga:

```
gh attestation verify {{release.setup.name}} --repo {{config.repo}}
```

Responde con el commit y el flujo de trabajo que compilaron el archivo, o con un error si el archivo no es el que se compiló.

## Con una suma de comprobación

GitHub muestra un SHA-256 para cada archivo en la [página de la versión]({{release.url}}), y los de los dos instaladores están en la [página de descarga](/download). En PowerShell, con el nombre del archivo que tengas:

```
Get-FileHash {{config.installer.name}}
```

{{#release.dmg}}En un Mac, en Terminal: `shasum -a 256 {{release.dmg.name}}`. {{/release.dmg}}{{#release.appimage}}En Linux: `sha256sum {{release.appimage.name}}`. {{/release.appimage}}La respuesta debe tener las mismas letras y números. Las mayúsculas no importan. Una suma de comprobación demuestra que el archivo llegó entero. La atestación de arriba es la comprobación más sólida para un archivo que la tenga, porque también demuestra de dónde viene el archivo.

## El aviso de Windows

{{^config.signed}}SmartScreen avisa sobre el instalador de Portal porque todavía no tiene firma de código. Ese aviso se debe a que falta el certificado, no al contenido. Las comprobaciones de esta página son la forma de saber qué contiene.{{/config.signed}}{{#config.signed}}Los archivos de Portal para Windows están firmados. En el Explorador de archivos, haz clic derecho en el archivo, elige **Propiedades** y luego **Firmas digitales** para ver la firma.{{/config.signed}}{{#config.signPath}}

Firma de código gratuita proporcionada por [SignPath.io](https://about.signpath.io), certificado de [SignPath Foundation](https://signpath.org). Qué archivos se firman, y cómo se aprueba cada versión, está en la [política de firma de código](/code-signing).{{/config.signPath}}

## Solo desde aquí

Descarga Portal desde este sitio o desde sus [versiones en GitHub](https://github.com/{{config.repo}}/releases). Una copia sacada de cualquier otro sitio no se puede comprobar de esta forma.
