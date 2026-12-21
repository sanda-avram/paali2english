# Contributing to Pāḷi2English

Thank you for wanting to help! This guide explains everything you need, step by step. **You don't need to know any programming.** A text is a plain `.txt` file you can write in any text editor.

**Contents**

1. [Ways to contribute](#1-ways-to-contribute)
2. [The text format, step by step](#2-the-text-format-step-by-step)
3. [Cheat sheet](#3-cheat-sheet)
4. [Common mistakes](#4-common-mistakes)
5. [Translation guidelines](#5-translation-guidelines)
6. [Adding a new text](#6-adding-a-new-text)
7. [Sending your contribution](#7-sending-your-contribution)

---

## 1. Ways to contribute

- **Correct something.** This can be a typo in the Pāḷi, a better English word, or a wrong highlight.
- **Add a new text.** This can be a sutta, part of a sutta, or a chanting text.
- **Improve the website.** This means the HTML, CSS, or JavaScript.

If you are unsure about a change, [open an issue](https://github.com/sanda-avram/paali2english/issues) first and ask.

---

## 2. The text format, step by step

The goal is not just *another* English translation. The goal is a translation where every Pāḷi word can be **traced** to its English meaning. On the website, hovering a word highlights its partner in the other language.

### Step 1: Write one `Pāḷi = English` line per word

Take a short sentence and put each Pāḷi word (or small phrase) on its own line, in the **original Pāḷi order**. After the `=` write its English translation.

```text
Buddhaṃ = the Buddha
saraṇaṃ = for refuge.
gacchāmi. = I go to
```

### Step 2: Add one line of numbers: the English order

The lines above are counted **1, 2, 3, …** from the top. Below them, write the numbers in the order the English should be **read**:

```text
Buddhaṃ = the Buddha
saraṇaṃ = for refuge.
gacchāmi. = I go to
3 1 2
```

`3 1 2` means: first the English of line 3 (*I go to*), then line 1 (*the Buddha*), then line 2 (*for refuge.*).

Here is what you wrote, and what the website shows:

![A block in the text file and the result on the website](docs/images/format-basic.svg)

- The **Pāḷi line** is always shown in the order you wrote it.
- The **English line** is built from the numbers.

These lines together (the `=` lines plus the number line) are called a **block**. A block normally holds one sentence or one phrase.

### Step 3: Separate blocks with an empty line

Put an **empty line** between blocks. Each block is shown on the website as one Pāḷi line with its English line underneath.

**Counting starts again at 1 in every block.** Number 1 is always the first line after the empty line.

```text
Buddhaṃ = the Buddha          ← 1
saraṇaṃ = for refuge.         ← 2
gacchāmi. = I go to           ← 3
3 1 2
                              ← empty line: new block, counting restarts
Dutiyampi = A second time,    ← 1
buddhaṃ = the Buddha          ← 2
saraṇaṃ = for refuge.         ← 3
gacchāmi. = I go to           ← 4
1 4 2 3
```

(The `← 1` notes are only here to explain. Don't type them in the file.)

### Step 4 (optional): Two extra tricks

![Joined words and added English words](docs/images/format-extras.svg)

**a) A hyphen glues two lines into one Pāḷi word.**
Pāḷi compounds can be split so that each part gets its own translation. Put a `-` at the **end** of the first part and at the **start** of the next part:

```text
dukkha- = Suffering
-nirodhaṃ = the Cessation
```

The website shows one word, **dukkhanirodhaṃ**, but each half highlights its own English.

**b) Words in the number line that are not numbers are added to the English as they are.**
English sometimes needs a small word that has no Pāḷi partner, such as *is*, *of*, or *with*. Just write it in the number line:

```text
3 2 1 4 is 7 8 of 6 of 5
```

gives *“And indeed this, monks, **is** The Noble Truth **of** the Cessation **of** Suffering”*. These added words are not highlighted, because they have no Pāḷi partner.

### Step 5 (optional): More features

**Several Pāḷi words on one line.** If a group of Pāḷi words is best translated as a unit, put them on one line:

```text
rūpañ ca h’idaṃ = If form
```

**Headings.** A block made of just one line of text, with no `=`, is shown as a heading:

```text
[ 1. Rūpa - Form ]
```

Write the section number as `1.` (with a dot) and not as a bare `1`. A bare number would be read as a reference to line 1.

**Notes.** Anything after a `;` at the end of a line is a note for translators. It is saved in the file but **not shown** on the website:

```text
asesa- = complete ; literally: without remainder
```

**Notes for readers.** Start the note with `;^` and readers see it: the Pāḷi word gets a dotted underline, and the note opens in a box when they hover over the word (or tap it on a phone):

```text
kallaṃ = correct ;^ suitable, proper, appropriate
```

You can keep a private note and a reader's note on the same line: `; my private note ;^ note for readers`.

**Grey words.** A Pāḷi word that no number line uses, such as an emphatic particle (*kho*, *vā*, *pi*), is shown in grey. Nothing to write: leave its number out of the number lines.

### Step 6 (optional): Add a second translation

A text can have more than one translation, for example English **and** Romanian. On each line, add another `=` and the second translation. Below the English number line, add a second number line for the second language:

```text
Evaṃ = Thus = Așa
me = have I = am
sutaṃ, = heard. = auzit.
ekaṃ samayaṃ = At one time = Odată,
Bhagavā = the Blessed One = Cel Binecuvântat
Bārāṇasiyaṃ = at Bārāṇasī = la Bārāṇasī,
viharati = was dwelling = se afla
Isipatane = at Isipatana. = de la Isipatana.
Migadāye. = in the Deer Park = în Parcul Cerbilor
1 2 3 4 5 7 6 9 8
1 2 3 4 5 7 6 9 8
```

- **Columns:** the text after the 1st `=` is the 1st translation, the text after the 2nd `=` is the 2nd translation, and so on.
- **Number lines:** the 1st number line gives the order of the 1st translation, the 2nd number line the order of the 2nd translation. The numbers still count the `=` lines (here 1 to 9), and each language can have its own order.
- **Notes:** put them after a `;` at the end of the line, one per language, also separated by `=`:
  ```text
  rūpe: = of form = despre formă = über die Form ; over form = asupra formei = die Form
  ```
  A reader's note (`;^`) can have:

  | After `;^` | Shown as |
  |---|---|
  | one text, no `=` | the same note for all languages |
  | one part per language | one note per language |
  | one part more than languages | the first part for all languages, then one per language |

  ```text
  anattā, = is not-self. = nu este sine. = ist nicht Selbst. ;^ an + attā = not-self = non-sine = Nicht-Selbst
  ```
  Hovering the Pāḷi word opens a box above it with the notes of every ticked language. Translations have no notes of their own.
- **Headings:** write one heading line per language:
  ```text
  [ 1. Rūpa - Form ]
  [ 1. Rūpa - Formă ]
  ```
- **Work in progress is fine.** A block with only one number line shows only the first translation.
- **In `data/texts.json`**, list the languages in the same order as the columns (see [section 6](#6-adding-a-new-text)).

On the website, every translation appears under the Pāḷi. Hovering highlights the word in all of them. Readers can untick a language at the top of the page to hide it, or untick all of them to read only the Pāḷi.

---

## 3. Cheat sheet

| You write | Meaning |
|---|---|
| `Pāḷi = English` | One word or phrase and its translation |
| a line of numbers, e.g. `3 1 2` | The English order. It must be the **last line of the block**. |
| an empty line | A new block starts, and counting restarts at 1 |
| `dukkha-` then `-nirodhaṃ` | The two parts are joined into one Pāḷi word: *dukkhanirodhaṃ* |
| a word in the number line, e.g. `is` | An English word added with no Pāḷi partner |
| `English ; note` | The note after `;` is not shown |
| `Pāḷi = en = ro ; note = notă` | One note per language after `;`, not shown |
| `Pāḷi = English ;^ note` | A note readers see in a box on the word |
| a number left out of every number line | The Pāḷi word is shown in grey (e.g. an emphatic particle) |
| `texts/glossary.txt` | Notes for words that come back in every text (see below) |
| `[ 1. Heading ]` alone in a block | A heading |
| `Pāḷi = English = Română` | A second translation in the same line |
| a second line of numbers | The word order of the second translation |

### Shared notes: `texts/glossary.txt`

Words like *kho*, *pana* or *iti* come back in every text. Instead of writing the same note on every line, write it once in `texts/glossary.txt`:

```text
languages = English = Română = Deutsch

kho ;^ emphatic particle = particulă de întărire = Betonungspartikel
pana, pan ;^ "but, now" = „iar, însă” = „aber, nun“
iti, ti ;^ iti = marks the end of a quotation = marchează sfârșitul unui citat = schließt ein Zitat ab
```

- Before `;^`: the forms of the word, separated by commas. Capital letters, hyphens, quotes and punctuation are ignored, so `pana, pan` also finds `Pana,`, `pan-` and `-pana`.
- After `;^`: the note, as in the texts. The `languages` line gives the order of the languages; a text shows the notes in the languages it has.
- A word's own `;^` note in a text wins over the glossary.
- A line with several Pāḷi words gets the note of the whole line or, if there is none, of its first word: `saññā ca h’idaṃ` gets the note for *saññā*. When the first word alone would mislead, give the whole line its own form, like `ca pana`.

**When a note is shown.** On a grey word, every time: these are the words readers wonder about. On a translated word, only the first time the same note comes up in a text, so a repeated passage is not full of underlines.

---

## 4. Common mistakes

| Problem on the website | Likely cause |
|---|---|
| An English word is **missing** | Its number is not in the number line. |
| An English word appears **twice** | Its number is in the number line twice. |
| Error: *“vector refers to entry 9, but there are only 8 entries”* | A number is larger than the number of `=` lines in that block. Recount: line 1 is the first line after the empty line. |
| Error: *“no vector found”* | The block has no number line at the end. |
| A whole sentence is **missing** | The empty line before it is missing. Everything after the number line in a block is ignored. |
| A Pāḷi word is split by a space, or two words are stuck together | Check the hyphens (`word-` and `-word`). |
| Error: *“entry 4 (…) has no Română translation”* | The second number line uses line 4, but line 4 has no second `=` part. |
| A checkbox called *“Translation 2”* | The file has a second column or number line, but `data/texts.json` lists only one language. |
| Part of a translation contains ` = ` | Don't use `=` inside a translation: it always starts a new column. |

**Before sending, check your text on the website.** See [section 6](#6-adding-a-new-text), step 3.

---

## 5. Translation guidelines

1. **Keep the original Pāḷi order.** Never rearrange the Pāḷi lines to fit English. The number line takes care of English word order.
2. **Translate meaning, not just single words.** Several Pāḷi words may form one meaningful English expression.
3. **One-to-many and many-to-one are both fine.** One Pāḷi word may need several English words, and several Pāḷi words may share one English expression.
4. **Use meaningful grammatical units.** Group particles, words, or constructions when translating them separately would be misleading.
5. **Split compounds when it helps.** Use the hyphen trick to show how a compound is built.
6. **Be faithful *and* readable.** The English should stay close to the Pāḷi and still read as clear, natural English.
7. **Be consistent.** The same Pāḷi term should usually get the same English translation throughout a text, unless the context requires otherwise.
8. **Check the Pāḷi carefully** against a reliable source, and say which source you used.
9. **Only contribute translations you made yourself** or that are licensed for inclusion.

---

## 6. Adding a new text

### Step 1: Create the `.txt` file

Put it in `texts/sutta/` for suttas or `texts/chanting/` for chanting texts. Use lowercase letters and hyphens in the file name, for example `texts/sutta/anattalakkhana.txt`. Save the file as **UTF-8** so that letters like ā, ṃ, ṇ, and ḷ display correctly.

### Step 2: Add an entry to `data/texts.json`

This tells the website the text exists. Copy an existing entry and change the values:

```json
{
    "id": "anattalakkhana",
    "type": "sutta",
    "scope": "full",
    "reference": "SN 22.59",
    "title": "Anattalakkhaṇa Sutta",
    "file": "texts/sutta/anattalakkhana.txt",
    "source": {
        "name": "Digital Pāḷi Reader",
        "url": "https://www.digitalpalireader.online/..."
    },
    "translations": [
        {
            "language": "English",
            "subtitle": "The Characteristic of Nonself",
            "translator": "Your Name",
            "date": "2026-11-30",
            "revision": "1.0"
        }
    ]
}
```

For a text with two translations, add a second item to `translations`, in the same order as the `=` columns:

```json
    "translations": [
        { "language": "English", "subtitle": "The Characteristic of Nonself", "translator": "Your Name", "date": "2026-11-30", "revision": "1.0" },
        { "language": "Română",  "subtitle": "Caracteristica non-sinelui",  "translator": "Your Name", "date": "2026-11-30", "revision": "1.0" }
    ]
```

The `language` value is the label readers see next to the checkbox. The `subtitle` is the title translated into that language. It is shown under the title and hidden with that language's checkbox.

The most important fields:

- **`id`** must be unique. Use lowercase letters, numbers, and hyphens. It appears in the web address (`text.html?id=anattalakkhana`).
- **`file`** must match the path and file name of your `.txt` file **exactly**.
- **`type`** is `sutta` or `chanting`.
- **`scope`** is `full` for a complete text, or `fragment` for a part of a text. For a fragment, also add `"paragraph": "3"`, and give each translation a `fragmentTitle`, the title of the fragment in that language. The `subtitle` stays the title of the whole text:
  ```json
  { "language": "English", "subtitle": "Setting in Motion the Wheel of the Dhamma", "fragmentTitle": "The Four Noble Truths", … }
  ```
  The website shows them as *Setting in Motion the Wheel of the Dhamma — The Four Noble Truths*.

All the fields are described in [`texts/README.md`](texts/README.md).

Entries in the list are separated by commas. A missing or extra comma is the most common reason the whole list stops loading.

### Step 3: Check it in your browser

From the project folder, run:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/text.html?id=your-id`. Read through every block and hover over a few words in each.

---

## 7. Sending your contribution

**With GitHub:** fork the repository, make your changes, and open a pull request. Keep each pull request to one text or one kind of change, and write a sentence about what you changed.

**Without GitHub or git:** [open an issue](https://github.com/sanda-avram/paali2english/issues) and paste your `.txt` content and the details of the text (title, reference, source). The maintainer will add it for you.

Thank you for helping make Pāḷi texts more accessible to readers and practitioners. 🙏
