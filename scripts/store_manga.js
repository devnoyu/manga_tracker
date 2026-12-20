export async function saveMangaRecord(record) {
    const { manga = [] } = await chrome.storage.local.get("manga");
    const index = manga.findIndex(item =>
        item.title === record.title
    );
    if (index === -1) {
        manga.push(record);
    } else {
        const previous = manga[index];
        let lastestChapter, lastestMangaUrl, lastestSiteName;
        // Record is an earlier chapter
        if ((record.chapterRead < previous.chapterRead)) {
            lastestSiteName = previous.siteName
            lastestChapter = previous.chapterRead
            lastestMangaUrl = previous.mangaUrl
        } else {
            lastestSiteName = record.siteName
            lastestChapter = record.chapterRead
            lastestMangaUrl = record.mangaUrl
        }
         
        manga[index] = {
            ...previous, // Keeps title and pagetitle the same
            siteName: lastestSiteName,
            chapterRead: lastestChapter,
            mangaUrl: lastestMangaUrl,
            lastVisited: Date.now()
        };
    }
    const res = await chrome.storage.local.set({ manga: manga });
}