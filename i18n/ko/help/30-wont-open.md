source: df35a9cf
title: Portal이 설치되지 않거나 열리지 않아요
seo: Portal Launcher가 설치되지 않거나 열리지 않을 때
section: 도움말과 안전
description: Windows나 백신 프로그램이 설치 파일을 막을 때, Portal을 실행해도 아무 일도 일어나지 않을 때, 창이 제대로 보이지 않을 때 할 일이에요.
keywords: 바이러스, 백신, 백신 오진, 디펜더, defender, 악성 코드, 트로이 목마, 오탐, false positive, smartscreen, PC 보호, 차단됨, 알 수 없는 게시자, 안 열려요, 실행 안 됨, 안 켜져요, 아무 반응 없음, 빈 창, 검은 화면, 흰 화면, vcruntime140.dll, msvcp140.dll, dll 없음, 클래식 창, 런처 로그, 켜자마자 꺼져요, 바로 꺼짐, 런처 안 열림
---
이 페이지는 런처 자체에 관한 내용이에요. Portal은 열리는데 게임이 열리지 않는다면 [크래시 해결하기](/help/fix-a-crash)를 참고하세요.

## Windows가 설치 파일을 막아요

**Windows의 PC 보호**라는 파란 창이 나와요. **추가 정보**를 누른 다음 **실행**을 누르세요.

Windows는 코드 서명이 없는 모든 파일에 이 창을 보여 주는데, Portal의 설치 파일은 아직 서명되지 않았어요. 이 경고는 인증서가 없다는 뜻이지, 파일 안에 든 것에 관한 경고가 아니에요.

## 백신 프로그램이 경고해요

같은 이유로 백신 프로그램이 설치 파일이나 Portal의 파일에 대해 경고할 수 있어요. 경고가 틀렸다는 말을 그대로 믿지 말고, 파일을 직접 확인하세요.

1. 이 사이트나 Portal의 [GitHub 릴리스](https://github.com/{{config.repo}}/releases)에서 다운로드했는지 확인하세요.
2. [다운로드 확인하기](/help/check-your-download)를 따라 하세요. 그 파일이 Portal의 소스 코드로 공개적으로 빌드된 바로 그 파일이고, 그 뒤로 아무도 바꾸지 않았다는 것을 증명해 줘요.

확인을 통과하면 프로젝트가 배포한 그대로의 파일이니 백신 프로그램에서 허용해도 돼요. 확인에 실패하면 파일을 삭제하고 여기서 다시 다운로드하세요.

## 설치 파일이 관리자 권한을 요청해요

Portal의 설치 파일 자체는 관리자 권한을 요청하지 않아요. 구성 요소 중 하나인 **Visual Studio Runtime**이 Microsoft에서 Microsoft Visual C++ 런타임을 다운로드해 Microsoft의 설치 프로그램을 실행하는데, 이 설치 프로그램이 요청할 수 있어요. 다운로드에 실패하면 Portal의 설치 파일은 이 부분을 빼고 계속 설치해요.

## Windows가 파일이 없다고 해요

Portal을 실행할 때 `VCRUNTIME140.dll`이나 `MSVCP140.dll`에 관한 메시지가 나오면 PC에 Visual C++ 런타임이 없는 거예요. 다음 중 하나를 하세요.

- Portal의 설치 파일을 다시 실행하고 **Visual Studio Runtime**을 선택한 채로 두거나,
- [Microsoft의 설치 프로그램](https://aka.ms/vs/17/release/vc_redist.x64.exe)으로 Microsoft에서 직접 설치하세요. Portal의 설치 파일이 받아 오는 것과 같은 파일이에요.

{{#release.dmg}}## Mac에서 열 수 없다고 나와요

처음 열면 macOS가 Portal Launcher에 악성 코드가 있는지 확인할 수 없다고 해요. Portal이 아직 Apple의 공증을 받지 않았기 때문이에요. **완료**를 누르고 **시스템 설정**의 **개인정보 보호 및 보안**을 연 다음, Portal Launcher 옆의 **그래도 열기**를 누르세요. macOS 13과 14에서는 **응용 프로그램**에서 앱을 Control-클릭하고 **열기**를 고르세요. 한 번만 하면 돼요. [Portal 설치하기](/help/install#on-a-mac)를 참고하세요.

{{/release.dmg}}{{#release.appimage}}## Linux에서 AppImage를 열어도 아무 반응이 없어요

프로그램으로 실행할 수 있게 허용했는지(`chmod +x`) 확인한 다음, 터미널에서 실행해 어떤 메시지가 나오는지 보세요. 일부 오래된 배포판에서는 AppImage에 FUSE가 필요해요. `fuse` 또는 `libfuse2` 패키지를 설치하거나, `--appimage-extract-and-run`으로 실행하세요. [Portal 설치하기](/help/install#on-linux)를 참고하세요.

{{/release.appimage}}## 창이 비어 있거나 이상하게 보여요

Portal에는 창이 두 가지 있어요. 2.0부터 쓰는 창과, 그 이전의 클래식 창이에요. PC에서 새 창을 띄울 수 없으면 Portal이 알아서 클래식 창을 열어요.

클래식 창을 직접 열려면 **Windows R**을 누르고 아래 명령을 붙여 넣은 다음 Enter를 누르세요.

```
"%LOCALAPPDATA%\Programs\PortalLauncher\portallauncher.exe" --classic
```

{{#release.dmg}}Mac에서는 터미널에서: `"/Applications/Portal Launcher.app/Contents/MacOS/portallauncher" --classic`. {{/release.dmg}}{{#release.appimage}}Linux에서는: `./PortalLauncher-Linux-x86_64.AppImage --classic`. {{/release.appimage}}클래식 창은 되는데 새 창이 안 된다면 [알려 주세요](/help/get-help). 버그를 고치는 데 큰 도움이 돼요.

## 데이터 폴더를 만들 수 없다고 나와요

Portal은 인스턴스와 설정을 `%APPDATA%\PortalLauncher`에 보관하는데, 이 폴더를 만들 수 없으면 계속할 수 없어요. 메시지에 만들려고 했던 폴더가 나와요. 내 사용자 계정에 그 폴더의 쓰기 권한이 있는지 확인하세요.{{#release.dmg}} Mac에서는 그 폴더가 `~/Library/Application Support/PortalLauncher`예요.{{/release.dmg}}{{#release.appimage}} Linux에서는 `~/.local/share/PortalLauncher`예요.{{/release.appimage}}

## 2.0.1 이하 버전에서 업데이트가 실패해요

이 버전들에 들어 있는 업데이트 도구는 2.0.2 이상을 설치할 수 없어요. 설치 파일을 다운로드해서 한 번 실행하세요. [Portal 설치하기](/help/install)를 참고하세요.

## 런처 자체의 로그 찾기

Portal은 시작할 때마다 자체 로그를 남겨요. 게임 로그와는 별개예요.

```
%APPDATA%\PortalLauncher\logs\PortalLauncher-0.log
```

{{#release.dmg}}Mac에서는 `~/Library/Application Support/PortalLauncher/logs`에 있어요. {{/release.dmg}}{{#release.appimage}}Linux에서는 `~/.local/share/PortalLauncher/logs`에 있어요. {{/release.appimage}}`-0`으로 끝나는 파일이 가장 최근 실행이고, `-1`부터 `-4`까지가 그 이전 실행이에요. 파일 경로에 사용자 이름이 들어 있을 수 있으니 누군가에게 보내기 전에 한번 읽어 보세요. 그런 다음 [도움을 요청](/help/get-help)하면서 첨부하세요.

## 다시 설치하기

[설치 파일]({{release.setup.url}})을 다시 실행하면 런처 파일이 새로 설치돼요. 인스턴스와 설정은 다른 폴더에 있어서 건드리지 않아요.
