function parseMangaTitleChapter(input, hostname = "") {
    let text = input.trim();
    
    if (!text) {
        return { title: "", chapter: null };
    }
    
    // Normalize hostname / domain if supplied
    let siteName = hostname
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .split(/[/:]/)[0]
    .split(".")[0]
    .trim();
    
    // Remove leading chapter indexes (MangaDex-style: "1 | Chapter 4")
    text = text.replace(/^\s*\d+\s*\|\s*/, "");
    
    // Remove generic reading suffixes
    text = text.replace(
        /\s*[-|·]\s*(?:read online|read manga online|online reader)\s*$/i,
        ""
    ).trim();
    
    const KNOWN_SITES = [
        "MangaDex",
        "Asura Scans",
        "NamiComi",
        "WEBTOON",
        "Webtoon",
        "Tapas",
        "Tappytoon",
        "Lezhin",
        "Manta",
        "Comix",
        "MangaPlus",
        "Manga Plus",
        "MangaSee",
        "MangaBuddy",
        "MangaPark",
        "MangaReader",
        "MangaKakalot",
        "Bato",
        "Bato.to",
        "Toomics",
        "Pocket Comics",
        "KakaoPage",
        "Kakao Webtoon",
        "Naver Webtoon",
        "Bilibili Comics"
    ];

    const siteNames = [...KNOWN_SITES];
    
    if (siteName) {
        siteNames.unshift(siteName);
    }
    
    for (const site of siteNames) {
        const escaped = site.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        
        const suffixRegex = new RegExp(
            `\\s*[-|·]\\s*${escaped}\\s*$`,
            "i"
        );
        
        text = text.replace(suffixRegex, "").trim();
    }
    
    const chapterRegex = /\b(?:chapter|chap|ch\.?|episode|ep\.?)\s*#?\s*(\d+(?:\.\d+)?)/i;
    const match = text.match(chapterRegex);
    if (!match) {
        return {
            title: text.trim(),
            chapter: null
        };
    }
    
    const chapter = match[1];
    
    const beforeChapter = text
    .substring(0, match.index)
    .replace(/^[\s\-–—|·:]+|[\s\-–—|·:]+$/g, "")
    .trim();
    
    const afterChapter = text
    .substring(match.index + match[0].length)
    .replace(/^[\s\-–—|·:]+|[\s\-–—|·:]+$/g, "")
    .trim();
    
    let title;
    
    if (beforeChapter) { // Format: Manga Title - Chapter 12
        title = beforeChapter;
    } else { // Format: Chapter 12 - Manga Title
        title = afterChapter;
    }
    
    return {
        title: title.trim(),
        chapter
    };
}

(() => {
    // Prevent duplicate scans in the same document.
    if (window.__mangaTrackerScanned) return;
    window.__mangaTrackerScanned = true;
    const url = location.href
    const doc_title = document.title
    const titleChapter = parseMangaTitleChapter(doc_title)
    if (!titleChapter["chapter"] || titleChapter["chapter"] == "") return

    // Send extracted data to the service worker.
    chrome.runtime.sendMessage({
        type: "MANGA_TRACKER_DOM_RESULT",
        payload: {
            pageUrl: url,
            documentTitle: doc_title,
            title: titleChapter["title"],
            chapter: titleChapter["chapter"]
        }
    }).catch(error => {
        console.log("Manga Tracker: Message failed", error);
    })
})();
