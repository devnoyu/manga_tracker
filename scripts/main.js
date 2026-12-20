
document.addEventListener("DOMContentLoaded", () => {
    const messageOutput = document.getElementById("message-output");

    if (!messageOutput) {
        console.error("[Manga Tracker] message-output element not found.");
        return;
    }

    // Display data in the HTML element.
    function updateMessageOutput(data) {
        if (data === undefined || data === null) {
            messageOutput.textContent = "No manga data stored.";
            return;
        }

        messageOutput.textContent = JSON.stringify(data, null, 2);
    }

    // Get the existing manga data when main.js loads.
    async function loadMangaData() {
        try {
            console.log("[Manga Tracker] Loading stored manga data...");

            const result = await chrome.storage.local.get("manga");

            console.log("[Manga Tracker] Initial storage:", result);

            updateMessageOutput(result.manga);

        } catch (error) {
            console.error("[Manga Tracker] Failed to load storage:", error);
            messageOutput.textContent = "Error loading manga data.";
        }
    }

    // Listen for changes to local storage.
    chrome.storage.onChanged.addListener((changes, areaName) => {

        // Only respond to local storage changes.
        if (areaName !== "local") return;

        // Only respond to changes to the manga key.
        if (!changes.manga) return;

        console.log("[Manga Tracker] Storage updated:", changes.manga);

        // Display the new value.
        updateMessageOutput(changes.manga.newValue);
    });

    // Load existing data when the page opens.
    loadMangaData();
});
