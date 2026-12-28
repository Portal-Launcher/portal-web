source: 89aee778
title: Portal 설치하기
seo: Portal Launcher 설치 방법: Windows, Mac, Linux
section: 시작하기
description: Windows, macOS, Linux에 Portal Launcher를 설치하세요. 다운로드부터 첫 실행 경고, Minecraft 로그인, 첫 팩 시작까지 알려 드려요.
keywords: 다운로드, 마인크래프트 런처 다운로드, 설치, 설치 파일, 설치 방법, smartscreen, windows의 pc 보호, windows protected your pc, 추가 정보, 실행, 관리자, 관리자 권한, zip, 처음 실행, 파일 위치, appdata, 플레이 통계, 옵션, 2.0.1, mac, 맥, macos, dmg, 그래도 열기, gatekeeper, 열 수 없음, 확인할 수 없음, linux, 리눅스, appimage, chmod, steam deck, 스팀덱, fuse
---
Portal은 Windows 10과 Windows 11{{#release.dmg}}, macOS 13 이상{{/release.dmg}}{{#release.appimage}}, Linux{{/release.appimage}}에서 실행되고, 무료예요. Windows에서는 설치 파일이 관리자 권한 없이 내 계정으로 실행되고, Portal을 내 사용자 폴더에 설치해요.{{#release.dmg}} Mac은 [Mac에 설치하기](#on-a-mac)를 참고하세요.{{/release.dmg}}{{#release.appimage}} Linux는 [Linux에 설치하기](#on-linux)를 참고하세요.{{/release.appimage}}

## 다운로드하고 실행하기

1. [설치 파일을 다운로드하세요]({{release.web}}). 크기가 작고, 설치하면서 최신 Portal을 받아 와요. 모든 것을 파일 하나로 받고 싶다면 [전체 설치 파일]({{release.setup.url}})({{release.setupSize}})을 받으세요.
2. 파일을 여세요.{{^config.signed}} **Windows의 PC 보호**라는 파란 창이 뜰 수 있어요. **추가 정보**를 누른 다음 **실행**을 누르세요.{{/config.signed}}
3. **Portal 설치**를 누르거나, 먼저 **옵션**을 누르세요. 옵션에서는 다른 폴더나 버전을 고르고{{^release.asksStatistics}} 바탕 화면 바로 가기를 추가할 수 있어요{{/release.asksStatistics}}{{#release.asksStatistics}}, 바탕 화면 바로 가기를 추가하고, **플레이 통계**를 끌 수 있어요. 플레이 통계는 Portal 계정이 내 프로필에 쓰려고 보관하는 기록이에요{{/release.asksStatistics}}. 어느 쪽이든 `modrinth://`와 `curseforge://` 링크는 Portal에서 열리도록 설정돼요.
4. 설치가 끝나면 시작 메뉴에서 Portal을 찾을 수 있어요.

{{^config.signed}}> **왜 경고가 나오나요?** Portal의 설치 파일은 아직 코드 서명이 되어 있지 않고, Windows는 서명되지 않은 모든 파일에 경고를 보여 줘요. 말만 믿기보다 직접 확인하고 싶다면 [다운로드 확인하기](/help/check-your-download)를 참고하세요.{{#config.signPath}} 앞으로 어떻게 서명할지는 [코드 서명 정책](/code-signing)에 있어요.{{/config.signPath}}

{{/config.signed}}> **전체 설치 파일도 구성 요소 페이지에서 같은 내용을 물어봐요.** **Visual Studio Runtime**과 **Start Menu Shortcut**은 이미 선택되어 있어요{{#release.asksStatistics}}. **Play statistics**도 마찬가지예요{{/release.asksStatistics}}. **Shell Association**은 꺼져 있고, 켜면 팩 파일의 **연결 프로그램**에 Portal이 추가돼요. **Visual Studio Runtime** 구성 요소는 Microsoft에서 Microsoft Visual C++ 런타임을 다운로드해 Microsoft의 설치 프로그램을 실행하는데, 이 프로그램이 관리자 권한을 요청할 수 있어요. 전체 설치 파일에서 관리자 권한을 요청하는 건 이것뿐이에요.

{{#release.dmg}}## Mac에 설치하기

Portal은 macOS 13 Ventura 이상에서, Apple 실리콘 Mac과 Intel Mac 모두에서 실행돼요. 앱 하나로 둘 다 지원해요.

1. [디스크 이미지를 다운로드]({{release.dmg.url}})({{release.dmgSize}})해서 여세요.
2. **Portal Launcher**를 **응용 프로그램**으로 끌어다 놓으세요.
3. **응용 프로그램**에서 Portal을 여세요. 처음에는 macOS가 Portal에 악성 코드가 없는지 확인할 수 없다고 해요. Portal이 아직 Apple의 공증을 받지 않았기 때문이에요. **완료**를 누르세요.
4. **시스템 설정**의 **개인정보 보호 및 보안**을 여세요. 아래쪽에 있는 Portal Launcher 안내 옆의 **그래도 열기**를 누르고, 암호나 Touch ID로 확인하세요. 그다음부터는 Portal이 다른 앱처럼 열려요.

macOS 13과 14에서는 더 짧은 방법이 있어요. **응용 프로그램**에서 Portal Launcher를 Control-클릭하고 **열기**를 고른 다음, 다시 **열기**를 누르세요.

> **왜 경고가 나오나요?** Apple은 유료 Apple 개발자 계정으로 서명하고 Apple에 보내 검사를 받은 앱만 경고 없이 열리게 해요. Portal의 Mac 앱은 아직 이 과정을 거치지 않았어요. 말만 믿기보다 직접 확인하고 싶다면 [다운로드 확인하기](/help/check-your-download)를 참고하세요.

{{/release.dmg}}{{#release.appimage}}## Linux에 설치하기

Linux용 Portal은 Steam Deck을 포함한 64비트 x86 PC용 AppImage 하나예요. 필요한 것이 모두 들어 있어서 대부분의 배포판에서 따로 설치하는 것 없이 실행돼요.

1. [AppImage를 다운로드하세요]({{release.appimage.url}})({{release.appimageSize}}).
2. 프로그램으로 실행할 수 있게 하세요. 파일 관리자에서 파일의 **속성**을 열고 **프로그램처럼 파일 실행 허용**을 켜거나(데스크톱마다 표현이 달라요), 터미널에서 `chmod +x {{release.appimage.name}}`을 실행하세요.
3. 파일을 여세요. 처음 열면 Portal이 아이콘과 함께 프로그램 메뉴에 등록돼요. `modrinth://`와 `curseforge://` 링크도 이미 다른 앱에 연결되어 있지 않다면 Portal에서 열려요. 파일은 원하는 곳에 두세요. 파일을 옮기면 메뉴 항목도 따라가고, 새 버전이 나오면 Portal이 바로 이 파일을 업데이트해요.

AppImageLauncher나 Gear Lever를 쓴다면 메뉴 항목은 그쪽에서 만들고, Portal은 그 항목을 건드리지 않아요. Portal을 메뉴에서 빼려면 `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`을 삭제하세요. 한번 지우면 다시 생기지 않아요.

실행되지 않으면 터미널에서 실행해서 이유를 확인하세요. 일부 오래된 배포판에서는 AppImage에 FUSE가 필요해요. 배포판에 따라 `fuse` 또는 `libfuse2`라는 패키지를 설치하거나, `--appimage-extract-and-run`으로 실행하세요.

{{/release.appimage}}## 처음 시작할 때

![초기 설정의 첫 화면. 한쪽 구석에 언어 선택, 다른 쪽에 설정 건너뛰기, 가운데에 포털 속으로 버튼이 있어요.](setup)

Portal을 처음 열면 몇 가지를 물어봐요.

- **Minecraft 계정.** 브라우저에 열리는 Microsoft 페이지에서 Portal이 보여 주는 짧은 코드로 로그인해요. Portal은 비밀번호를 볼 수 없어요. 나중으로 미뤄도 되지만, Minecraft: Java Edition을 소유한 계정으로 로그인하기 전까지는 게임이 시작되지 않아요. [Minecraft 계정](/help/minecraft-accounts)을 참고하세요.
- **기존 인스턴스.** 다른 런처가 설치되어 있으면 Portal이 그 인스턴스를 복사해 올지 물어봐요. [다른 런처에서 옮겨 오기](/help/move-in)를 참고하세요.
- **화면 모양.** 어두운 테마, 밝은 테마, Windows 설정 따르기 중에서 고르고, 강조 색도 골라요. 둘 다 나중에 설정에서 바꿀 수 있어요.
- **성능.** Portal이 PC 사양에 맞춰 메모리와 Java를 설정해요. 맞지 않는 값이 있으면 바꾸세요.
- **첫 인스턴스.** 기본 Minecraft나 인기 있는 모드팩을 고르거나 건너뛰세요.

## 파일 위치

| 항목 | 위치 |
|---|---|
| 런처 | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| 인스턴스, 세계, 설정, 계정 | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Mac: 인스턴스, 세계, 설정, 계정 | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Linux: 인스턴스, 세계, 설정, 계정 | `~/.local/share/PortalLauncher` |
{{/release.appimage}}
Windows에서는 두 경로 중 하나를 파일 탐색기 주소 표시줄에 붙여 넣으면 열려요. 인스턴스를 다른 드라이브에 두려면 [인스턴스와 데이터 옮기기](/help/folders)를 참고하세요.

## 설치 파일 없이 쓰기

대신 [zip을 다운로드]({{release.zip.url}})해서 아무 곳에나 압축을 풀고 `portallauncher.exe`를 실행하세요. 시작 메뉴에는 아무것도 추가되지 않아요. 인스턴스와 설정은 설치 파일을 쓸 때와 똑같이 `%APPDATA%\PortalLauncher`에 저장돼요.

## 2.0.1 이하 버전을 쓰고 있다면

이 버전들에 들어 있는 업데이트 도구는 런처 파일 이름이 바뀌었기 때문에 2.0.2 이상을 설치할 수 없어요. 위에서 설치 파일을 다운로드해 한 번 실행하세요. 예전에 설치한 Portal을 대체하고, 처음 시작할 때 예전 폴더에서 인스턴스와 계정을 가져올지 물어봐요. 예전 폴더는 그대로 남아요.
