export async function saveMangaRecord(record) {
    const { manga = [] } = await chrome.storage.local.get("manga");
    const index = manga.findIndex(item =>
        item.title === record.title
    );
    if (index === -1) {
        manga.push(record);
        console.log('Push new record', record, manga)
    } else {
        const previous = manga[index];
        if (Number(record.chapterRead) > Number(previous.chapterRead)) {
            manga[index] = {
                ...record,
                lastVisited: Date.now()
            };  
        }
    }
    await chrome.storage.local.set({ manga: manga });
}