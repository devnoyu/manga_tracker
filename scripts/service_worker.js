import { saveMangaRecord } from './store_manga.js'

var activeScan = true;
var currTabId;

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

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type == "MANGA_TRACKER_TOGGLE_AUTO_SCAN") {
        activeScan = !activeScan
        sendResponse({
                    success: true,
                    activeScan: activeScan
                });
    }
    return true;
})

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type == "MANGA_TRACKER_RUN_SCAN") {
        scanTab(currTabId)
    }
})

async function scanTab(tabId) {
    try {
        if (!activeScan) return; 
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

    await chrome.storage.local.set({ mangaTrackerAutoScanOn: true })
        .catch(err => console.log("Manga Tracker: Auto Scan toggle setting issue", err));

    if (tabs.length > 0) {
        scanTab(tabs[0].id);
        currTabId = tabs[0].id
    }
});

chrome.tabs.onActivated.addListener(({ tabId }) => {
    scanTab(tabId);
    currTabId = tabId
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status == "complete") {
        scanTab(tabId);
        currTabId = tabId
    }
});