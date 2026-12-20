document.addEventListener("DOMContentLoaded", () => {
    const messageOutput = document.getElementById("message-output");
    
    if (!messageOutput) {
        console.error("[Manga Tracker] message-output element not found.");
        return;
    }
    
    // Display data in the HTML element.
    function updateMessageOutput(data) {
        if (!data) {
            messageOutput.textContent = "No manga data stored.";
            return;
        }
        messageOutput.textContent = JSON.stringify(data, null, 2);
    }

    // Get the existing manga data when main.js loads.
    async function loadMangaData() {
        try {
            const result = await chrome.storage.local.get("manga");
            updateMessageOutput(result.manga);
            
        } catch (error) {
            console.error("[Manga Tracker] Failed to load storage:", error);
            messageOutput.textContent = "Error loading manga data.";
        }
    }

    loadMangaData();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    if (!changes.manga) return;
    updateMessageOutput(changes.manga.newValue);
});