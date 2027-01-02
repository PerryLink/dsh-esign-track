<div align="center">

# dsh-esign-track

**Rastreador de assinatura eletrônica somente leitura, lembretes >48 h e verificação de selos SHA-256 para DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Plugin Local-Only · Zero Configuração

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-esign-track` (Cordis ID: `perrylink-esign-track`) normaliza eSignBao, Fadada e Tencent ESS em um ciclo de 5 estados (`draft → signing → completed / expired / revoked`), lista signatários pendentes há mais de 48 horas e arquiva contratos assinados com logs de auditoria em pacotes locais selados com SHA-256 (`evidence-manifest.json`), sem jamais assinar em nome do usuário.

## Principais Recursos

- **Máquina de estados unificada**: Unifica eSignBao, Fadada e Tencent ESS em um único modelo de 5 estados.
- **Radar de atrasos >48 h**: Calcula horas de espera por signatário e ordena os lembretes pendentes.
- **Selagem e verificação SHA-256**: Grava `evidence-manifest.json` atomicamente e acusa qualquer alteração de um único byte (`sha256_mismatch`).
- **Zero assinatura silenciosa**: Não oferece ferramentas de assinatura, carimbo ou revogação.

## Ferramentas

| Ferramenta | Nível de risco | Descrição |
| --- | --- | --- |
| `esign_list_flows` | R0 Somente leitura local | Filtra fluxos por provedor/status e gera a lista de lembretes >48 h |
| `esign_get_status` | R0 Somente leitura local | Consulta o status normalizado, progresso dos signatários e tempo de espera de um fluxo |
| `esign_archive_evidence` | R1 Gravação local | Arquiva contratos assinados e logs em um pacote local selado com SHA-256 |
| `esign_verify_seal` | R0 Somente leitura local | Recalcula hashes SHA-256 por arquivo e do pacote para detectar ausências ou adulterações |

## Instalação Rápida

Requisitos: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-esign-track
```

## Configuração

Este plugin é de configuração zero. Gerencie credenciais das plataformas de assinatura via `dsh-keyseam`.

## Segurança e Limites de Dados

- **Isolamento de execução**: `Plugin Local-Only` — consultas, lembretes, arquivamento e verificação SHA-256 ocorrem localmente; credenciais ficam no `dsh-keyseam`.
- **Limite de dados ponta a ponta**: `Egress: Unknown (Host-Managed)` — resumos de status e lembretes entram no contexto do LLM conforme o host DSH.
- **Limites legais**: Nunca assina nem revoga contratos; o pacote SHA-256 local apoia o controle interno e não substitui certidões judiciais ou cartoriais.

## Documentação e Licença

- Ficha de mercado (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Roteiro de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licença: [LICENSE](LICENSE)
