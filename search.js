
/* =========================================================
   STILE EDGE - SITE SEARCH
========================================================= */

(() => {

    const header = document.querySelector(".site-header");
    const navigation = document.querySelector(".desktop-nav");
    const trigger = document.querySelector(".site-search-trigger");
    const mobileTrigger = document.querySelector(".mobile-search-trigger");
    const closeButton = document.querySelector(".site-search-close");
    const form = document.querySelector("#site-search");
    const input = document.querySelector("#site-search-input");
    const resultsPanel = document.querySelector(".site-search-results");
    const resultsList = document.querySelector("#site-search-results");
    const status = document.querySelector(".site-search-status");
    const menuButton = document.querySelector(".menu-button");

    if (
        !header || !navigation || !trigger ||
        !closeButton || !form || !input ||
        !resultsPanel || !resultsList || !status
    ) {
        return;
    }

    /* Search index */

    const searchIndex = [
        {
            title: "Half Bullnose",
            url: "profiles.html#half-bullnose",
            keywords: "bullnose bull nose half round rounded pool coping stairs skirting"
        },
        {
            title: "Full Bullnose",
            url: "profiles.html#full-bullnose",
            keywords: "bullnose bull nose fully rounded round edge pool coping overhang"
        },
        {
            title: "Flat Edge Bevel",
            url: "profiles.html#flat-edge-bevel",
            keywords: "bevel bevelled beveled square straight flat edge pool coping"
        },
        {
            title: "Pencil Round",
            url: "profiles.html#pencil-round",
            keywords: "pencil round rounded soft edge steps coping"
        },
       {
            title: "Laminated Full Bullnose",
            url: "profiles.html#laminated-full-bullnose",
            keywords: "laminated laminate full bullnose rounded thick edge pool coping"
        },
        {
            title: "Laminated Round Edge",
            url: "profiles.html#laminated-round-edge",
            keywords: "laminated laminate round rounded upper edge thick coping"
        },
        {
            title: "Laminated Flat Edge Bevel",
            url: "profiles.html#laminated-flat-edge-bevel",
            keywords: "laminated laminate flat square bevel bevelled beveled thick edge"
        },
        {
            title: "Round Edge Apron",
            url: "profiles.html#round-edge-apron",
            keywords: "round rounded apron fascia vertical deep edge pool coping"
        },
        {
            title: "Mitred Apron",
            url: "profiles.html#mitred-apron",
            keywords: "mitre mitred miter mitered apron corner architectural edge"
        },
        {
            title: "Flat Edge Bevel Apron",
            url: "profiles.html#flat-edge-bevel-apron",
            keywords: "apron fascia vertical thick deep bevel bevelled beveled square edge"
        },
        {
            title: "Step Tread Grooves",
            url: "profiles.html#step-tread-grooves",
            keywords: "stair stairs staircase step steps nosing grooves grip tread slip"
        },
        {
            title: "Custom Profiles",
            url: "profiles.html#custom-profiles",
            keywords: "custom tile profiling cutting machining special edge"
        },
        {
            title: "Pool Coping",
            url: "designideas.html#pool-coping",
            keywords: "pool pools swimming water coping poolside tiles"
        },
        {
            title: "Stairs and Step Treads",
            url: "designideas.html#stairs-step-treads",
            keywords: "stairs stair staircase steps nosing treads"
        },
        {
            title: "Skirting and Borders",
            url: "designideas.html#skirting-borders",
            keywords: "skirting skirting boards borders wall floor"
        },
        {
            title: "Architectural Edges",
            url: "designideas.html#architectural-edges",
            keywords: "architectural edges aprons mitre laminated"
        },
        {
            title: "All Tile Profiles",
            url: "profiles.html",
            keywords: "tiles tile types porcelain ceramic stone travertine profiles services products"
        },
        {
            title: "Tile Brochure (PDF)",
            url: "documents/tile-brochure.pdf",
            keywords: "brochure catalogue catalog pdf download printable product guide specifications"
        },
        {
            title: "Project Gallery",
            url: "gallery.html",
            keywords: "gallery photos pictures images examples projects inspiration"
        },
        {
            title: "About Stile Edge",
            url: "about.html",
            keywords: "about company business history team"
        },
        {
            title: "Careers — Work with Stile Edge",
            url: "about.html#careers",
            keywords: "career careers job jobs employment recruitment hiring vacancy vacancies work worker factory labourer laborer machine operator apprentice apprenticeship trainee training resume cv apply application join team staff"
        },
        {
            title: "Request a Quote",
            url: "contact.html#contact-form",
            keywords: "quote pricing price prices cost costs enquiry inquiry estimate"
        },
        {
            title: "Contact Details",
            url: "contact.html#contact-details",
            keywords: "contact phone telephone email address location hours opening where directions"
        }
    ];

    /* Normalise search terms */

    function normalise(value) {
        return value
            .toLowerCase()
            .replace(/bull[\s-]*nose/g, "bullnose")
            .replace(/[^a-z0-9]+/g, " ")
            .trim();
    }

    /* Filter and display results */

    function renderResults() {

        const query = normalise(input.value);

        resultsList.replaceChildren();
        resultsPanel.hidden = !query;

        if (!query) {
            status.textContent = "";
            return;
        }

        const words = query.split(/\s+/);

        const matches = searchIndex.filter(item => {

            const searchable = normalise(
                item.title + " " + item.keywords
            );

            return words.every(word =>
                searchable.includes(word)
            );
        });

        status.textContent = matches.length
            ? `${matches.length} matching results`
            : "No results. Try another search term.";

        matches.forEach(item => {

            const li = document.createElement("li");
            const link = document.createElement("a");

            link.href = item.url;
            link.textContent = item.title;

            link.addEventListener("click", () => {
                closeSearch(false);
            });

            li.appendChild(link);
            resultsList.appendChild(li);
        });
    }

    /* Open search */

    function openSearch() {

        if (
            menuButton &&
            menuButton.getAttribute("aria-expanded") === "true"
        ) {
            menuButton.click();
        }

        header.classList.add("is-search-open");

        navigation.hidden = true;
        form.hidden = false;

        trigger.setAttribute("aria-expanded", "true");
        mobileTrigger?.setAttribute("aria-expanded", "true");

        input.value = "";
        renderResults();
        input.focus();
    }

    /* Close search */

    function closeSearch(returnFocus = true) {

        header.classList.remove("is-search-open");

        form.hidden = true;
        navigation.hidden = false;

        trigger.setAttribute("aria-expanded", "false");
        mobileTrigger?.setAttribute("aria-expanded", "false");

        if (returnFocus) {

            if (window.matchMedia("(max-width: 960px)").matches) {
                mobileTrigger?.focus();
            } else {
                trigger.focus();
            }
        }
    }

    /* Event listeners */

    trigger.addEventListener("click", openSearch);
    mobileTrigger?.addEventListener("click", openSearch);

    closeButton.addEventListener("click", () => {
        closeSearch();
    });

    input.addEventListener("input", renderResults);

    form.addEventListener("submit", event => {

        event.preventDefault();

        const links = resultsList.querySelectorAll("a");

        if (links.length === 1) {
            links[0].click();
        } else if (links.length > 1) {
            links[0].focus();
        }
    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape" && !form.hidden) {
            event.preventDefault();
            closeSearch();
        }
    });

    menuButton?.addEventListener("click", () => {

        if (!form.hidden) {
            closeSearch(false);
        }
    });

    /* Enable search only after successful initialisation */

    header.classList.add("has-site-search");
    trigger.hidden = false;

    if (mobileTrigger) {
        mobileTrigger.hidden = false;
    }

})();
