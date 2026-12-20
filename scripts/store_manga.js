export async function saveMangaRecord(record) {
    const { manga = [] } =
        await chrome.storage.local.get("manga");

    const index = manga.findIndex(item =>
        item.siteId === record.siteId &&
        item.mangaId === record.mangaId
    );

    if (index === -1) {
        manga.push(record);
    } else {
        const previous = manga[index];

        manga[index] = {
            ...previous,
            ...record,

            // Don't overwrite chapter information
            // when visiting the manga title page.
            latestChapter:
                record.latestChapter ??
                previous.latestChapter,

            latestChapterTitle:
                record.latestChapterTitle ??
                previous.latestChapterTitle,

            latestChapterUrl:
                record.latestChapterUrl ??
                previous.latestChapterUrl
        };
    }
    console.log(`Storing record ${record}`)
    const res = await chrome.storage.local.set({ manga });
    console.log(`Result in storing: ${res}`)
}