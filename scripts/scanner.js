var allText = [];
function findChapter(doc = window.document, parentDepth = 4) {
    const results = [];

    // Match:
    // Chapter 25
    // chapter 25.5
    // Ch. 25
    // Ch 25
    const chapterRegex = /\b(?:chapter|ch\.?)\s*#?\s*\d+(?:\.\d+)?(?:\s*[-:]\s*[\w.-]+)?/gi;

    const walker = doc.createTreeWalker(
        doc.body || doc.documentElement,
        NodeFilter.SHOW_TEXT,
        (node) => {
            // Accept only text nodes that contain non-whitespace characters
            return node.textContent.trim().length > 0
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_REJECT;
        }
    );

    let node;

    while ((node = walker.nextNode())) {
        const text = node.textContent.trim();
        allText.push(text)


        // Reset regex state before extracting matches.
        chapterRegex.lastIndex = 0;

        const matches = [...text.matchAll(chapterRegex)];

        for (const match of matches) {
            const ancestors = [];
            let current = node.parentElement;

            // Collect configurable number of parent elements.
            for (let i = 0; current && i < parentDepth; i++) {
                ancestors.push({
                    depth: i + 1,
                    tagName: current.tagName,
                    id: current.id,
                    className: current.className,
                    text: current.innerText?.trim() || "",
                    html: current.outerHTML
                });

                current = current.parentElement;
            }

            results.push({
                match: match[0],
                text: text,
                element: node.parentElement,
                ancestors: ancestors
            });
        }
    }

    return results;
}


function findTitle(result) {
    const candidates = [];

    for (const ancestor of result.ancestors) {
        if(!ancestor.element) continue;

        const elements = ancestor.element.querySelectorAll(
            "h1, h2, h3, a, img[alt], [title]"
        );

        for (const element of elements) {
            const value =
                element.getAttribute("alt") ||
                element.getAttribute("title") ||
                element.innerText?.trim();

            if (!value) continue;

            if (
                value.length < 3 ||
                value.length > 200
            ) continue;

            candidates.push({
                value,
                tagName: element.tagName,
                className: element.className,
                depth: ancestor.depth
            });
        }

        // Also preserve the complete parent text for inspection.
        candidates.push({
            value: ancestor.text,
            tagName: ancestor.tagName,
            className: ancestor.className,
            depth: ancestor.depth,
            source: "parent-text"
        });
    }

    return candidates;
}

function parseMangaTitleChapter(input) {
    let text = input.trim();

    // Remove website-specific suffixes
    text = text
        .replace(/\s*\|\s*Asura Scans\s*$/i, "")
        .replace(/\s*-\s*MangaDex\s*$/i, "")
        .replace(/\s*-\s*Read Online\s*(?:\|\s*Asura Scans)?\s*$/i, "")
        .trim();

    // Remove MangaDex's leading chapter index (e.g. "1 | ")
    text = text.replace(/^\s*\d+\s*\|\s*/, "");

    // Match chapter formats:
    // Chapter 3
    // Ch.1
    // Ch 1
    // Chapter 4.1
    const chapterRegex = /(?:^|\s|·)\s*(?:chapter|ch\.?)\s*(\d+(?:\.\d+)?)/i;
    const match = text.match(chapterRegex);

    if (!match) {
        return {
            title: text.trim(),
            chapter: null
        };
    }

    const chapter = match[1];

    // Everything before the chapter identifier is the manga title
    const title = text
        .substring(0, match.index)
        .replace(/[·|:\-\s]+$/, "")
        .trim();

    return {
        title,
        chapter
    };
}



(() => {
    // Prevent duplicate scans in the same document.
    if (window.__mangaTrackerScanned) return;
    window.__mangaTrackerScanned = true;
    const url = location.href
    const chapter_nodes = findChapter(window.document.root);
    const titles_candidates = []
    for (const el of chapter_nodes) {
        titles_candidates.push(findTitle(el))
    }

    const doc_title = document.title
    const query_title = document.querySelector('title').textContent;

    // Send extracted data to the service worker.
    chrome.runtime.sendMessage({
        type: "MANGA_TRACKER_DOM_RESULT",
        payload: {
            pageUrl: url,
            documentTitle: doc_title,
            queryTitle: query_title,
            chapter_nodes: chapter_nodes,
            titles: titles_candidates,
            texts: allText
        }
    }).catch(error => {
        console.log("Manga Tracker: Message failed", error);
    });
})();
