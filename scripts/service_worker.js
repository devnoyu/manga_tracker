import { saveMangaRecord } from './store_manga.js'

var currTabId;

// Creates Record and Saves record (save func from store_manga.js)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type !== "MANGA_TRACKER_DOM_RESULT") return;

    const { pageUrl, documentTitle, title, chapter } = message.payload;

    if (!chapter && !title) {
        sendResponse({ success: false });
        return;
    }

    (async () => {
            try {
                const site = pageUrl.split("\\")[0]
                const record = {
                    title: title,
                    pageTitle: documentTitle,
                    siteName: site,
                    mangaUrl: pageUrl,
                    chapterRead: chapter,
                    lastVisited: Date.now()
                }
                await saveMangaRecord(record);

                sendResponse({
                    success: true,
                    manga: record
                });
            } catch (error) {
                console.error(
                    "[Manga Tracker] Detection failed:",
                    error
                );

                sendResponse({
                    success: false,
                    error: error.message
                });
            }
        })();
    return true;
});

// Listener to sacn current tab
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type == "MANGA_TRACKER_RUN_SCAN") {
        scanTab(currTabId)
    }
    return true
})

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
    if (message.type == "MANGA_TRACKER_DELETE_MANGA") {
        const mangaTitleToDelete = message.deleteMangaTitle
        const { manga } = await chrome.storage.local.get("manga");
        const updatedManga = manga.filter((m) => m.title != mangaTitleToDelete)
        await chrome.storage.local.set({ manga: updatedManga });
        sendResponse({
            success: true,
            deleted: manga.length - updatedManga.length
        });
    }
    return true
})

// Scans current tab by executing scanner.js if autoScanner is on & tabId exists.
async function scanTab(tabId) {
    try {
        const { mangaTrackerAutoScanOn } = await chrome.storage.local.get(['mangaTrackerAutoScanOn']);
        if (!mangaTrackerAutoScanOn || !tabId) return; 
        await chrome.scripting.executeScript({
            target: { tabId },
            files: ["scripts/scanner.js"]
        });
    } catch (error) {
        if (error == "Error: Cannot access a chrome:// URL") return // Known Error, it's fine lol
        console.error("Manga Tracker: Scanner injection failed", error);
    }
}

// Scan the currently active tab.
async function scanActiveTab() {
    try {
        const [tab] = await chrome.tabs.query({
            active: true,
            lastFocusedWindow: true
        });

        if (!tab || !tab.id || !tab.url) return;
        currTabId = tab.id
        await scanTab(tab.id);
    } catch (error) {
        console.warn("[Manga Tracker] Active tab scan failed:", error);
    }
}

/**
 * 
 * 
 * CHROME LISTENERS FOR WHEN BROWSER CHANGES / UPDATES / ETC
 * 
 */
chrome.runtime.onStartup.addListener(async () => {
    scanActiveTab()
    await chrome.storage.local.set({ mangaTrackerAutoScanOn: true })
        .catch(err => console.log("Manga Tracker: Auto Scan toggle setting issue", err));
});

chrome.tabs.onActivated.addListener(({ tabId }) => {
    currTabId = tabId
    scanTab(tabId);
});

chrome.runtime.onInstalled.addListener(() => {
    scanActiveTab();
})

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status != "complete") return
    currTabId = tabId
    scanTab(tabId);
});