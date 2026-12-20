import { saveMangaRecord } from './store_manga.js'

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

async function scanTab(tabId) {
    try {
        await chrome.scripting.executeScript({
            target: { tabId },
            files: ["scripts/scanner.js"]
        });
    } catch (error) {
        if (error == "Error: Cannot access a chrome:// URL") return // Known Error, it's fine lol
        console.error("Manga Tracker: Scanner injection failed", error);
    }
}

/**
 * 
 * 
 * CHROME LISTENERS FOR WHEN BROWSER CHANGES / UPDATES / ETC
 * 
 */

chrome.runtime.onStartup.addListener(async () => {
    const tabs = await chrome.tabs.query({
        active: true,
        lastFocusedWindow: true
    });

    if (tabs.length > 0) {
        scanTab(tabs[0].id);
    }
});

chrome.tabs.onActivated.addListener(({ tabId }) => {
    scanTab(tabId);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status == "complete") {
        scanTab(tabId);
    }
});