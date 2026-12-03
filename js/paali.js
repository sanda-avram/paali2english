const container = document.getElementById("paali-text");
    container.textContent='';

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
     * Load the text file.
     */
    fetch(text.file)
        .then(response => {

            if (!response.ok) {
                throw new Error(
                    `Unable to load ${text.file}`
                );
            }

            return response.text();
        })
        .then(content => {

            /*
             * This is where our existing
             * Pāḷi text parser/rendering starts.
             */
            processText(content, getTranslations(text));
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


function processText(text, translations) {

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
        instanceIndex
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


function parseEntries(lines, instanceIndex) {

    const entries = [];


    lines.forEach((line, index) => {

        /*
         * Pāḷi = first translation = second translation ... ; notes
         *
         * Everything after the first ";" is notes, one per
         * language, also separated by "=":
         *
         *     rūpe: = of form = despre formă ; over form = asupra formei
         *
         * Notes are currently stored but not displayed.
         */
        const columns = withoutNotes(line).split("=");

        const notes = notesOf(line);

        let paali = columns[0].trim();

        const translations = columns
            .slice(1)
            .map(column => column.trim());

        const details = notes === null
            ? []
            : notes.split("=").map(note => note.trim());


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
            details: details,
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


function showError(message) {

    const error = document.createElement("div");

    error.className = "error";

    error.textContent = message;

    container.appendChild(error);
}