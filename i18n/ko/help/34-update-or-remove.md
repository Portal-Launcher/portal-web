source: ed330f43
title: Portal 업데이트하거나 제거하기
seo: Portal Launcher 업데이트와 제거
section: 도움말과 안전
description: 버튼 한 번으로 Portal Launcher를 업데이트하고, 업데이트할 때를 정하고, Windows, Mac, Linux에서 Minecraft 세계를 잃지 않고 제거하세요.
keywords: 업데이트, 업그레이드, 새 버전, 업데이트 확인, 자동 업데이트, 제거, 삭제, 언인스톨, uninstall, portal 삭제, 재설치, 다시 설치, 세계 유지, 남은 파일, mac, 맥, appimage, linux, 휴지통
---
## 업데이트

Portal은 하루에 한 번 새 버전을 확인하고, 새 버전이 있으면 알려 줘요. 묻지 않고 설치하지는 않아요. 업데이트하면 런처만 바뀌고 인스턴스, 설정, 계정은 그대로예요.

직접 확인하려면 **Ctrl K**를 누르고 **update**를 입력한 다음 **새 Portal 버전 확인**을 고르세요. 설정이 열리면 **지금 확인**을 누르세요.

Portal이 얼마나 자주 확인할지, 완성된 버전만 받을지 미리 보기 버전도 받을지는 **설정**의 **일반**에서 정해요. [새 버전 먼저 받기](/help/beta-channel)를 참고하세요.

{{#release.dmg}}**Mac에서는** 새 버전이 나오면 Portal이 알려 주고, **설정**의 **일반**에 있는 **업데이트 확인**을 누르면 디스크 이미지를 다운로드해요. 디스크 이미지를 열고 Portal Launcher를 다시 **응용 프로그램**으로 끌어다 놓은 다음 **대치**를 고르세요. 인스턴스는 그대로 있어요.

{{/release.dmg}}{{#release.appimage}}**Linux에서는** AppImage가 스스로 업데이트돼요. Portal이 새 버전에서 바뀐 부분만 받아 같은 파일에 넣어요.

{{/release.appimage}}> **2.0.1 이하 버전에서는** 내장 업데이트 기능으로 2.0.2 이상을 설치할 수 없어요. [설치 파일을 다운로드]({{release.setup.url}})해서 한 번 실행하세요. [Portal 설치하기](/help/install)를 참고하세요.

## 제거

Windows **설정**을 열고 **앱**, **설치된 앱**으로 가세요. Portal Launcher를 찾아 **제거**를 고르세요. 그러면 프로그램, 바로 가기, 설치된 앱 목록의 항목이 지워져요.

제거해도 데이터는 그대로 남아요. 인스턴스, 세계, 설정, 계정은 그 폴더를 직접 삭제할 때까지 `%APPDATA%\PortalLauncher`에 있어요.
{{#release.dmg}}
**Mac에서는** Portal Launcher를 **응용 프로그램**에서 휴지통으로 끌어다 놓으세요. 데이터는 그 폴더를 삭제할 때까지 `~/Library/Application Support/PortalLauncher`에 남아요.
{{/release.dmg}}{{#release.appimage}}
**Linux에서는** AppImage와 메뉴 항목인 `~/.local/share/applications/io.github.portal_launcher.PortalLauncher.desktop`을 삭제하세요. 데이터는 그 폴더를 삭제할 때까지 `~/.local/share/PortalLauncher`에 남아요.
{{/release.appimage}}
## 세계 지키기

인스턴스와 그 안의 세계는 `%APPDATA%\PortalLauncher`에 있어요. 그 폴더를 삭제하기 전에 남기고 싶은 것을 복사해 두세요. 인스턴스의 세계는 그 인스턴스의 `saves` 폴더에 있어요. 다른 폴더에도 인스턴스를 두고 있다면 **설정**의 **폴더**에 그 목록이 나와요. [인스턴스와 데이터 옮기기](/help/folders)를 참고하세요.

설치 파일 대신 zip을 썼다면 따로 제거할 것 없이 압축을 푼 폴더만 삭제하면 돼요. 이 경우에도 데이터는 `%APPDATA%\PortalLauncher`에 있어요.
