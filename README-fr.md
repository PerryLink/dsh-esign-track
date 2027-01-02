<div align="center">

# dsh-esign-track

**Suivi de signature électronique en lecture seule, relances >48 h et vérification de scellés SHA-256 pour DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Plugin Local-Only · Zéro Configuration

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-esign-track` (Cordis ID : `perrylink-esign-track`) normalise eSignBao, Fadada et Tencent ESS en un cycle unifié à 5 états (`draft → signing → completed / expired / revoked`), identifie les signataires en attente depuis plus de 48 heures et archive contrats signés et journaux d'audit dans des paquets locaux scellés en SHA-256 (`evidence-manifest.json`), sans jamais signer à la place de l'utilisateur.

## Fonctionnalités Clés

- **Machine à états unifiée** : Normalise eSignBao, Fadada et Tencent ESS dans un modèle commun à 5 états.
- **Radar de relance >48 h** : Calcule le temps d'attente par signataire et trie les relances par priorité.
- **Scellement et vérification SHA-256** : Écrit `evidence-manifest.json` de manière atomique et détecte toute altération d'un seul octet (`sha256_mismatch`).
- **Aucune signature par procuration** : N'expose aucun outil de signature, tampon ou révocation.

## Outils

| Outil | Niveau de risque | Description |
| --- | --- | --- |
| `esign_list_flows` | R0 Lecture locale | Filtre les flux par plateforme/statut et génère la liste des relances >48 h |
| `esign_get_status` | R0 Lecture locale | Consulte le statut normalisé, l'avancement et le temps d'attente d'un flux |
| `esign_archive_evidence` | R1 Écriture locale | Archive contrats signés et journaux dans un paquet local scellé en SHA-256 |
| `esign_verify_seal` | R0 Lecture locale | Recalcule les empreintes SHA-256 par fichier et globales pour détecter toute altération |

## Installation Rapide

Prérequis : DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-esign-track
```

## Configuration

Ce plugin fonctionne sans aucune configuration. Gérez les identifiants des plateformes de signature via `dsh-keyseam`.

## Sécurité et Limites de Données

- **Isolation d'exécution** : `Plugin Local-Only` — consultations, relances, archivage et vérification SHA-256 s'exécutent localement ; identifiants gérés par `dsh-keyseam`.
- **Limite de données de bout en bout** : `Egress: Unknown (Host-Managed)` — résumés d'état et relances entrent dans le contexte LLM selon l'hôte DSH.
- **Garde-fous juridiques** : Ne signe ni ne révoque jamais de contrats ; les paquets SHA-256 locaux servent au contrôle interne et ne remplacent pas une preuve notariale.

## Documentation et Licence

- Fiche marché (ZH) : [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Fiche marché (EN) : [docs/MARKET-en.md](docs/MARKET-en.md)
- Storyboard des captures : [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licence : [LICENSE](LICENSE)
