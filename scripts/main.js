// MANGA RELATED CODE
document.addEventListener("DOMContentLoaded", () => {
    const mangaList = document.getElementById("manga-list");
    if (!mangaList) return;
    
    // Create and display the manga list.
    function updateMangaList(manga) {
        mangaList.replaceChildren();
        
        if (!Array.isArray(manga) || manga.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.textContent = "No manga currently tracked.";
            mangaList.appendChild(emptyMessage);
            return;
        }
        
        // Create the manga itm and all it's contents
        manga.forEach((record, idx) => {
            const chapterNum = record.chapterRead ?? "Unknown";
            
            // Create clickable manga item.
            const mangaItem = document.createElement("a");
            mangaItem.classList.add("manga-item");
            mangaItem.target = "_blank";
            mangaItem.rel = "noopener noreferrer";
            
            const deleteModeBtn = document.getElementById("deleteModeBtn");
            let deleteMode = false;
            const externalIconPath = "res/icons/external-link-svgrepo-com.svg";
            const deleteIconPath = "res/icons/delete-trash-svgrepo-com.svg";
            
            // Toggle between normal and delete mode.
            if (deleteModeBtn) {
                deleteModeBtn.addEventListener("click", () => {
                    deleteMode = !deleteMode;
                    deleteModeBtn.classList.toggle("active", deleteMode);
                    const buttonText = deleteModeBtn.querySelector(".delete-btn-text");
                    
                    if (buttonText) {
                        buttonText.textContent = deleteMode
                        ? "Exit Delete"
                        : "Enable Delete";
                    }
                    
                    mangaList.querySelectorAll(".manga-arrow").forEach((arrow) => {
                        arrow.src = chrome.runtime.getURL(
                            deleteMode ? deleteIconPath : externalIconPath
                        );
                        arrow.alt = deleteMode ? "Delete manga" : "Open manga";
                    });
                });
            }
            
            // Only allow valid HTTP/HTTPS manga URLs.
            try {
                const url = new URL(record.mangaUrl);
                
                if (url.protocol === "http:" || url.protocol === "https:") {
                    mangaItem.href = url.href;
                }
            } catch (error) {
                console.warn("[Manga Tracker] Invalid manga URL:", record.mangaUrl);
            }
            
            if (idx == 0) {
                mangaItem.classList.add("border-top-round", "border-solid-bottom");
            } else if (idx == manga.length - 1) {
                mangaItem.classList.add("border-bot-round");
            } else {
                mangaItem.classList.add("border-solid-bottom");
            }
            
            // Title and chapter container.
            const titleRow = document.createElement("h3");
            titleRow.classList.add("manga-title-row");
            
            const title = document.createElement("span");
            title.classList.add("manga-title");
            title.textContent = record.title || "Unknown Manga";
            title.title = title.textContent;
            
            const chapter = document.createElement("span");
            chapter.classList.add("manga-chapter");
            chapter.textContent = `| Ch. ${chapterNum}`;
            
            // Arrow at the far right.
            const arrow = document.createElement("img");
            arrow.classList.add("manga-arrow");
            arrow.src = chrome.runtime.getURL(
                deleteMode ? deleteIconPath : externalIconPath
            );
            arrow.alt = deleteMode ? "Delete manga" : "Open manga";
            
            titleRow.append(title, chapter, arrow);
            
            // Site and read date container.
            const metadata = document.createElement("div");
            metadata.classList.add("manga-metadata");
            
            // Extract just the domain name.
            const site = document.createElement("span");
            
            let domain = "Unknown";
            
            try {
                domain = new URL(record.mangaUrl).hostname.replace(/^www\./, "");
            } catch (error) {
                domain = record.siteName || "Unknown";
            }
            
            site.textContent = `Site: ${domain}`;
            
            // Format last visited as MM/DD/YY.
            const readDate = document.createElement("span");
            
            if (record.lastVisited) {
                const date = new Date(record.lastVisited);
                
                const formattedDate = [
                    String(date.getMonth() + 1).padStart(2, "0"),
                    String(date.getDate()).padStart(2, "0"),
                    String(date.getFullYear()).slice(-2)
                ].join("/");
                
                readDate.textContent = `Read: ${formattedDate}`;
            } else {
                readDate.textContent = "Read: Unknown";
            }
            
            metadata.append(site, readDate);
            
            mangaItem.append(
                titleRow,
                metadata
            );
            
            mangaItem.addEventListener("click", async (event) => {
                if (!deleteMode) return;
                
                event.preventDefault();
                try {
                    const response = await chrome.runtime.sendMessage({
                        type: "MANGA_TRACKER_DELETE_MANGA",
                        deleteMangaTitle: record.title
                    });
                    console.log("[Manga Tracker] Delete response:", response);
                } catch (error) {
                    console.error("[Manga Tracker] Failed to send delete message:", error);
                }
            });
            
            mangaList.appendChild(mangaItem);
        });
    }
    
    // Load existing manga data.
    async function loadMangaData() {
        try {
            const result = await chrome.storage.local.get("manga");
            updateMangaList(result.manga);
        } catch (error) {
            console.error("[Manga Tracker] Failed to load storage:", error);
        }
    }
    
    // Listen for manga storage updates.
    chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== "local" || !changes.manga) return;
        
        updateMangaList(changes.manga.newValue);
    });
    
    loadMangaData();
});

// AUTO-SCAN TOGGLE
document.addEventListener("DOMContentLoaded", async () => {
    const toggleScanBtn = document.getElementById("scanBtnToggle");
    const STORAGE_KEY = "mangaTrackerAutoScanOn";
    if (!toggleScanBtn) return;
    
    try {
        const result = await chrome.storage.local.get({
            [STORAGE_KEY]: true
        });
        toggleScanBtn.checked = result[STORAGE_KEY];
        console.log("Auto Scan loaded:", toggleScanBtn.checked);
    } catch (error) {
        console.error("Failed to load Auto Scan:", error);
        return;
    }
    
    // Listen for changes
    toggleScanBtn.addEventListener("change", async () => {
        const newState = toggleScanBtn.checked;
        try {
            // Save the actual checkbox state
            await chrome.storage.local.set({
                [STORAGE_KEY]: newState
            });
            console.log("Auto Scan saved:", newState);
            try {
                await chrome.runtime.sendMessage({
                    type: "MANGA_TRACKER_TOGGLE_AUTO_SCAN",
                    enabled: newState
                });
            } catch (error) {
                console.warn("Auto Scan message failed:", error);
            }
        } catch (error) {
            console.error("Failed to save Auto Scan:", error);
        }
    });
});