<div align="center">

# dsh-esign-track

**Rastreador de firma electrónica de solo lectura, recordatorios >48 h y verificación de sellos SHA-256 para DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · Cero Configuración

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-esign-track` (Cordis ID: `perrylink-esign-track`) normaliza eSignBao, Fadada y Tencent ESS en una máquina de 5 estados (`draft → signing → completed / expired / revoked`), genera listas de seguimiento para firmantes con más de 48 horas pendientes y archiva contratos firmados con registros de auditoría en paquetes locales sellados con SHA-256 (`evidence-manifest.json`), sin firmar nunca por cuenta del usuario.

## Capacidades Principales

- **Máquina de estados unificada**: Normaliza eSignBao, Fadada y Tencent ESS en un modelo homogéneo de 5 estados.
- **Radar de atrasos >48 h**: Calcula horas de espera por firmante y prioriza los recordatorios pendientes.
- **Sellado y verificación SHA-256**: Escribe `evidence-manifest.json` de forma atómica y detecta cualquier alteración de un solo byte (`sha256_mismatch`).
- **Cero firma delegada silenciosa**: No expone herramientas de firma, sellado legal ni revocación.

## Herramientas

| Herramienta | Nivel de riesgo | Descripción |
| --- | --- | --- |
| `esign_list_flows` | R0 Solo lectura local | Filtra flujos por plataforma/estado y genera la lista de recordatorios >48 h |
| `esign_get_status` | R0 Solo lectura local | Consulta el estado normalizado, firmantes completados y horas de espera de un flujo |
| `esign_archive_evidence` | R1 Escritura local | Archiva contratos firmados y logs en un paquete local sellado con SHA-256 |
| `esign_verify_seal` | R0 Solo lectura local | Recalcula hashes SHA-256 por archivo y del paquete para detectar alteraciones o faltantes |

## Instalación Rápida

Requisitos: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-esign-track
```

## Configuración

Este plugin funciona sin configuración adicional. Gestione las credenciales de las plataformas de firma mediante `dsh-keyseam`.

## Seguridad y Límites de Datos

- **Aislamiento de ejecución**: `Plugin Local-Only` — consultas, recordatorios, archivado y verificación SHA-256 corren localmente; credenciales gestionadas vía `dsh-keyseam`.
- **Límite de datos de extremo a extremo**: `Egress: Unknown (Host-Managed)` — resúmenes de estado y listas de recordatorios entran al contexto LLM según el host DSH.
- **Límites legales**: Nunca firma ni revoca contratos; el paquete SHA-256 local apoya el control interno y no sustituye informes judiciales o notariales.

## Documentación y Licencia

- Ficha de mercado (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Guion de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: [LICENSE](LICENSE)
