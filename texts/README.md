# The texts

This directory contains the Pāḷi texts and their translations used by Pāḷi2English.

Each text is stored as a plain-text (`.txt`) file. The files contain the Pāḷi–English correspondence information used by the Pāḷi2English rendering engine.

## Organization

- `chanting/` — Pāḷi chanting texts
- `sutta/` — Sutta texts and sutta fragments

## Adding a text

Adding a text requires two things:

1. Add the `.txt` file to the appropriate directory.
2. Add an entry for the text to `data/texts.json`.

The JSON entry provides the metadata displayed by the website and identifies the text file to be loaded.

## JSON format

Each text is represented by an object in the `texts` array:

```json
{
    "id": "dhammacakkappavattana-ariya-sacca",
    "type": "sutta",
    "scope": "fragment",
    "paragraph": "83",
    "reference": "D II 83",
    "title": "Dhammacakkappavattana Sutta",
    "file": "texts/sutta/dhammacakkappavattana-ariya-sacca.txt",
    "source": {
        "name": "Digital Pāḷi Reader",
        "url": "https://www.digitalpalireader.online/_dprhtml/index.html?loc=d.0.2.0.0.0.0.a&para=83"
    },
    "translations": [
        {
            "language": "English",
            "subtitle": "Setting in Motion the Wheel of the Dhamma",
            "fragmentTitle": "The Four Noble Truths",
            "translator": "Sanda-Maria Avram",
            "date": "2026-08-27",
            "revision": "1.1"
        }
    ]
}
```

### `id`

A unique identifier for the text.

Use lowercase letters, numbers, and hyphens. The ID should be descriptive and should remain stable once published.

Examples:

```text
dhammacakkappavattana-ariya-sacca
tisarana
buddha-vandana
```

### `type`

The type of text.

Currently supported values are:

- `sutta`
- `chanting`

### `scope`

Specifies whether the entry represents a complete text or only part of a text.

Allowed values:

- `full`
- `fragment`

If `scope` is `fragment`, provide an appropriate `paragraph` value when applicable.

### `paragraph`

The paragraph or section number of a fragment.

This field is normally used for fragments and may be omitted for complete texts.

It is stored as a string because different sources may use different forms of section numbering.

Examples:

```json
"paragraph": "83"
```

```json
"paragraph": "83–84"
```

### `reference`

The canonical or bibliographic reference to the text or passage.

Examples:

```text
D II 83
MN 141
SN V 420
```

### `title`

The name of the text.

### `subtitle`

Each translation can have its own `subtitle`: the title in that language. It is shown under the title and hidden together with that translation by the language checkboxes. The catalogue shows the subtitle of the first translation.

An older top-level `subtitle` (outside `translations`) still works and is used for the first translation.

For example:

```text
The Four Noble Truths
The Three Refuges
```

### `fragmentTitle`

Only for fragments that have a Pāḷi name of their own. It is shown after the title:

```json
"title": "Mahāparinibbāna Sutta",
"fragmentTitle": "Pacchimabuddhovādapāṭha",
```

gives *Mahāparinibbāna Sutta — Pacchimabuddhovādapāṭha*. Each translation then has its own `fragmentTitle` too (see below).

### `file`

The path to the corresponding `.txt` file, relative to the project root.

For example:

```text
texts/sutta/dhammacakkappavattana-ariya-sacca.txt
```

or:

```text
texts/chanting/tisarana.txt
```

### `source`

Information about the source of the Pāḷi text or reference material.

#### `source.name`

The name of the source.

#### `source.url`

A direct URL to the relevant source, when available.

For example:

```json
"source": {
    "name": "Digital Pāḷi Reader",
    "url": "https://www.digitalpalireader.online/..."
}
```

### `translations`

A list with one item for each translation in the text file.

The order of the list must match the order of the `=` columns in the `.txt` file. The first item describes the text after the first `=` (and the first number line), the second item describes the text after the second `=` (and the second number line), and so on.

For example, a text with English and Romanian:

```json
"translations": [
    { "language": "English",  "translator": "…", "date": "2026-08-27", "revision": "1.1" },
    { "language": "Română",   "translator": "…", "date": "2026-11-30", "revision": "1.0" }
]
```

The `language` value is also the label of the checkbox readers use to show or hide that translation, so write it as you want readers to see it.

Older entries may use a single `"translation": { … }` object instead of a list. This still works and means a text with one translation.

Each item has the following fields.

#### `translations[].language`

The language of the translation.

For example:

```text
English
Romanian
```

#### `translations[].subtitle`

Optional. The title in this language, shown under the title (see [`subtitle`](#subtitle)).

For example:

```text
The Characteristic of Nonself
Caracteristica non-sinelui
```

#### `translations[].fragmentTitle`

Only for fragments. The title of the fragment in this language. The `subtitle` stays the title of the whole text, and the two are shown together:

```text
Setting in Motion the Wheel of the Dhamma — The Four Noble Truths
```

The catalogue shows the subtitle after the title, and the fragment title after the word “Fragment”, in the first language.

#### `translations[].translator`

The person responsible for the translation.

#### `translations[].date`

The date of the translation or the date of the current revision, in `YYYY-MM-DD` format.

For example:

```text
2026-08-27
```

#### `translations[].revision`

The revision number of the translation.

For example:

```text
1.0
1.1
2.0
```

Use a new revision number when an existing translation is substantially corrected or changed.

## Text file format

The `.txt` format (the `Pāḷi = English` lines, the number line, hyphens, headings, and notes) is explained step by step, with pictures, in [CONTRIBUTING.md](../CONTRIBUTING.md#2-the-text-format-step-by-step).
