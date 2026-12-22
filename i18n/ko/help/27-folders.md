source: 6d304df0
title: 인스턴스와 데이터 옮기기
seo: Portal Launcher 데이터를 다른 드라이브로 옮기기
section: 나만의 설정
description: 인스턴스를 다른 드라이브에 두고, Portal이 모든 걸 어디에 저장하는지 찾고, 데이터를 옆에 두고 Portal을 실행하세요.
keywords: 인스턴스 옮기기, 다른 드라이브, d 드라이브, 두 번째 드라이브, 외장 드라이브, 외장 하드, usb, 인스턴스 폴더, 데이터 폴더, appdata, 파일 위치, 내 파일 어디, 포터블, portable, portable.txt, 위치 변경, c 드라이브 용량 부족, onedrive, 원드라이브
---
Portal에는 두 가지가 있어요. 런처 자체와 내 데이터예요. 내 데이터는 세계와 모드가 들어 있는 인스턴스, 그리고 설정과 계정이에요.

| 항목 | 처음 위치 |
|---|---|
| 런처 | `%LOCALAPPDATA%\Programs\PortalLauncher` |
| 내 데이터 | `%APPDATA%\PortalLauncher` |
{{#release.dmg}}| Mac에서: 런처 | `/Applications/Portal Launcher.app` |
| Mac에서: 내 데이터 | `~/Library/Application Support/PortalLauncher` |
{{/release.dmg}}{{#release.appimage}}| Linux에서: 런처 | AppImage를 둔 곳 |
| Linux에서: 내 데이터 | `~/.local/share/PortalLauncher` |
{{/release.appimage}}| 인스턴스 | 내 데이터 안의 `instances` 폴더 |

Windows에서는 파일 탐색기의 주소 표시줄에 경로를 붙여 넣으면 열려요.{{#release.dmg}} Mac에서는 Finder에서 **Shift Command G**를 누르고 붙여 넣으세요.{{/release.dmg}} 인스턴스 메뉴의 **폴더 열기**를 누르면 그 인스턴스로 바로 가요.

## 인스턴스를 다른 드라이브에 두기

용량을 크게 차지하는 건 인스턴스이고, Portal은 여러 곳에서 인스턴스를 읽을 수 있어요.

1. **설정**을 열고 **폴더**로 가세요.
2. **인스턴스 폴더** 옆의 **폴더 추가**를 누르고 다른 드라이브의 폴더를 고르세요.
3. 새 폴더에서 **기본으로 지정**을 고르세요. 이제부터 새 인스턴스는 그곳에 만들어져요.

추가한 폴더에 이미 있던 인스턴스는 라이브러리에 나타나요.

## 이미 있는 인스턴스 옮기기

Portal에는 이걸 하는 버튼이 없어요. 인스턴스는 Minecraft 사본이 든 폴더 하나라서, 그 폴더를 옮기면 돼요.

1. Portal을 닫으세요.
2. 파일 탐색기에서 인스턴스 폴더를 예전 인스턴스 폴더에서 새 인스턴스 폴더로 옮기세요.
3. Portal을 시작하세요. 인스턴스가 전처럼 라이브러리에 있어요.

두 폴더 모두 **인스턴스 폴더** 목록에 있어야 해요. 폴더를 직접 옮기고 싶지 않다면, 인스턴스를 **Portal zip**으로 [내보내고](/help/export-and-import), 새 폴더를 기본으로 지정한 뒤 다시 가져오세요.

> 나머지와 다른 드라이브에 있는 인스턴스는 모드를 공유하지 않고 전체 사본을 가지고 있어서 공간을 더 차지해요. OneDrive 안의 폴더도 마찬가지예요. [디스크 공간](/help/disk-space)을 참고하세요.

## 연결되지 않은 드라이브

Portal이 인스턴스 폴더에 접근할 수 없으면 **설정**의 **폴더**에 그렇게 나와요. 드라이브를 연결하면 그 인스턴스들이 돌아와요. 그동안 잊히는 건 없어요.

## 목록에서 폴더 빼기

목록의 폴더는 각각 Portal에서 뺄 수 있어요. 그 폴더의 인스턴스는 라이브러리에서 사라지고, 파일은 디스크에 그대로 남아요.

## 다른 폴더들

같은 페이지에서 몇 가지가 더 어디로 갈지 정해요.

| 폴더 | 들어 있는 것 |
|---|---|
| **모드 폴더** | 모드 파일을 함께 두는 곳이에요. 모드를 [직접 받아 와야 할 때](/help/download-by-hand) Portal이 여기를 찾아봐요. |
| **아이콘 폴더** | 직접 추가한 인스턴스 아이콘이에요. |
| **Java 폴더** | Portal이 다운로드한 Java 버전이에요. |
| **스킨 폴더** | 옷장에 있는 스킨이에요. |

드라이브 문자로 시작하지 않는 경로(Mac이나 Linux에서는 `/`로 시작하지 않는 경로)는 Portal 데이터 폴더 안에 있어요.

## 모두 옮기거나, 드라이브에 Portal 들고 다니기

Portal은 시작할 때마다 데이터가 어디 있는지 정해요. 아래 중 처음으로 해당하는 것을 써요.

1. 명령줄로 지정한 폴더: `portallauncher.exe --dir D:\PortalData`
2. 환경 변수 `PORTALLAUNCHER_DATA_DIR`에 적힌 폴더
3. `portallauncher.exe` 옆에 있는 `UserData` 폴더
4. `portallauncher.exe` 옆에 `portable.txt` 파일이 있으면 런처 자체 폴더
5. `%APPDATA%\PortalLauncher`{{#release.dmg}}, Mac에서는 `~/Library/Application Support/PortalLauncher`{{/release.dmg}}{{#release.appimage}}, Linux에서는 `~/.local/share/PortalLauncher`{{/release.appimage}}

{{#release.dmg}}Mac에서는 처음 두 가지만 적용돼요. {{/release.dmg}}{{#release.appimage}}Linux에서는 AppImage도 `--dir`과 환경 변수를 똑같이 받아요. `PortalLauncher-Linux-x86_64.AppImage --dir ~/PortalData`{{/release.appimage}}

드라이브에 Portal을 들고 다니려면 [zip을 다운로드](/download)해서 드라이브에 압축을 풀고, 처음 시작하기 전에 `portallauncher.exe` 옆에 `portable.txt`라는 빈 파일을 만드세요. 그러면 Portal이 쓰는 모든 것이 그 폴더 안에 남아요.

이미 있는 데이터를 옮기려면 Portal을 닫고, `%APPDATA%\PortalLauncher`의 내용을 새 위치로 복사한 다음, 위의 방법 중 하나로 Portal을 시작하세요. 새 위치에서 인스턴스를 확인할 때까지 예전 폴더는 남겨 두세요.

## 무언가를 삭제하기 전에

세계는 인스턴스 안에 있어요. 정확한 위치는 [세계와 백업](/help/worlds-and-backups)에, 제거하면 무엇이 남는지는 [Portal 업데이트하거나 제거하기](/help/update-or-remove)에 있어요.
