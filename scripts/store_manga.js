export async function saveMangaRecord(record) {
    const { manga = [] } = await chrome.storage.local.get("manga");
    const index = manga.findIndex(item =>
        item.title === record.title
    );
    if (index === -1) {
        manga.push(record);
    } else {
        const previous = manga[index];
        if (Number(record.chapterRead) > Number(previous.chapterRead)) {
            manga[index] = {
                ...record,
                lastVisited: Date.now()
            };  
        }
    }
    manga = manga.sort((mA, mB) => mB["lastVisited"] - mA["lastVisited"])
    await chrome.storage.local.set({ manga: manga });
}