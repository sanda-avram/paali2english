# The texts

This directory contains the Pāḷi texts and their English translations used by Pāḷi2English.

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
    "subtitle": "The Four Noble Truths",
    "file": "texts/sutta/dhammacakkappavattana-ariya-sacca.txt",
    "source": {
        "name": "Digital Pāḷi Reader",
        "url": "https://www.digitalpalireader.online/_dprhtml/index.html?loc=d.0.2.0.0.0.0.a&para=83"
    },
    "translation": {
        "language": "English",
        "translator": "Sanda-Maria Avram",
        "date": "2026-08-27",
        "revision": "1.1"
    }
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

An optional descriptive subtitle.

For example:

```text
The Four Noble Truths
The Three Refuges
```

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

### `translation`

Information about the translation included in the text file.

#### `translation.language`

The language of the translation.

For example:

```text
English
Romanian
```

#### `translation.translator`

The person responsible for the translation.

#### `translation.date`

The date of the translation or the date of the current revision, in `YYYY-MM-DD` format.

For example:

```text
2026-08-27
```

#### `translation.revision`

The revision number of the translation.

For example:

```text
1.0
1.1
2.0
```

Use a new revision number when an existing translation is substantially corrected or changed.

## Text file format

The corresponding `.txt` file contains the Pāḷi–English alignment data.

Each line containing `=` associates a Pāḷi term or term fragment with its English translation:

```text
Idaṃ = this,
kho = indeed
pana, = And
bhikkhave, = monks,
dukkha- = Suffering
-nirodhaṃ = the Cessation
ariya- = The Noble
-saccaṃ = Truth
3 2 1 4 is 7 8 of 6 of 5
```

A hyphen at the beginning or end of a Pāḷi term indicates that it forms part of a larger word with an adjacent entry.

The final non-`=` line in an instance is the English ordering vector.

The detailed alignment rules are documented separately and may evolve as additional texts are added.