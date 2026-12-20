const messageOutput = window.document.getElementById("message-output");

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "MANGA_TRACKER_DOM_RESULT") {

        messageOutput.textContent = JSON.stringify(
            message.payload,
            null,
            4
        );

        sendResponse({ success: true });
    }
});