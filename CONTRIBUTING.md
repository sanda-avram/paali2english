# Contributing to Pāḷi2English

Contributions are welcome.

Pāḷi2English is intended as an open resource for reading, chanting, and studying Pāḷi texts with English translations.

## Contributing texts

New Pāḷi texts and chanting texts are welcome. Texts should follow the data format described in `texts/README.md`.

Please make sure that:

- the Pāḷi text is checked carefully;
- the English translation is your own work or is appropriately licensed for inclusion;
- source information is provided whenever possible;
- the Pāḷi–English correspondences follow the project's text format.

## Corrections and improvements

Corrections to Pāḷi text, translations, alignments, metadata, or the website code are welcome.

If you are unsure about a proposed change, please open an issue before making a substantial contribution.

## Pull requests

Please keep pull requests focused on a particular change or addition and provide a short explanation of what was changed.

Thank you for helping make Pāḷi texts more accessible to readers and practitioners.

## Contributing a new text

When adding a new text:

1. Place the `.txt` file in the appropriate `texts/chanting/` or `texts/sutta/` directory.
2. Add the corresponding metadata entry to `data/texts.json`.
3. Make sure the `id` is unique.
4. Make sure the `file` path exactly matches the location and filename of the `.txt` file.
5. Provide source information whenever possible.
6. Provide complete translation information: language, translator, date, and revision.
7. Check the Pāḷi text and its Pāḷi–English alignments carefully.
8. Test the text through the website before submitting the contribution.

See [`texts/README.md`](texts/README.md) for the complete metadata and text-file format.