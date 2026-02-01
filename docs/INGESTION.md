# Data Ingestion Guide

## Overview

The ingestion CLI imports verse and cross-reference data into Bluebear Codex with full provenance tracking.

## Command Usage

```bash
npm run ingest -- --file <path> --type <verses|crossrefs> [options]
```

### Options

| Flag | Description | Required |
|------|-------------|----------|
| `--file, -f` | Path to JSON Lines file | Yes |
| `--type, -t` | Data type: `verses` or `crossrefs` | Yes |
| `--translation` | Translation code (e.g., WEB, KJV) | Required for verses |
| `--dry-run` | Validate without writing to database | No |
| `--help, -h` | Show help | No |

## Verse Format

Input file format: JSON Lines (one JSON object per line)

### Source Metadata (Optional first line)

```json
{"_source":{"name":"World English Bible","license":"Public Domain","url":"https://worldenglish.bible/","licenseUrl":"https://worldenglish.bible/license.htm","notes":"Public domain modern English translation"}}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Source name |
| `license` | string | Yes | License type |
| `url` | string | No | Source URL |
| `licenseUrl` | string | No | Link to license |
| `notes` | string | No | Additional notes |

### Verse Data

```json
{"book":"GEN","chapter":1,"verse":1,"text":"In the beginning, God created the heavens and the earth."}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `book` | string | Yes | 3-letter OSIS abbreviation |
| `chapter` | number | Yes | Chapter number (1-indexed) |
| `verse` | number | Yes | Verse number (1-indexed) |
| `text` | string | Yes | Verse text content |

### Valid Book Abbreviations

**Old Testament:**
GEN, EXO, LEV, NUM, DEU, JOS, JDG, RUT, 1SA, 2SA, 1KI, 2KI, 1CH, 2CH, EZR, NEH, EST, JOB, PSA, PRO, ECC, SNG, ISA, JER, LAM, EZK, DAN, HOS, JOL, AMO, OBA, JON, MIC, NAM, HAB, ZEP, HAG, ZEC, MAL

**New Testament:**
MAT, MRK, LUK, JHN, ACT, ROM, 1CO, 2CO, GAL, EPH, PHP, COL, 1TH, 2TH, 1TI, 2TI, TIT, PHM, HEB, JAS, 1PE, 2PE, 1JN, 2JN, 3JN, JUD, REV

## Cross-Reference Format

```json
{"fromRef":"GEN.1.1","toRef":"JHN.1.1","weight":0.95,"type":"parallel","notes":"Both describe creation 'in the beginning'"}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `fromRef` | string | Yes | Source verse reference |
| `toRef` | string | Yes | Target verse reference |
| `weight` | number | No | Connection strength (0-1), default 0.5 |
| `type` | string | No | Reference type: quote, allusion, parallel, prophecy, thematic, internal |
| `notes` | string | No | Additional context |

## Examples

### Ingest WEB Translation

```bash
npm run ingest -- --file data/web-genesis.jsonl --type verses --translation WEB
```

### Ingest Cross-References

```bash
npm run ingest -- --file data/crossrefs.jsonl --type crossrefs
```

### Dry Run (Validation Only)

```bash
npm run ingest -- --file data/web-genesis.jsonl --type verses --translation WEB --dry-run
```

## Provenance Tracking

Every ingestion creates:

1. **Source record** - Stores name, URL, license, acquisition date
2. **Ingestion run record** - Stores filename, SHA-256 checksum, record count, diff summary, status

Re-running ingestion with the same checksum will be skipped (idempotent).

## Data Integrity

- Unique constraint: `(translation_id, book, chapter, verse)` prevents duplicates
- Upserts update text if verse already exists
- All verses are indexed in Meilisearch after ingestion
