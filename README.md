# Pāḷi2English

Read, chant, and understand Pāḷi at the same time.

**Website: [sanda-avram.github.io/paali2english](https://sanda-avram.github.io/paali2english/)**

Pāḷi2English shows Theravāda Buddhist texts (suttas and chanting texts) in Pāḷi, with an English translation directly underneath. The two are linked word by word: **hover over a Pāḷi word and its English translation lights up**, and the other way round.

![Example: the opening of the Anattalakkhaṇa Sutta. Hovering “Bhagavā” highlights “the Blessed One”.](docs/images/example-output.png)

The English keeps its natural word order, which is often different from the Pāḷi. The highlighting shows you which words belong together.

## Texts currently available

| Text | Reference | Type |
|---|---|---|
| Anattalakkhaṇa Sutta: Discourse on the Characteristic of Non-Self | SN 22.59 | sutta |
| Dhammacakkappavattana Sutta: Setting in Motion the Wheel of the Dhamma | SN 56.11 | sutta |
| Tisaraṇa: The Three Refuges | | chanting |
| Buddhassa Bhagavato Ovāda: The Buddha's Admonition | | chanting |
| Mahāparinibbāna Sutta — Pacchimabuddhovādapāṭha: The Buddha's Last Exhortation | DN 16.21 | chanting (fragment) |

## How it works, in one picture

Each text is a plain `.txt` file. You write one `Pāḷi = English` pair per line, then one last line of numbers that gives the order of the English words:

![How a block of the text file becomes the aligned Pāḷi–English text](docs/images/format-basic.svg)

That's all the website needs. You don't need to know any programming to add or correct a text.

A text can also have **more than one translation** (for example English and Romanian): add another `= …` to each line and a second line of numbers. Readers choose which translations to show with checkboxes at the top of the page.

## Want to help?

Contributions are very welcome: new texts, better translations, corrections to the Pāḷi or to the alignments.

👉 **[CONTRIBUTING.md](CONTRIBUTING.md)** explains the text format step by step, with examples.

If you don't use GitHub or git, you can also [open an issue](https://github.com/sanda-avram/paali2english/issues) and paste your text or correction there.

## Running it on your computer

The site is plain HTML and JavaScript with no build step, but it has to be served by a web server. It won't load if you just double-click `index.html`. From the project folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Project layout

```text
index.html, text.html   the website (list of texts / one text)
js/, css/               website code and styling
data/texts.json         list of texts and their details (title, source, translator…)
texts/chanting/         chanting texts (.txt)
texts/sutta/            sutta texts (.txt)
```

## License

The software is licensed under the [MIT License](LICENSE).
