source: 73dd74cf
title: Portal이 보내는 것과 받는 곳
seo: Portal Launcher가 보내는 것과 받는 곳
section: 도움말과 안전
description: 런처가 연결하는 모든 곳, 각각에 알려 주는 것, 친구에게 보이는 것, 그리고 선택 기능을 끄는 방법이에요.
keywords: 개인정보, 개인정보 보호, 텔레메트리, telemetry, 추적, 트래킹, 분석, 데이터 수집, 네트워크, 호스트, 방화벽, 연결하는 서버, 스파이웨어, 접속 상태, 친구에게 보이는 것, 토큰, 비밀번호, cloudflare, 오픈 소스
---
Portal에는 광고도, 외부 분석 도구도 없어요.{{^accounts}} 내가 무엇을 누르는지 세거나 Portal 제작자에게 보고하는 건 없어요.{{/accounts}}{{#accounts}} [Portal 계정](/help/portal-account)이 없으면 내가 하는 일을 세거나 Portal 제작자에게 보고하는 건 없어요. 계정이 있으면 플레이 통계를 끌 때까지 계정과 함께 보관돼요. 그게 무슨 뜻인지는 [Portal 계정 서비스](#the-portal-account-service)에 있어요.{{/accounts}}

Portal은 할 일을 하려고 다른 컴퓨터와 통신해요. 그리고 따로 묻지 않고 다른 사람에게 공유되는 게 하나 있어요. Modrinth에 로그인하면 Modrinth 친구가 Portal이 열려 있다는 것과 지금 플레이 중인 인스턴스 이름을 볼 수 있어요. 끄는 방법은 [친구에게 보이는 것](#what-your-friends-can-see)에 있어요.

아래 표는 런처가 연결하는 모든 곳이에요.

## Portal이 열려 있을 때는 항상

| 대상 | 주소 | 용도 |
|---|---|---|
| Prism Launcher 서버 | `meta.prismlauncher.org` | Minecraft, 모드 로더, Java 버전 목록이에요. |
| Prism Launcher 서버 | `i18n.prismlauncher.org` | Portal이 시작할 때마다 받는 번역 목록이에요. |
| GitHub | `api.github.com`, `github.com` | Portal 새 버전 확인과 다운로드예요. |
| Modrinth | `api.modrinth.com`, `cdn.modrinth.com` | 모드와 팩 검색과 다운로드, 그리고 내 모드 중 업데이트가 있는 게 무엇인지 묻는 데 써요. |
| CurseForge | `api.curseforge.com`, `edge.forgecdn.net`, `mediafilez.forgecdn.net` | CurseForge에서 같은 일을 해요. |
{{#accounts}}| Portal | `api.portallauncher.com` | 탐색을 열 때 보이는 그날의 탐색 첫 페이지예요. 모두에게 똑같은 하나의 목록이에요. 런처는 누가 묻는지 말하지 않아요. |
{{/accounts}}| 프로젝트 이미지를 호스팅하는 곳 | 어떤 주소든 | 탐색의 프로젝트 페이지에는 만든 사람이 쓴 설명이 나와요. 그 안의 이미지는 만든 사람이 올려 둔 곳에서, 동영상은 YouTube나 Vimeo에서 불러와요. |

업데이트를 묻는다는 건 내가 가진 모드 파일이 무엇인지 Modrinth와 CurseForge에 알려 준다는 뜻이에요. 시작할 때의 확인은 **설정**의 **모드와 팩**에서, Portal 자체의 업데이트 확인은 **일반**에서 끌 수 있어요.

## 로그인하고 플레이할 때

| 대상 | 주소 | 용도 |
|---|---|---|
| Microsoft | `login.microsoftonline.com`, `user.auth.xboxlive.com`, `xsts.auth.xboxlive.com` | 로그인이에요. 코드는 브라우저에서 `microsoft.com/link`에 입력해요. |
| Mojang | `api.minecraftservices.com`, `sessionserver.mojang.com`, `textures.minecraft.net` | 계정에 게임이 있는지, 플레이어 이름, 스킨과 망토, Minecraft 프로필이 만들어진 날을 확인해요. 플레이어를 이름으로 찾거나 프로필을 열 때는 그 플레이어의 Minecraft ID, 이름, 스킨, 망토를 확인해요. |
| Mojang | `piston-meta.mojang.com`, `resources.download.minecraft.net`, `libraries.minecraft.net`, `s3.amazonaws.com` | 게임과 게임에 필요한 Java를 다운로드해요. 마지막 주소에는 아주 오래된 버전의 소리와 언어 파일이 있어요. |
| 버전 목록에 적힌 다운로드 서버 | 여러 곳 | 모드 로더는 만든 곳의 서버에서 받아요. Eclipse Temurin이나 Azul Zulu에서 직접 고른 Java도 마찬가지예요. |
| Prism Launcher 서버 | `files.prismlauncher.org` | 오래된 Forge 라이브러리예요. Minecraft 1.5.2 이하에서만 써요. |
| 서버 목록에 있는 서버 | 각 서버의 주소 | 게임과 똑같이 서버가 켜져 있는지 보여 주려고 연결해요. |

Minecraft가 실행되면 게임과 모드는 들어가는 서버처럼 각자 연결을 해요. 그건 Portal의 연결이 아니에요.

## 기능을 쓸 때만

| 대상 | 주소 | 언제 |
|---|---|---|
| Modrinth | `api.modrinth.com`, `shared-instances.modrinth.com` | Modrinth에 로그인했을 때: 친구 목록, 누가 온라인인지 전하는 실시간 연결, 공유 팩이에요. |
| 팩 파일에 적힌 주소 | 대개 `cdn.modrinth.com` | `.mrpack` 파일에는 각 파일을 어디서 받을지 적혀 있어요. Modrinth에서 오지 않은 팩 파일에는 다른 주소가 적혀 있을 수 있어요. |
| 로그 공유 사이트 | 다른 곳을 고르지 않았다면 `api.mclo.gs` | 로그에서 **업로드**를 누르고, Portal이 물어본 다음에만 연결해요. **설정**의 **네트워크**에서 0x0.st, hst.sh, paste.gg로 바꿀 수 있어요. |
| 내가 입력한 주소 | 그 주소 | 링크로 스킨을 추가하거나 링크로 인스턴스를 만들 때예요. |
| Modrinth | `api.modrinth.com` | 인스턴스에 [런타임 부스트](/help/runtime-boost)가 켜져 있을 때: 맞는 성능 모드를 묻고 다운로드해요. |
| 내 PC의 Discord | 주소 없음 | **Discord에 플레이 중임을 표시**를 켰을 때만이에요. Portal은 Discord 서버가 아니라 내 PC의 Discord 앱과 통신해요. |
{{#config.googleDrive}}| Google | `accounts.google.com`, `oauth2.googleapis.com`, `www.googleapis.com` | Google Drive를 연결했을 때: 로그인하고, 공유하는 세계를 거기에 보관해요. 친구의 Drive에서 공유 세계를 받아 올 때도 연결해요. |
{{/config.googleDrive}}| Mojang | `launchercontent.mojang.com` | 처음 설정할 때: Mojang 패치 노트에서 최신 Minecraft 버전 이미지를 가져와요. |
| Microsoft | `aka.ms` | 설정할 때 **Visual Studio Runtime**을 선택했다면: 설치 프로그램이 Microsoft의 Visual C++ 런타임을 다운로드해요. |

[클래식 창](/help/find-your-way#the-classic-window)에는 기본 창에 없는 기능이 몇 가지 있어요. 거기서 그 기능을 쓰면 Portal은 스크린샷을 올리려고 Imgur(`api.imgur.com`)에도 연결하고, 팩을 둘러보고 설치하려고 Feed The Beast, ATLauncher, Technic(`api.feed-the-beast.com`, `dist.creeper.host`, `api.atlauncher.com`, `download.nodecdn.net`, `api.technicpack.net`)에도 연결해요.

## 친구에게 보이는 것

Modrinth에 로그인했을 때 해당돼요. Modrinth에 로그인하지 않았다면 아무에게도 아무것도 보이지 않아요.

- **Portal이 열려 있다는 것.** 로그인해 있는 동안 항상 보여요.
- **플레이 중인 인스턴스 이름.** 기본으로 켜져 있어요. **설정**의 **공유 및 개인정보 보호**에서 **플레이 중인 게임**을 끄세요. 그러면 친구에게는 내가 온라인이라는 것만 보여요.

아예 보이지 않으려면 친구 페이지나 **설정**의 **계정**에서 Modrinth에서 로그아웃하세요.

## Portal이 게임에 더하는 것

플레이할 때 Portal은 Minecraft에 작은 자체 도우미를 붙여요. 멀티플레이 게임의 플레이어 목록을 읽어서, 친구 페이지에 만난 사람들을 보여 줄 수 있게 해요. 이 목록은 내 PC에서만 읽고, 따로 연결을 열지 않아요.{{#accounts}}

플레이 통계가 켜져 있는 동안에는 두 번째 도우미가 플레이 중인 서버에 내 통계를 물어요. 게임의 통계 화면과 같은 방식이고, 들어간 지 1분쯤 뒤와 그 뒤 2시간마다 물어요. 그 서버 말고는 아무 데도 연결하지 않아요. [플레이 통계](/help/play-statistics#on-servers)를 참고하세요.{{/accounts}}

## 내 Microsoft 계정

Portal은 비밀번호를 절대 보지 않아요. 브라우저에서 Microsoft 공식 페이지로 로그인하면 Microsoft가 Portal에 토큰을 건네요. 토큰은 내 PC의 런처 데이터 폴더에 보관돼요.

## 내 Modrinth 계정

이것도 브라우저에서 로그인해요. 토큰은 데이터 폴더의 `portallauncher.cfg`에 보관되고, Modrinth 공식 서버로만 보내요.

## Portal이 연결하는 곳 바꾸기

**설정**의 **네트워크**에는 프록시 설정이 있고, 버전 목록 서버, 게임 에셋 서버, 로그를 올릴 곳을 바꿀 수 있어요. 바꾸는 이유를 알지 못한다면 서버 주소는 그대로 두세요.
{{#accounts}}

## Portal 계정 서비스

[Portal 계정](/help/portal-account)은 `api.portallauncher.com`에 있는 Portal 자체 서비스에 있어요. Cloudflare에서 운영돼요. 이 서비스에 전달되는 것과 서비스가 보관하는 것은 다음과 같아요.

| 항목 | 자세한 내용 |
|---|---|
| 내가 누구인지 | Minecraft ID와 이름이에요. 비밀번호와 이메일 주소는 없어요. 런처에서는 Microsoft와 Minecraft 로그인 정보가 절대 Portal로 가지 않아요. 웹사이트에 Microsoft로 로그인하면 Microsoft가 Xbox Live에서만 쓸 수 있는 로그인 정보를 Portal에 줘요. Portal은 이걸 Minecraft ID를 알아내는 데 한 번만 쓰고, 보관하지 않아요. |
| 하루 한 번 확인 | 하루에 한 번 런처가 어떤 운영 체제와 어떤 Portal 버전인지 알려요. Portal은 여기서 이름이 붙지 않은 일별 합계를 보관해요. 활성 계정과 새 계정, 운영 체제, 런처 버전이에요. {{^release.asksHelp}}플레이 통계를 보관한다면{{/release.asksHelp}}{{#release.asksHelp}}Portal 개선에 참여하기를 켰다면{{/release.asksHelp}} Portal 버전과 접속한 국가도 함께 보관돼요. |
| 로그인한 기기 | 런처가 기기마다 붙인 이름과 마지막으로 쓴 때예요. 로그인 토큰은 해시로만 저장해요. IP 주소는 저장하지 않아요. |
| 친구 | 친구, 요청, 차단 목록이에요. 초대는 30분, 팩 초대는 7일 동안 보관해요. |
| 친구에게 보이는 것 | **Show friends what I'm doing**(친구에게 내 활동 보여 주기)를 끄지 않았다면, 내가 온라인인지와 무엇을 플레이하는지예요. |
| 열린 세계 | 세계가 열려 있다는 것과 누가 들어오는지예요. 열려 있는 동안에만 보관해요. Portal은 그 세계의 주소를 갖고 있지 않고, 게임 자체는 Portal을 거치지 않아요. |
{{#config.sharedWorlds}}| 함께 이어 가는 세계 | 세계의 이름과 Minecraft 버전, 누가 참가하거나 이어서 플레이할 수 있는지, 누가 열고 있는지, 최근 저장 200번을 누가 언제 했는지예요. 어느 PC에 사본이 있는지는 무작위 단어로 보관해요. 세계 자체는 절대 보관하지 않아요. [세계를 함께 이어 가기](/help/shared-worlds)를 참고하세요. |
{{/config.sharedWorlds}}| 동기화하는 것 | PC 사이에서 똑같이 맞춰 두기로 고른 설정과 목록이에요. |
| Modrinth | 연결했다면 Modrinth ID와 이름이에요. 로그인 정보는 누구의 계정인지 Modrinth에 한 번 묻는 데만 쓰고, 보관하지 않아요. 제작자 배지를 신청하면 Portal은 내가 Modrinth에 올린 것 중 모두가 볼 수 있는 것과 그것이 얼마나 다운로드됐는지를 살펴봐요. |
| 리뷰 | 내 답변, 쓴 글, 누가 읽을 수 있는지, 그때까지 플레이한 시간과 버전이에요. 아무도 읽을 수 없는 답변도 평점에 들어가기 때문에 보관해요. 도움이 됐다고 표시하거나 신고한 리뷰도 보관하지만, 다른 사람에게는 보이지 않아요. |
| 팔로우하는 제작자 | 내 모든 PC에서 똑같도록 보관하는 목록이에요. |
| 내 프로필 | 내가 쓴 것(소개, 활동명, 성별 대명사, 지역, 좋아하는 활동), 항목마다 누가 볼 수 있는지, 내 [배지](/help/badges)와 그중 보여 주는 것, Portal이 본 이름, 망토, 스킨, Minecraft 프로필이 만들어진 날(런처가 Minecraft에 물어봐요), 그리고 친구에게 보여 줄 요약이에요. 요약에는 해마다의 전체 플레이 시간, 첫 순간, 가장 많이 하는 것, 가장 많이 플레이하는 팩이 들어가요. 요약은 나 말고 다른 사람이 내 페이지를 볼 수 있는 동안에만, 많아야 사흘에 한 번 보내고, 자리를 얼마나 비웠는지는 절대 담지 않아요. [내 프로필](/help/your-profile)을 참고하세요. |
| 연결한 계정 | 프로필에 쓰려고 직접 연결했을 때만 저장해요. 사이트, 그곳에서 쓰는 이름, 사이트가 나를 알아보는 번호예요. Discord를 연결하면 거기에 연결해 둔 확인된 계정도 포함돼요. 로그인은 누구의 계정인지 물어보는 데 한 번만 쓰고 보관하지 않아요. |
| 전체 플레이 기록 | 플레이 통계가 켜져 있는 동안, 아무것도 동기화하지 않아도 보관해요. 달마다, 인스턴스마다 플레이한 시간, 세계마다의 시간과 카운터, 첫 순간, 그리고 PC마다 합계 두 가지(키보드 앞에 있던 시간과 자리를 비운 시간)예요. 여러 PC에서 플레이해도 전체 플레이 시간이 맞도록 해 줘요. 다른 플레이어는 볼 수 없고, 통계를 삭제하면 함께 사라져요. |
| 사람 | 내가 팔로우하는 사람과 나를 팔로우하는 사람이에요. |
| 프로필의 스킨 | 어떤 스킨을 어느 날부터 입었는지(스킨을 누군가에게 공개하는 동안에만 기록해요), 그리고 내가 추가한 예전 스킨이에요. Portal은 Mojang이 그 그림에 붙인 이름만 보관하고, 그림 자체는 절대 보관하지 않아요. |
| 방명록 | 내가 쓴 글과 내 페이지에 있는 글, 그 날짜와 쓴 사람이에요. |
| 같이 할 사람? | 내가 같이 할 사람을 찾고 있다는 것, 어떤 팩인지, 누가 같이 하는지예요. 길어야 12시간 동안 보관해요. |
| 신고 | 누군가 쓴 글이나 스킨을 신고했다면 무엇이었는지, 이유, 그리고 내가 신고했다는 사실이에요. 상대에게는 알리지 않아요. |
{{^release.asksHelp}}| 플레이 통계 | 새 계정에서는 끌 때까지 켜져 있어요. 세션마다 언제 얼마나 플레이했는지, 팩과 그 모드, 어떻게 끝났는지, 들어간 공개 서버와 함께 플레이한 친구, 세계와 서버에서 Minecraft가 직접 센 수치, 쓰는 Portal 기능, 어떤 PC인지예요. 게임이 시작되는 데 걸린 시간, 게임에 준 메모리와 Java, 찍은 스크린샷 수, 세션에 함께 있던 다른 사람 수도 있어요. 인스턴스마다 Minecraft 버전, 로더, 모드, 리소스 팩과 셰이더 팩 수, 켜 둔 셰이더예요. 크래시라면 종료 코드, 크래시 리포트가 지목한 모드, 해결 방법이 통했는지예요. 세계 이름, 시드, 좌표, 채팅은 절대 보관하지 않아요. [플레이 통계](/help/play-statistics)를 참고하세요. |
{{/release.asksHelp}}{{#release.asksHelp}}| 플레이 통계 | 새 계정에서는 끌 때까지 켜져 있어요. 세션마다 언제 얼마나 플레이했는지, 팩과 그 모드, 들어간 공개 서버와 함께 플레이한 친구, 세계와 서버에서 Minecraft가 직접 센 수치예요. 게임이 시작되는 데 걸린 시간과 찍은 스크린샷 수도 있어요. 인스턴스마다 Minecraft 버전, 로더, 모드, 리소스 팩과 셰이더 팩 수, 켜 둔 셰이더예요. 세계 이름, 시드, 좌표, 채팅은 절대 보관하지 않아요. [플레이 통계](/help/play-statistics)를 참고하세요. |
| Portal 개선에 도움이 되는 것 | 처음 설정할 때나 설정에서 돕겠다고 한 뒤에만 보내요. Portal 기능을 하루에 몇 번 쓰는지, 어떤 PC인지(프로세서와 그래픽 카드 이름, 게임이 어느 그래픽 카드로 돌아갔는지, 시스템, 메모리, 프로세서 코어, 화면, 게임에 준 메모리와 Java), 처음으로 인스턴스가 생기고 플레이를 누르고 게임이 뜬 때가 각각 언제인지, 뜨지 않았다면 무엇이 막았는지, 게임을 시작할 때마다 어떻게 됐고 얼마나 걸렸는지, 플레이하는 동안 PC나 Portal이 꺼졌는지, 서버의 수치가 집계됐는지, 세션이 각각 어떻게 끝났는지예요. 크래시라면 언제였는지, Minecraft 버전, 로더, 종료 코드, 크래시 리포트가 지목한 모드, 해결 방법이 통했는지예요. PC 정보는 로그인할 때와 바뀔 때 보내요. 이름만 따로 끌 수도 있어요. Portal이 이걸 묻기 전에 만든 계정에는 이것과 통계를 함께 맡는 스위치가 하나뿐이었고, 그 스위치가 켜져 있었다면 돕겠다고 한 것으로 봐요. 파일, 로그, 채팅은 절대 보내지 않고, 일련번호나 PC 이름도 절대 보내지 않아요. |
{{/release.asksHelp}}
서로의 세계에 들어가는 친구들은 직접 연결되므로 서로의 IP 주소를 볼 수 있어요. 직접 연결할 수 없으면 런처가 Cloudflare가 운영하는 릴레이를 쓸 수 있어요.

Portal의 관리자는 한 명으로, Portal을 만드는 사람이에요. 관리자는 이름, 누가 온라인인지, 무엇을 플레이하는지, 어떤 세계가 열려 있는지, 각 플레이어의 통계를 볼 수 있어요. 사람을 검색하는 것, 그 사람의 계정을 여는 것, 통계를 보는 것은 각각 로그에 기록돼요.

이 모든 것을 직접 보고, 다운로드하고, 삭제할 수 있어요. [계정 데이터 다운로드하거나 삭제하기](/help/account-data)를 참고하세요.
{{/accounts}}

## 이 웹사이트

웹사이트에는 추적 도구가 없어요. 글꼴, 이미지, 소리는 사이트 자체에서 불러와요. 고른 색과 테마는 내 브라우저에만 기억되고, 다른 곳에는 남지 않아요.{{#accounts}} 웹사이트에 로그인하면 그 로그인을 위한 쿠키 하나를 보관하는데, 페이지 자체의 스크립트는 이 쿠키를 읽을 수 없어요. 언어를 고르면 그 언어를 위한 쿠키가 하나 더 생겨요.{{/accounts}}{{^accounts}} 쿠키는 고른 언어를 담는 것 하나뿐이고, 언어를 골랐을 때만 생겨요.{{/accounts}} 자세한 내용은 [개인정보 보호 페이지](/privacy)에 있어요.

## 코드 읽기

Portal은 GPL-3.0 오픈 소스예요. 위의 모든 내용은 [소스 코드](https://github.com/{{config.repo}})에서 확인할 수 있어요.
