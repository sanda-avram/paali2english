const catalogue = document.getElementById("catalogue");
const searchInput = document.getElementById("search");
const textDisplay = document.getElementById("text-display");

let texts = [];


/*
 * Load the catalogue.
 */

fetch("data/texts.json")
    .then(response => {

        if (!response.ok) {
            throw new Error("Unable to load data/texts.json");
        }

        return response.json();
    })
    .then(data => {

        texts = data.texts || [];

        displayCatalogue(texts);
    })
    .catch(error => {

        console.error(error);

        catalogue.innerHTML = `
            <p class="error">
                Unable to load the text catalogue.
            </p>
        `;
    });



/*
 * Search.
 */

searchInput.addEventListener("input", function () {

    /*
     * Every word typed must appear somewhere,
     * in any order: "Sanda Avram" finds
     * "Sanda-Maria Avram", "pali" finds "Pāḷi".
     */
    const words = normalizeForSearch(searchInput.value)
        .split(" ")
        .filter(word => word !== "");

    if (words.length === 0) {
        displayCatalogue(texts);
        return;
    }

    const filtered = texts.filter(text => {

        const haystack = searchableText(text);

        return words.every(word => haystack.includes(word));
    });

    displayCatalogue(filtered);
});



/*
 * Create one searchable string containing
 * the important metadata of a text.
 */

function searchableText(text) {

    const searchable = [
        text.id,
        text.type,
        text.scope,
        text.paragraph,
        text.reference,
        text.title,
        text.fragmentTitle,
        text.subtitle,

        text.source?.name,

        ...textTranslations(text).flatMap(translation => [
            translation.language,
            translation.subtitle,
            translation.fragmentTitle,
            translation.translator,
            translation.date,
            translation.revision
        ])

    ]
        .filter(value => value !== undefined && value !== null)
        .join(" ");

    return " " + normalizeForSearch(searchable) + " ";
}



/*
 * Make text easy to compare:
 *
 *     - lowercase;
 *     - without diacritics (Pāḷi → pali, Română → romana);
 *     - hyphens and punctuation become spaces
 *       (Sanda-Maria → sanda maria), but dots stay
 *       so that references like 22.59 still match.
 */

function normalizeForSearch(value) {

    return String(value)
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}.]+/gu, " ")
        .trim();
}



/*
 * Display the complete catalogue or
 * the filtered search results.
 */

function displayCatalogue(items) {

    catalogue.innerHTML = "";

    if (items.length === 0) {

        catalogue.innerHTML = `
            <p class="no-results">
                No texts found.
            </p>
        `;

        return;
    }


    /*
     * Separate the two main categories.
     */

    const suttas = items.filter(
        text => text.type === "sutta"
    );

    const chanting = items.filter(
        text => text.type === "chanting"
    );


    if (suttas.length > 0) {
        createCategory("Suttas", suttas);
    }

    if (chanting.length > 0) {
        createCategory("Chanting", chanting);
    }


    /*
     * In case a future type is introduced,
     * display it rather than silently ignoring it.
     */

    const otherTypes = [
        ...new Set(
            items
                .map(text => text.type)
                .filter(type =>
                    type !== "sutta" &&
                    type !== "chanting"
                )
        )
    ];


    otherTypes.forEach(type => {

        const other = items.filter(
            text => text.type === type
        );

        createCategory(
            capitalize(type),
            other
        );
    });
}



/*
 * Create a category section.
 */

function createCategory(title, items) {

    const section = document.createElement("section");

    section.className = "catalogue-category";


    const heading = document.createElement("h2");

    heading.textContent = title;

    section.appendChild(heading);


    const list = document.createElement("div");

    list.className = "text-list";


    items.forEach(text => {

        list.appendChild(
            createTextEntry(text)
        );
    });


    section.appendChild(list);

    catalogue.appendChild(section);
}



/*
 * Create one catalogue entry.
 */

function createTextEntry(text) {

    const article = document.createElement("article");

    article.className = "text-entry";


    /*
     * Title.
     */

    const title = document.createElement("strong");

    // title.textContent = text.title + ', ';

    article.appendChild(title);

    const link = document.createElement("a");
    link.className = "text-link";
    link.href = `text.html?id=${encodeURIComponent(text.id)}`;
    link.textContent = text.title;
    title.appendChild(link);


    /*
     * Subtitle.
     */

    const subtitleText = textSubtitle(text);

    if (subtitleText) {

        const subtitle = document.createElement("em");

        subtitle.className = "subtitle";

        subtitle.textContent = ', ' + subtitleText + ', ';

        article.appendChild(subtitle);
    }


    /*
     * Reference and scope.
     */

    const information = document.createElement("small");

    information.className = "text-information";


    if (text.reference) {

        const reference = document.createElement("span");

        reference.textContent =  text.reference + ', ' ;

        information.appendChild(reference);
    }


    if (text.scope) {

        const scope = document.createElement("span");

        if (text.scope === "fragment") {

            /*
             * A fragment shows its own title, with the
             * Pāḷi name in bold:
             * "Fragment: Pacchimabuddhovādapāṭha — The Buddha’s Last Exhortation".
             */
            const first = textTranslations(text)[0] || {};

            scope.appendChild(document.createTextNode("Fragment"));

            if (text.fragmentTitle || first.fragmentTitle) {
                scope.appendChild(document.createTextNode(": "));
            }

            if (text.fragmentTitle) {

                const paali = document.createElement("strong");

                paali.textContent = text.fragmentTitle;

                scope.appendChild(paali);

                if (first.fragmentTitle) {
                    scope.appendChild(document.createTextNode(" — "));
                }
            }

            if (first.fragmentTitle) {
                scope.appendChild(document.createTextNode(first.fragmentTitle));
            }

            scope.appendChild(document.createTextNode(", "));

        } else {

            scope.textContent = "Full text" + ', ';
        }

        information.appendChild(scope);
    }


    /*
     * Date of the last revision: the newest date of
     * any of its translations (dates are YYYY-MM-DD).
     */
    const dates = textTranslations(text)
        .map(item => item.date)
        .filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date || ""))
        .sort();

    if (dates.length > 0) {

        const revised = document.createElement("span");

        revised.className = "revision-date";
        revised.textContent = "last revised " + dates[dates.length - 1];

        information.appendChild(revised);
    }


    article.appendChild(information);


    /*
     * Translation information.
     */

    const translations = textTranslations(text);

    if (translations.length > 0) {

        const translation = document.createElement("small");

        translation.className = "translation-information";

        let informationText = " Translation to · " +
            translations
                .map(item => item.language)
                .join(" · ") + " · ";

        // if (text.translation.translator) {

        //     informationText +=
        //         " · " + text.translation.translator;
        // }

        // if (text.translation.date) {

        //     informationText +=
        //         " · " + text.translation.date + " · ";
        // }

        translation.textContent = informationText;

        article.appendChild(translation);
    }


    /*
     * Open button.
     */

    const button = document.createElement("button");

    button.className = "open-text";

    button.textContent = "Open text";

    button.addEventListener("click", function () {
        window.location.href = `text.html?id=${encodeURIComponent(text.id)}`;
    });


    article.appendChild(button);


    return article;
}



/*
 * Load the selected text file.
 *
 * For now we simply display its contents.
 * The alignment renderer will replace this
 * part later.
 */

function loadText(text) {

    textDisplay.innerHTML = `
        <div class="selected-text-header">
            <h2>${escapeHTML(text.title)}</h2>
        </div>

        <p class="loading">
            Loading text...
        </p>
    `;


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
             * Temporary display.
             *
             * Later this will become:
             *
             * processText(content)
             */
            textDisplay.innerHTML = "";

            const heading =
                document.createElement("h2");

            heading.textContent = text.title;

            textDisplay.appendChild(heading);


            const pre =
                document.createElement("pre");

            pre.textContent = content;

            textDisplay.appendChild(pre);


            /*
             * Scroll to the selected text.
             */

            textDisplay.scrollIntoView({
                behavior: "smooth"
            });
        })
        .catch(error => {

            console.error(error);

            textDisplay.innerHTML = `
                <p class="error">
                    Unable to load the selected text.
                </p>
            `;
        });
}



/*
 * Capitalize a string.
 */

function capitalize(value) {

    return value.charAt(0).toUpperCase()
        + value.slice(1);
}



/*
 * Basic HTML escaping.
 *
 * This is useful because metadata will eventually
 * be inserted into generated HTML.
 */

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}



/*
 * The translations of a text as a list.
 *
 * Accepts both "translations": [ ... ]
 * and the older "translation": { ... }.
 */

function textTranslations(text) {

    if (Array.isArray(text.translations)) {
        return text.translations;
    }

    return text.translation ? [text.translation] : [];
}



/*
 * The subtitle shown in the catalogue: the one of the
 * first translation (normally English), or the older
 * top-level "subtitle".
 */

function textSubtitle(text) {

    const first = textTranslations(text)[0] || {};

    return first.subtitle || text.subtitle;
}

