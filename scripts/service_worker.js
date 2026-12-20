chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type !== "MANGA_TRACKER_DOM_RESULT") {
        return;
    }

    const { pageUrl, documentTitle, queryTitle, ch_node, titles, text } = message.payload;

    console.log("Page URL:", pageUrl);
    console.log("Document title:", documentTitle);
    console.log("Query title:", queryTitle)
    console.log("DOM extraction:", [ch_node, titles, text]);

    if (!ch_node && !titles) {
        console.log("No manga information found.");
        sendResponse({ success: false });
        return;
    }

    // Continue with your storage/API processing here.
    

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
        console.error("Manga Tracker: Scanner injection failed", error);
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
            files: ["scripts/main.js", "scripts/listener.js"]
        });
    } catch (error) {
        console.error("Manga Tracker: Scanner injection failed", error);
    }
});

// User switches to another tab.
chrome.tabs.onActivated.addListener(({ tabId }) => {
    scanTab(tabId);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  scanTab(tabId);
});