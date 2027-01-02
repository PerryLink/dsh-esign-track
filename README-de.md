<div align="center">

# dsh-esign-track

**Nur-Lese-Tracker für E-Signaturen, >48h-Erinnerungen und SHA-256-Nachweisprüfung für DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Plugin Local-Only · Zero-Config

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

`dsh-esign-track` (Cordis ID: `perrylink-esign-track`) normalisiert eSignBao, Fadada und Tencent ESS in ein einheitliches 5-Status-Modell (`draft → signing → completed / expired / revoked`), meldet Unterzeichner mit über 48 Stunden Wartezeit und archiviert signierte Verträge samt Audit-Logs in SHA-256-versiegelten lokalen Nachweispaketen (`evidence-manifest.json`) — ohne jemals stillschweigend stellvertretend zu signieren.

## Kernfunktionen

- **Einheitliche Zustandsmaschine**: Vereinheitlicht eSignBao, Fadada und Tencent ESS auf 5 Standardzustände.
- **>48h-Erinnerungsradar**: Berechnet Wartezeiten pro Unterzeichner und priorisiert ausstehende Erinnerungen.
- **SHA-256-Versiegelung & Prüfung**: Schreibt `evidence-manifest.json` atomar und erkennt selbst 1-Byte-Änderungen (`sha256_mismatch`).
- **Keine Stellvertreter-Signatur**: Bietet bewusst keinerlei Werkzeuge zum Signieren, Stempeln oder Widerrufen.

## Werkzeuge

| Werkzeug | Risikostufe | Beschreibung |
| --- | --- | --- |
| `esign_list_flows` | R0 Lokal nur lesen | Filtert Signaturvorgänge nach Anbieter/Status und erstellt >48h-Erinnerungslisten |
| `esign_get_status` | R0 Lokal nur lesen | Zeigt normalisierten Status, Signaturfortschritt und Wartezeit eines Vorgangs |
| `esign_archive_evidence` | R1 Lokal schreiben | Archiviert signierte Verträge und Logs als SHA-256-versiegeltes lokales Nachweispaket |
| `esign_verify_seal` | R0 Lokal nur lesen | Prüft Einzeldatei- und Paket-SHA-256 auf fehlende oder manipulierte Dateien |

## Schnellinstallation

Voraussetzungen: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-esign-track
```

## Konfiguration

Dieses Plugin benötigt keine Konfiguration. Verwalten Sie Plattform-Zugangsdaten über `dsh-keyseam`.

## Sicherheit & Datengrenzen

- **Ausführungsisolation**: `Plugin Local-Only` — Abfragen, Erinnerungen, Archivierung und SHA-256-Prüfung laufen lokal; Zugangsdaten liegen in `dsh-keyseam`.
- **Ende-zu-Ende-Datengrenze**: `Egress: Unknown (Host-Managed)` — Statuszusammenfassungen und Erinnerungslisten gelangen gemäß DSH-Host in den LLM-Kontext.
- **Rechtliche Grenzen**: Kein automatisches Signieren oder Widerrufen; lokale SHA-256-Pakete dienen der internen Revisionssicherheit und ersetzen keine gerichtlichen Notariatsberichte.

## Dokumentation & Lizenz

- Marktbeschreibung (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Marktbeschreibung (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot-Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: [LICENSE](LICENSE)
