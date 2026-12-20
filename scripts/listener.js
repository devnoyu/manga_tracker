import { readMangaDexPage } from './service_worker.js'
import { saveMangaRecord } from './store_manga.js'

chrome.runtime.onMessage.addListener(
    (message, sender, sendResponse) => {
        if (
            message.type !==
            "MANGA_TRACKER_MANGADEX_PAGE"
        ) {
            return;
        }

        (async () => {
            try {
                const record = await readMangaDexPage(
                    message.payload
                );

                if (record) {
                    await saveMangaRecord(record);

                    sendResponse({
                        success: true,
                        manga: record
                    });
                }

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
    }
);