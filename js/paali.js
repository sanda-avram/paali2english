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
        `${text.title} — Pāḷi2English`;

    const header =
        document.getElementById("text-header");

    header.innerHTML = "";

    const title =
        document.createElement("h2");

    title.textContent = text.title;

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
     * Subtitle.
     */
    if (text.subtitle) {

        const subtitle =
            document.createElement("p");

        subtitle.className = "subtitle";

        subtitle.textContent = text.subtitle;

        header.appendChild(subtitle);
    }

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
            processText(content);
        })
        .catch(error => {

            console.error(error);

            showError(error.message);
        });
}


function processText(text) {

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


    // Process every instance.
    instances.forEach((instanceLines, instanceIndex) => {
        processInstance(instanceLines, instanceIndex);
    });
}


function processInstance(lines, instanceIndex) {

    /*
     * Find the first line without "=".
     *
     * Everything before it consists of
     * Pāḷi = English correspondence lines.
     *
     * That first line is the vector.
     */
    let vectorIndex = -1;

    for (let i = 0; i < lines.length; i++) {

        if (!lines[i].includes("=")) {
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
    const vectorLine = lines[vectorIndex];


    const entries = parseEntries(
        correspondenceLines,
        instanceIndex
    );

    if (!entries) {
        return;
    }


    const englishParts = parseVector(
        vectorLine,
        entries,
        instanceIndex
    );

    if (!englishParts) {
        return;
    }


    createInstance(
        entries,
        englishParts,
        instanceIndex
    );
}


function parseEntries(lines, instanceIndex) {

    const entries = [];


    lines.forEach((line, index) => {

        const equalSign = line.indexOf("=");

        if (equalSign === -1) {
            showError(
                `Instance ${instanceIndex + 1}, line ${index + 1}: ` +
                `missing "=".`
            );
            return;
        }


        let paali = line
            .substring(0, equalSign)
            .trim();

        let english = line
            .substring(equalSign + 1)
            .trim();


        /*
         * Optional details after ";"
         *
         * They are currently stored but not displayed.
         */
        let details = "";

        const semicolon = english.indexOf(";");

        if (semicolon !== -1) {

            details = english
                .substring(semicolon + 1)
                .trim();

            english = english
                .substring(0, semicolon)
                .trim();
        }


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
            english: english,
            details: details,
            startsWithHyphen: startsWithHyphen,
            endsWithHyphen: endsWithHyphen
        });
    });


    return entries;
}


function parseVector(vectorLine, entries, instanceIndex) {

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
                    `Instance ${instanceIndex + 1}: ` +
                    `vector refers to entry ${number}, ` +
                    `but there are only ${entries.length} entries.`
                );

                return null;
            }


            const entry = entries[number - 1];


            result.push({
                type: "entry",
                id: entry.id,
                text: entry.english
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


function createInstance(entries, englishParts, instanceIndex) {

    const instance = document.createElement("div");

    instance.className = "paali-instance";


    /*
     * =====================================
     * PĀḶI
     * =====================================
     */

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


    /*
     * =====================================
     * ENGLISH
     * =====================================
     */

    const englishLine = document.createElement("div");

    englishLine.className = "english-line";


    englishParts.forEach((part, index) => {

        if (part.type === "entry") {

            const span = document.createElement("span");

            span.className = "alignment";
            span.dataset.id = part.id;

            span.textContent = part.text;

            addHoverEvents(span);

            englishLine.appendChild(span);

        } else {

            englishLine.appendChild(
                document.createTextNode(part.text)
            );
        }


        /*
         * Put a space between vector elements.
         */
        if (index < englishParts.length - 1) {

            englishLine.appendChild(
                document.createTextNode(" ")
            );
        }
    });


    instance.appendChild(paaliLine);
    instance.appendChild(englishLine);

    container.appendChild(instance);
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