<div align="center">

# dsh-esign-track

**DSH 0.4.x용 전자서명 진행 추적, 48시간 초과 독촉 및 SHA-256 증거 봉인 검증 플러그인**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · 제로 설정

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-esign-track`(Cordis ID: `perrylink-esign-track`)은 eSignBao, Fadada, Tencent ESS의 전자서명 상태를 단일 5단계 수명 주기로 정규화하고, 48시간 초과 미서명자 독촉 목록을 생성하며, 서명 완료 계약서와 감사 로그를 `evidence-manifest.json` 기반 SHA-256 로컬 증거 패키지로 봉인·검증합니다. 대리 서명은 아키텍처 수준에서 차단됩니다.

## 주요 기능

- **3개 전자서명 플랫폼 통합 상태 머신**: 플랫폼별 필드 차이를 통일된 5단계 상태로 정규화합니다.
- **48시간 초과 미서명 독촉 레이더**: 서명자별 대기 시간을 계산해 지연 순으로 목록을 출력합니다.
- **SHA-256 증거 봉인 및 위변조 검증**: 단 1바이트의 변조도 `sha256_mismatch`로 즉시 탐지합니다.
- **무단 대리 서명 금지**: 서명·날인·폐기 인터페이스를 일절 제공하지 않습니다.

## 도구 목록

| 도구 이름 | 위험 등급 | 설명 |
| --- | --- | --- |
| `esign_list_flows` | R0 로컬 읽기 전용 | 플랫폼/상태별로 서명 흐름을 필터링하고 48시간 초과 독촉 목록을 생성합니다 |
| `esign_get_status` | R0 로컬 읽기 전용 | 단일 서명 흐름의 정규화 상태, 서명 완료 인원, 대기 시간을 조회합니다 |
| `esign_archive_evidence` | R1 로컬 쓰기 | 서명 완료 계약서와 감사 로그를 SHA-256 봉인 로컬 증거 패키지로 아카이빙합니다 |
| `esign_verify_seal` | R0 로컬 읽기 전용 | 파일별 및 전체 SHA-256을 재계산해 누락이나 변조를 검증합니다 |

## 빠른 설치

요구 사항: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-esign-track
```

## 설정

이 플러그인은 제로 설정으로 바로 사용할 수 있습니다. 외부 전자서명 플랫폼 자격 증명은 `dsh-keyseam`으로 관리하세요.

## 보안 및 데이터 경계

- **실행 격리**: `Plugin Local-Only` — 원장 조회, 독촉 집계, 증거 아카이빙 및 SHA-256 검증은 모두 로컬에서 실행되며 자격 증명은 `dsh-keyseam`에 보관됩니다.
- **종단 간 데이터 경계**: `Egress: Unknown (Host-Managed)` — 상태 요약과 독촉 목록은 DSH 호스트 정책에 따라 LLM 컨텍스트에 전달됩니다.
- **법적 경계**: 대리 서명과 날인은 영구 비활성화되어 있으며, 로컬 SHA-256 패키지는 내부 위변조 방지용으로 사법 공증 보고서를 대체하지 않습니다.

## 문서 및 라이선스

- 마켓 소개(중국어): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- 마켓 소개(영어): [docs/MARKET-en.md](docs/MARKET-en.md)
- 스크린샷 스토리보드: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: [LICENSE](LICENSE)
