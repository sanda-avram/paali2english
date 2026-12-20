const container = document.getElementById("paali-text");
    container.textContent='';

// The languages of the text being shown, and the shared glossary.
let textLanguages = [];
let textGlossary = null;

// Notes already shown once in this text (see createInstance).
const shownNotes = new Set();

const params = new URLSearchParams(window.location.search);

const textId = params.get("id");

if (!textId) {
    showError("No text specified.");
} else {
    loadTextById(textId);
}

function loadTextById(id) {

    fetch("data/texts.json")
        .then(response => {

            if (!response.ok) {
                throw new Error("Unable to load texts.json");
            }

            return response.json();
        })
        .then(data => {

            const text = data.texts.find(
                item => item.id === id
            );

            if (!text) {
                throw new Error(
                    `Text "${id}" was not found.`
                );
            }

            renderText(text);
        })
        .catch(error => {

            console.error(error);

            showError(error.message);
        });
}

function renderText(text) {

    document.title =
        `${fullTitle(text)} — Pāḷi2English`;

    const header =
        document.getElementById("text-header");

    header.innerHTML = "";

    const title =
        document.createElement("h2");

    title.textContent = fullTitle(text);

    /*

     * Add the reference in parentheses.

     */

    if (text.reference) {

        title.appendChild(

            document.createTextNode(" (")

        );

        if (text.source && text.source.url) {

            const referenceLink =

                document.createElement("a");

            referenceLink.href = text.source.url;

            referenceLink.textContent = text.reference;

            if(text.paragraph) {referenceLink.textContent += ', §' + text.paragraph;}

            referenceLink.target = "_blank";

            referenceLink.rel = "noopener noreferrer";

            referenceLink.className = "source-link";

            title.appendChild(referenceLink);

        } else {

            title.appendChild(

                document.createTextNode(text.reference)

            );

        }

        title.appendChild(

            document.createTextNode(")")

        );

    }

    header.appendChild(title);

    /*
     * Subtitles: one per translation, hidden together
     * with that translation by the language checkboxes.
     *
     * An older top-level "subtitle" is used for the
     * first translation when it has none of its own.
     *
     * For a fragment, its own title ("fragmentTitle")
     * follows the title of the whole text:
     *
     *     Setting in Motion the Wheel of the Dhamma — The Four Noble Truths
     */
    getTranslations(text).forEach((translation, k) => {

        const value = [
            translation.subtitle || (k === 0 ? text.subtitle : undefined),
            translation.fragmentTitle
        ]
            .filter(part => part)
            .join(" — ");

        if (!value) {
            return;
        }

        const subtitle =
            document.createElement("p");

        subtitle.className = `subtitle lang-${k}`;

        subtitle.textContent = value;

        header.appendChild(subtitle);
    });

    /*
     * Load the text file, and the shared glossary
     * (texts/glossary.txt) if there is one.
     */
    const textFile = fetch(text.file)
        .then(response => {

            if (!response.ok) {
                throw new Error(
                    `Unable to load ${text.file}`
                );
            }

            return response.text();
        });

    const glossaryFile = fetch("texts/glossary.txt", { cache: "no-cache" })
        .then(response => response.ok ? response.text() : "")
        .catch(() => "");

    Promise.all([textFile, glossaryFile])
        .then(([content, glossaryContent]) => {

            /*
             * This is where our existing
             * Pāḷi text parser/rendering starts.
             */
            processText(
                content,
                getTranslations(text),
                parseGlossary(glossaryContent)
            );
        })
        .catch(error => {

            console.error(error);

            showError(error.message);
        });
}


/*
 * The Pāḷi title, followed for a fragment by the
 * fragment's own Pāḷi name, if it has one:
 *
 *     Mahāparinibbāna Sutta — Pacchimabuddhovādapāṭha
 */
function fullTitle(text) {

    return [text.title, text.fragmentTitle]
        .filter(part => part)
        .join(" — ");
}


/*
 * The translations of a text, in the order of the
 * "=" columns in the .txt file.
 *
 * Accepts both the current format
 *
 *     "translations": [ { "language": "English", ... }, ... ]
 *
 * and the older single-translation format
 *
 *     "translation": { "language": "English", ... }
 */
function getTranslations(text) {

    if (Array.isArray(text.translations) && text.translations.length > 0) {
        return text.translations;
    }

    if (text.translation) {
        return [text.translation];
    }

    return [{ language: "English" }];
}


function processText(text, translations, glossary) {

    // Normalize line endings.
    const lines = text.replace(/\r/g, "").split("\n");

    /*
     * Split the file into instances.
     *
     * An empty line separates two instances.
     */
    const instances = [];
    let currentInstance = [];

    for (const line of lines) {

        if (line.trim() === "") {

            if (currentInstance.length > 0) {
                instances.push(currentInstance);
                currentInstance = [];
            }

        } else {
            currentInstance.push(line);
        }
    }

    // Add the final instance if there is one.
    if (currentInstance.length > 0) {
        instances.push(currentInstance);
    }


    /*
     * How many languages does this text have?
     *
     * Normally this is the number of translations in
     * texts.json, but if the file has more "=" columns
     * or more vectors than that, show them anyway.
     */
    let languageCount = translations.length;

    for (const instanceLines of instances) {

        const columns = Math.max(
            0,
            ...instanceLines.map(line => withoutNotes(line).split("=").length - 1)
        );

        const vectors = instanceLines.filter(
            line => !withoutNotes(line).includes("=")
        ).length;

        languageCount = Math.max(languageCount, columns, vectors);
    }

    const languages = [];

    for (let k = 0; k < languageCount; k++) {
        languages.push(
            translations[k]?.language || `Translation ${k + 1}`
        );
    }


    textLanguages = languages;

    textGlossary = glossary || null;

    // Process every instance.
    instances.forEach((instanceLines, instanceIndex) => {
        processInstance(instanceLines, instanceIndex, languages);
    });

    createLanguageControls(languages);
}


function processInstance(lines, instanceIndex, languages) {

    /*
     * Find the first line without "=".
     *
     * Everything before it consists of
     * Pāḷi = translation = translation ...
     * correspondence lines.
     *
     * From that line on, every line is a vector:
     * the first vector gives the order of the first
     * translation, the second vector the order of the
     * second translation, and so on.
     */
    let vectorIndex = -1;

    for (let i = 0; i < lines.length; i++) {

        if (!withoutNotes(lines[i]).includes("=")) {
            vectorIndex = i;
            break;
        }
    }


    if (vectorIndex === -1) {
        showError(
            `Instance ${instanceIndex + 1}: no vector found.`
        );
        return;
    }


    const correspondenceLines = lines.slice(0, vectorIndex);
    const vectorLines = lines.slice(vectorIndex);


    const entries = parseEntries(
        correspondenceLines,
        instanceIndex,
        languages.length
    );

    if (!entries) {
        return;
    }


    /*
     * One list of parts per language.
     *
     * A language without a vector in this instance
     * is simply not shown for this instance.
     */
    const translationParts = [];

    for (let k = 0; k < vectorLines.length; k++) {

        if (withoutNotes(vectorLines[k]).includes("=")) {
            showError(
                `Instance ${instanceIndex + 1}: a line with "=" ` +
                `comes after the vector.`
            );
            return;
        }

        const parts = parseVector(
            withoutNotes(vectorLines[k]),
            entries,
            k,
            instanceIndex,
            languages[k]
        );

        if (!parts) {
            return;
        }

        translationParts.push(parts);
    }


    createInstance(
        entries,
        translationParts,
        instanceIndex
    );
}


/*
 * A line without its notes: everything before the first ";".
 */
function withoutNotes(line) {

    const semicolon = line.indexOf(";");

    return semicolon === -1 ? line : line.substring(0, semicolon);
}


/*
 * The notes of a line: everything after the first ";",
 * or null when the line has no notes.
 */
function notesOf(line) {

    const semicolon = line.indexOf(";");

    return semicolon === -1 ? null : line.substring(semicolon + 1);
}


/*
 * The part of a line's notes that readers see:
 * everything after "^" when the notes start with it
 * (";^ …"), or after ";^" further on (";private ;^ …").
 * null when there is none.
 */
function visibleNoteOf(notes) {

    if (notes === null) {
        return null;
    }

    if (notes.trimStart().startsWith("^")) {
        return notes.trimStart().substring(1);
    }

    const marker = notes.indexOf(";^");

    return marker === -1 ? null : notes.substring(marker + 2);
}


/*
 * Split a visible note into its parts, like the columns
 * of a line ("=" between the parts), for a text with
 * languageCount languages:
 *
 *     one part                → the same note for every language
 *     one part per language   → one note per language
 *     one part more           → the 1st for every language,
 *                               then one per language
 *
 * Returns { general, languages: [...] } or null.
 */
function parseNote(noteText, languageCount) {

    if (noteText === null || noteText.trim() === "") {
        return null;
    }

    const parts = noteText.split("=").map(part => part.trim());

    let general = null;
    let perLanguage = [];

    if (parts.length === 1) {
        general = parts[0];
    } else if (parts.length > languageCount) {
        general = parts[0];
        perLanguage = parts.slice(1);
    } else {
        perLanguage = parts;
    }

    const note = {
        general: general || null,
        languages: perLanguage.map(part => part || null)
    };

    return noteHasText(note) ? note : null;
}


function noteHasText(note) {

    return Boolean(note) &&
        (Boolean(note.general) || note.languages.some(text => text));
}


/*
 * A Pāḷi word reduced to its letters, so that "Pana,",
 * "pan-" and "-’ti." compare as "pana", "pan" and "ti".
 */
function normalizeWord(word) {

    return String(word)
        .normalize("NFC")
        .toLowerCase()
        .replace(/[^\p{L}\p{M}]/gu, "");
}


/*
 * The shared glossary (texts/glossary.txt): notes for
 * words that come back often, in every text.
 *
 *     # a comment
 *     languages = English = Română = Deutsch
 *     pana, pan ;^ (particle) = but, now = iar, însă = aber, nun
 *
 * Before ";" the forms of the word, separated by commas;
 * after it the note, in the format of the notes in the
 * texts, with the languages in the order given by the
 * "languages" line.
 *
 * Returns { languages: [...], notes: Map(form → note text) }.
 */
function parseGlossary(content) {

    const glossary = {
        languages: [],
        notes: new Map()
    };

    String(content || "")
        .replace(/\r/g, "")
        .split("\n")
        .forEach(rawLine => {

            const line = rawLine.trim();

            if (line === "" || line.startsWith("#")) {
                return;
            }

            if (/^languages\s*=/i.test(line)) {

                glossary.languages = line
                    .split("=")
                    .slice(1)
                    .map(language => language.trim());

                return;
            }

            const semicolon = line.indexOf(";");

            if (semicolon === -1) {
                return;
            }

            const noteText = line
                .substring(semicolon + 1)
                .replace(/^\s*\^/, "");

            line
                .substring(0, semicolon)
                .split(",")
                .map(normalizeWord)
                .filter(form => form !== "")
                .forEach(form => glossary.notes.set(form, noteText));
        });

    return glossary;
}


/*
 * The glossary's note for a Pāḷi word, with its
 * languages put in the order of this text's languages.
 */
function glossaryNote(paali) {

    if (!textGlossary) {
        return null;
    }

    /*
     * The whole line ("kho"), or else its first word
     * ("saññā ca h’idaṃ" → saññā, "ca pana" → ca).
     */
    const candidates = [paali, paali.trim().split(/\s+/)[0]].map(normalizeWord);

    const form = candidates.find(candidate => textGlossary.notes.has(candidate));

    if (form === undefined) {
        return null;
    }

    const noteText = textGlossary.notes.get(form);

    const glossaryLanguages = textGlossary.languages;

    const note = parseNote(noteText, glossaryLanguages.length);

    if (!note) {
        return null;
    }

    return {
        key: "glossary:" + noteText,
        general: note.general,
        languages: textLanguages.map(language => {

            const index = glossaryLanguages.indexOf(language);

            return index === -1 ? null : (note.languages[index] || null);
        })
    };
}


function parseEntries(lines, instanceIndex, languageCount) {

    const entries = [];


    lines.forEach((line, index) => {

        /*
         * Pāḷi = first translation = second translation ... ; notes
         *
         * Everything after the first ";" is notes. They are
         * private (not shown), except a note that starts
         * with "^", which readers see in a box on the word:
         *
         *     kallaṃ = correct = corect ;^ proper = potrivit
         *     kallaṃ = correct = corect ; private ;^ proper = potrivit
         */
        const columns = withoutNotes(line).split("=");

        let paali = columns[0].trim();

        const translations = columns
            .slice(1)
            .map(column => column.trim());

        /*
         * The word's own note wins over the glossary's.
         */
        const ownNoteText = visibleNoteOf(notesOf(line));

        const ownNote = parseNote(ownNoteText, languageCount);

        if (ownNote) {
            ownNote.key = "own:" + normalizeWord(paali) + ":" + ownNoteText.trim();
        }

        const note = ownNote || glossaryNote(paali);


        /*
         * The hyphens tell us whether this entry
         * is joined to the preceding/following entry.
         */
        const startsWithHyphen = paali.startsWith("-");
        const endsWithHyphen = paali.endsWith("-");


        // Remove the joining hyphens from the displayed text.
        paali = paali.replace(/^-/, "");
        paali = paali.replace(/-$/, "");


        entries.push({
            id: `i${instanceIndex}-t${index + 1}`,
            number: index + 1,
            paali: paali,
            translations: translations,
            note: note,
            startsWithHyphen: startsWithHyphen,
            endsWithHyphen: endsWithHyphen
        });
    });


    return entries;
}


function parseVector(vectorLine, entries, languageIndex, instanceIndex, language) {

    const tokens = vectorLine.trim().split(/\s+/);

    const result = [];


    for (const token of tokens) {

        /*
         * A number refers to an entry.
         */
        if (/^\d+$/.test(token)) {

            const number = parseInt(token, 10);

            if (number < 1 || number > entries.length) {

                showError(
                    `Instance ${instanceIndex + 1} (${language}): ` +
                    `vector refers to entry ${number}, ` +
                    `but there are only ${entries.length} entries.`
                );

                return null;
            }


            const entry = entries[number - 1];

            const text = entry.translations[languageIndex];

            /*
             * An empty translation ("-s- =") is allowed:
             * only a missing column is an error.
             */
            if (text === undefined) {

                showError(
                    `Instance ${instanceIndex + 1} (${language}): ` +
                    `entry ${number} ("${entry.paali}") ` +
                    `has no ${language} translation.`
                );

                return null;
            }


            result.push({
                type: "entry",
                id: entry.id,
                text: text
            });

        } else {

            /*
             * Anything that isn't a number is literal text.
             *
             * Examples:
             *
             *     is
             *     of
             *     with
             *     according
             */
            result.push({
                type: "literal",
                text: token
            });
        }
    }


    return result;
}


function createInstance(entries, translationParts, instanceIndex) {

    const instance = document.createElement("div");

    instance.className = "paali-instance";


    /*
     * =====================================
     * PĀḶI
     * =====================================
     *
     * Headings have no entries, so they have no Pāḷi line.
     */

    if (entries.length > 0) {

        const paaliLine = document.createElement("div");

        paaliLine.className = "paali-line";


        entries.forEach((entry, index) => {

            const span = document.createElement("span");

            span.className = "alignment";
            span.dataset.id = entry.id;

            span.textContent = entry.paali;

            addHoverEvents(span);

            /*
             * A word that no number line uses (an emphatic
             * particle such as kho, vā, pi) is shown lighter.
             * Headings have no number lines, so nothing there.
             */
            const used = translationParts.some(parts =>
                parts.some(part => part.type === "entry" && part.id === entry.id)
            );

            const grey = !used && translationParts.length > 0;

            if (grey) {
                span.classList.add("untranslated");
            }

            /*
             * A note on a grey word is shown every time; on a
             * translated word only the first time the same
             * note comes up in the text.
             */
            entry.noteShown = Boolean(entry.note) &&
                (grey || !shownNotes.has(entry.note.key));

            if (entry.noteShown) {
                shownNotes.add(entry.note.key);
                addNote(span, entry.note, null);
            }

            paaliLine.appendChild(span);


            /*
             * Decide whether to put a space after this
             * Pāḷi element.
             *
             * Example:
             *
             *     dukkha- + -nirodhaṃ
             *
             * becomes:
             *
             *     dukkhanirodhaṃ
             */
            if (index < entries.length - 1) {

                const next = entries[index + 1];

                const sameWord =
                    entry.endsWithHyphen ||
                    next.startsWithHyphen;


                if (!sameWord) {

                    paaliLine.appendChild(
                        document.createTextNode(" ")
                    );
                }
            }
        });

        instance.appendChild(paaliLine);
    }


    /*
     * =====================================
     * TRANSLATIONS (one line per language)
     * =====================================
     */

    translationParts.forEach((parts, languageIndex) => {

        const translationLine = document.createElement("div");

        translationLine.className =
            `translation-line lang-${languageIndex}`;

        translationLine.dataset.lang = languageIndex;


        parts.forEach((part, index) => {

            if (part.type === "entry") {

                const span = document.createElement("span");

                span.className = "alignment";
                span.dataset.id = part.id;

                span.textContent = part.text;

                addHoverEvents(span);

                /*
                 * A translated word shows the note in its
                 * own language only (and the note for all).
                 */
                const entry = entries.find(item => item.id === part.id);

                if (entry && entry.noteShown &&
                    (entry.note.general || entry.note.languages[languageIndex])) {
                    addNote(span, entry.note, languageIndex);
                }

                translationLine.appendChild(span);

            } else {

                translationLine.appendChild(
                    document.createTextNode(part.text)
                );
            }


            /*
             * Put a space between vector elements.
             */
            if (index < parts.length - 1) {

                translationLine.appendChild(
                    document.createTextNode(" ")
                );
            }
        });

        instance.appendChild(translationLine);
    });


    container.appendChild(instance);
}


/*
 * Checkboxes to show or hide each translation.
 *
 * Only shown when a text has more than one language.
 * The reader's choice is remembered in the browser.
 */
function createLanguageControls(languages) {

    if (languages.length < 2) {
        return;
    }

    const controls = document.createElement("div");

    controls.className = "language-controls";


    languages.forEach((language, languageIndex) => {

        const storageKey = `paali2english.show.${language}`;

        let visible = true;

        try {
            visible = localStorage.getItem(storageKey) !== "hidden";
        } catch (error) {
            // Storage may be unavailable; show everything.
        }


        const label = document.createElement("label");

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = visible;

        label.appendChild(checkbox);
        label.appendChild(document.createTextNode(" " + language));

        controls.appendChild(label);


        const apply = () => {

            // On <body>, so it also hides the subtitles in the header.
            document.body.classList.toggle(
                `hide-lang-${languageIndex}`,
                !checkbox.checked
            );
        };

        checkbox.addEventListener("change", () => {

            apply();

            try {
                localStorage.setItem(
                    storageKey,
                    checkbox.checked ? "shown" : "hidden"
                );
            } catch (error) {
                // Ignore: the choice just won't be remembered.
            }
        });

        apply();
    });


    container.parentNode.insertBefore(controls, container);
}


function addHoverEvents(span) {

    span.addEventListener("mouseenter", () => {

        const id = span.dataset.id;

        document
            .querySelectorAll(
                `.alignment[data-id="${id}"]`
            )
            .forEach(element => {
                element.classList.add("highlight");
            });
    });


    span.addEventListener("mouseleave", () => {

        const id = span.dataset.id;

        document
            .querySelectorAll(
                `.alignment[data-id="${id}"]`
            )
            .forEach(element => {
                element.classList.remove("highlight");
            });
    });
}


/*
 * =====================================
 * NOTE BOX
 * =====================================
 *
 * A word with a note opens a box under it: on hover,
 * on keyboard focus, or on a tap (phones). A tap or a
 * click keeps it open until the reader taps elsewhere.
 *
 * On a Pāḷi word (languageIndex null) the box shows the
 * note for every language that is ticked; on a translated
 * word, only the note in that word's language.
 */
let noteBox = null;
let noteOwner = null;
let notePinned = false;


function addNote(span, note, languageIndex) {

    span.classList.add(languageIndex === null ? "has-note" : "has-note-quiet");

    if (languageIndex === null) {
        span.tabIndex = 0;
    }

    span.addEventListener("mouseenter", () => {
        if (!notePinned) {
            showNote(span, note, languageIndex);
        }
    });

    span.addEventListener("mouseleave", () => {
        if (!notePinned) {
            hideNote();
        }
    });

    span.addEventListener("focus", () => showNote(span, note, languageIndex));

    span.addEventListener("blur", () => {
        if (!notePinned) {
            hideNote();
        }
    });

    span.addEventListener("click", event => {

        event.stopPropagation();

        if (notePinned && noteOwner === span) {
            hideNote();
            return;
        }

        showNote(span, note, languageIndex);
        notePinned = true;
    });
}


function languageShown(languageIndex) {

    return !document.body.classList.contains(`hide-lang-${languageIndex}`);
}


function showNote(span, note, languageIndex) {

    const items = [];

    if (note.general) {
        items.push({ label: null, text: note.general });
    }

    if (languageIndex === null) {

        const shown = note.languages
            .map((text, k) => ({ text: text, k: k }))
            .filter(item => item.text && languageShown(item.k));

        shown.forEach(item => {
            items.push({
                label: shown.length > 1 ? textLanguages[item.k] : null,
                text: item.text
            });
        });

    } else if (note.languages[languageIndex]) {

        items.push({ label: null, text: note.languages[languageIndex] });
    }

    if (items.length === 0) {
        hideNote();
        return;
    }


    if (!noteBox) {
        noteBox = document.createElement("div");
        noteBox.className = "note-box";
        noteBox.setAttribute("role", "tooltip");
        document.body.appendChild(noteBox);
    }

    noteBox.innerHTML = "";

    items.forEach(item => {

        const row = document.createElement("div");

        row.className = "note-item";

        if (item.label) {

            const label = document.createElement("span");

            label.className = "note-label";
            label.textContent = item.label;

            row.appendChild(label);
        }

        row.appendChild(document.createTextNode(item.text));

        noteBox.appendChild(row);
    });


    /*
     * Under the word, kept inside the window.
     */
    noteBox.style.display = "block";
    noteBox.style.left = "0px";

    const rect = span.getBoundingClientRect();
    const width = noteBox.offsetWidth;
    const pageWidth = document.documentElement.clientWidth;

    const left = Math.max(
        8,
        Math.min(rect.left, pageWidth - width - 8)
    );

    noteBox.style.left = (left + window.scrollX) + "px";
    noteBox.style.top = (rect.bottom + window.scrollY + 6) + "px";

    noteOwner = span;
    notePinned = false;
}


function hideNote() {

    if (noteBox) {
        noteBox.style.display = "none";
    }

    noteOwner = null;
    notePinned = false;
}


document.addEventListener("click", () => {
    if (notePinned) {
        hideNote();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        hideNote();
    }
});


function showError(message) {

    const error = document.createElement("div");

    error.className = "error";

    error.textContent = message;

    container.appendChild(error);
}