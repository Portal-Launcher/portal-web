source: 003ba861
title: 다운로드 확인하기
seo: Portal Launcher 다운로드가 진짜인지 확인하기
section: 도움말과 안전
description: 다운로드한 파일이 Portal의 공개 소스 코드로 빌드되었고 그 뒤로 바뀌지 않았다는 걸 직접 확인하세요.
keywords: 안전한가요, 바이러스, 악성 코드, 멀웨어, 백신, 바이러스 오진, smartscreen, 스마트스크린, 체크섬, sha256, 해시, 검증, attestation, provenance, 서명, 서명되지 않음, 코드 서명, 가짜 다운로드, 안전, 신뢰, portal 안전한가요
---
Portal 설치 파일에 무엇이 들어 있는지는 남의 말을 믿지 않아도 직접 확인할 수 있어요. 모든 릴리스는 누구나 읽을 수 있는 커밋에서 GitHub Actions로 공개적으로 빌드되고, 릴리스에 있는 파일마다 그 사실을 담은 서명된 기록이 붙어 있어요. 이를 빌드 출처 증명(build provenance attestation)이라고 해요.

다운로드 버튼으로 받는 작은 설치 파일 `{{config.installer.name}}`에는 아직 이런 기록이 없어요. 이 파일의 체크섬은 [다운로드 페이지](/download)에 있고, 이 설치 파일은 받아 온 것을 모두 확인한 뒤에 설치해요. 실행하는 파일 자체에도 기록이 있기를 원한다면 전체 설치 파일을 받으세요.

## GitHub CLI로 확인하기

[GitHub CLI](https://cli.github.com)를 설치한 다음, 다운로드한 파일이 있는 폴더에서 이렇게 실행하세요.

```
gh attestation verify {{release.setup.name}} --repo {{config.repo}}
```

파일을 빌드한 커밋과 워크플로를 알려 주고, 받은 파일이 그때 빌드된 파일과 다르면 오류를 보여 줘요.

## 체크섬으로 확인하기

GitHub의 [릴리스 페이지]({{release.url}})에 모든 파일의 SHA-256이 나와 있고, 두 설치 파일의 SHA-256은 [다운로드 페이지](/download)에도 있어요. PowerShell에서 받은 파일의 이름을 넣어 이렇게 하세요.

```
Get-FileHash {{config.installer.name}}
```

{{#release.dmg}}Mac에서는 터미널에서 `shasum -a 256 {{release.dmg.name}}`을 실행하세요. {{/release.dmg}}{{#release.appimage}}Linux에서는 `sha256sum {{release.appimage.name}}`을 실행하세요. {{/release.appimage}}결과로 나온 글자와 숫자가 똑같아야 해요. 대소문자는 상관없어요. 체크섬으로는 파일이 손상 없이 받아졌는지 알 수 있어요. 출처 증명이 있는 파일이라면 위의 출처 증명이 더 확실한 확인 방법이에요. 파일이 어디서 왔는지도 알 수 있기 때문이에요.

## Windows 경고

{{^config.signed}}Portal 설치 파일은 아직 코드 서명이 되어 있지 않아서 SmartScreen이 경고해요. 이 경고는 인증서가 없다는 뜻이지, 파일 내용에 대한 것이 아니에요. 내용은 이 페이지의 확인 방법으로 알 수 있어요.{{/config.signed}}{{#config.signed}}Portal의 Windows 파일은 서명되어 있어요. 파일 탐색기에서 파일을 마우스 오른쪽 버튼으로 클릭하고 **속성**, **디지털 서명**을 차례로 고르면 서명을 볼 수 있어요.{{/config.signed}}{{#config.signPath}}

무료 코드 서명은 [SignPath.io](https://about.signpath.io)가, 인증서는 [SignPath Foundation](https://signpath.org)이 제공해요. 어떤 파일이 서명되는지, 릴리스마다 어떻게 승인되는지는 [코드 서명 정책](/code-signing)에 나와 있어요.{{/config.signPath}}

## 여기서만 받으세요

Portal은 이 사이트나 [GitHub 릴리스](https://github.com/{{config.repo}}/releases)에서 다운로드하세요. 다른 곳에서 받은 사본은 이런 방법으로 확인할 수 없어요.
