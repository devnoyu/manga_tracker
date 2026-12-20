import { saveMangaRecord } from './store_manga.js'

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type !== "MANGA_TRACKER_DOM_RESULT") {
        return;
    }

    const { pageUrl, documentTitle, title, chapter } = message.payload;

    console.log("Page URL:", pageUrl);
    console.log("Document title:", documentTitle);
    console.log("Manga title:", title)
    console.log("Chapter:", chapter);

    if (!chapter && !title) {
        console.log("No manga information found.");
        sendResponse({ success: false });
        return;
    }

    // Continue with your storage/API processing here.
    (async () => {
            try {
                console.log(`Calling save`)
                const { pageUrl, documentTitle, title, chapter } = message.payload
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

    // Keep the message channel open for the asynchronous response.
    return true;
});

async function scanTab(tabId) {
    try {
        await chrome.scripting.executeScript({
            target: { tabId },
            files: ["scripts/scanner.js"]
        });
    } catch (error) {
        console.log("Manga Tracker: Scanner injection failed", error);
    }
}

// Detect the active tab's initial state when Chrome starts.
chrome.runtime.onStartup.addListener(async () => {
    const tabs = await chrome.tabs.query({
        active: true,
        lastFocusedWindow: true
    });

    if (tabs.length > 0) {
        scanTab(tabs[0].id);
    }

    try {
        await chrome.scripting.executeScript({
            target: { tabId },
            files: ["scripts/main.js", "scripts/listener.js, scripts/store_manga.js"]
        });
    } catch (error) {
        console.log("Manga Tracker: Scanner injection failed", error);
    }
});

// User switches to another tab.
chrome.tabs.onActivated.addListener(({ tabId }) => {
    scanTab(tabId);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  scanTab(tabId);
});