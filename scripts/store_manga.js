export async function saveMangaRecord(record, storageType = "local") {
    const storage = chrome.storage[storageType];
    if (!storage) throw new Error(`Invalid storage type: ${storageType}`);

    const { manga = [] } = await storage.get("manga");
    const index = manga.findIndex(item =>
        item.title === record.title
    );

    if (index === -1) {
        if (record) manga.push(record);
    } else {
        const previous = manga[index];

        if (Number(record.chapterRead) > Number(previous.chapterRead)) {
            manga[index] = {
                ...record,
                lastVisited: Date.now()
            };
        }
    }
    manga.sort((mA, mB) => mB["lastVisited"] - mA["lastVisited"]);
    await storage.set({ manga: manga });
}