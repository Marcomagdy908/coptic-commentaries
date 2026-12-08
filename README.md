# 📖 Coptic Commentaries, Bible, Liturgy & Psalmody Data

**JSON · Arabic / Coptic / English · Structured Liturgical & Biblical Datasets**

A structured, open JSON data repository containing Arabic biblical commentaries, Bible translations, Coptic Orthodox Liturgies (Kholaji), and Psalmody (Midnight Praises) datasets.

## ✨ Contents

- **Holy Bible (`bible/`):** Grouped Bible divisions (`01_pentateuch.json`–`07_epistles_and_revelation.json`) and `index.json`.
- **Biblical Commentaries (`01_Old_Testament/`, `02_New_Testament/`, `by_book/`, `by_book_antonios_fekry/`, `by_book_church_encyclopedia/`):** Book-level and chapter-level Arabic biblical commentaries with indexes.
- **Kholaji Liturgies (`liturgy/`):** Vespers & Matins Raising of Incense, Liturgy of the Catechumens, St. Basil, St. Gregory, St. Cyril, Holy Fractures, Distribution, and seasonal rules/pools.
- **Psalmody (`psalmody/`):** Midnight Praises (`midnight_praises/`), daily Theotokias, doxologies, psalis, and seasonal pools.

## 🗂️ Data Map

| Path | Purpose |
| --- | --- |
| `bible/index.json` | Index of grouped Bible divisions (`01_pentateuch.json`–`07_epistles_and_revelation.json`) |
| `01_Old_Testament/`, `02_New_Testament/` | Book-level commentary files |
| `by_book/<testament>/<book>/index.json` | Book metadata, contents, and references |
| `by_book/<testament>/<book>/chapter_<n>.json` | Individual commentary chapters |
| `by_book_antonios_fekry/`, `by_book_church_encyclopedia/` | Additional commentary sources indexed by book & chapter |
| `liturgy/` | Kholaji liturgies (`st_basil.json`, `st_gregory.json`, `st_cyril.json`, `raising_incense_matins.json`, `raising_incense_vespers.json`, `catechumens.json`, `holy_fractures.json`, `distribution.json`, `seasonal_pool.json`, `seasonal_rules.json`) |
| `psalmody/midnight_praises/` | Midnight Praises structure, daily Theotokias, doxologies, and seasonal hymns |
| `agpeya/` | Agpeya (Book of Hours) prayers, psalms, gospels, and rites |
| `katameros/` | Daily Katameros lectionary rules and biblical passage collections |
| `synaxarium/` | Monthly Coptic Synaxarium entries (13 months + fallback entries) |
| `code/` | Coptic calendar & seasonal date calculation (`copticCalendar.ts`) |

Use the indexes to discover available files rather than assuming every translation or source has identical book identifiers or chapter coverage.

## 🚀 Use the Data

No application server or package installation is required. Clone the repository and read the JSON with UTF-8 decoding:

```bash
git clone https://github.com/Marcomagdy908/coptic-commentaries.git
cd coptic-commentaries
```

### Python Example

```python
import json
from pathlib import Path

# Read a commentary chapter
chapter = json.loads(Path("by_book/01_Old_Testament/amos/chapter_7.json").read_text(encoding="utf-8"))
print(chapter["book_title"], chapter["chapter_number"])

# Read a liturgy file
st_basil = json.loads(Path("liturgy/st_basil.json").read_text(encoding="utf-8"))
print(st_basil["titleEn"], st_basil["titleAr"])
for section in st_basil["sections"]:
    print(section["order"], section["title"], f"({len(section['items'])} items)")

# Read Psalmody structure
psalmody = json.loads(Path("psalmody/midnight_praises/structure.json").read_text(encoding="utf-8"))
print("Psalmody version:", psalmody["version"], "services:", len(psalmody["services"]))
```

## ⛪ How to Use Liturgy & Psalmody Data

### Liturgy (`liturgy/`)

Each liturgy file (`st_basil.json`, `st_gregory.json`, `st_cyril.json`, `raising_incense_matins.json`, `raising_incense_vespers.json`, `catechumens.json`, `holy_fractures.json`, `distribution.json`) follows a consistent structure:

- Top-level fields: `id`, `titleAr`, `titleCop`, `titleEn`, `sections`
- Each entry in `sections[]`: `order`, `title`, `sectionKey`, `isOptional`, `isSecret`, `items`
- Seasonal variations and rules are stored in `seasonal_rules.json` and `seasonal_pool.json`.

### Psalmody (`psalmody/midnight_praises/`)

- `structure.json`: Defines `version` and `services` for the Midnight Praises order.
- `theotokia_<day>.json` (`sun`–`sat`): Daily Theotokia prayers.
- `doxologies.json`: Doxologies collection.
- `pool/pool_00.json`–`pool_18.json`: Sharded seasonal/hymn pool referenced by `structure.json`.

## 📋 Example Commentary Chapter Fields

| Field | Meaning |
| --- | --- |
| `book_id`, `book_title` | Book identity |
| `chapter_number`, `chapter_title` | Chapter identity |
| `topic`, `chapter_outline` | Chapter headings |
| `sections_count`, `sections` | Commentary sections |
| `sections[].text` | Section text |
| `sections[].father_name` | Attribution when populated |

Field availability and text completeness vary by file. Preserve source references and attribution when integrating the content; this README does not establish redistribution rights for third-party texts.
