local storage should have this for manga 
Manga Record is:
{
    title: title,
    chapterRead: chapter,
    pageTitle: documentTitle,
    siteName: site,
    mangaUrl: pageUrl,
    lastVisited: Date.now()
}

With localStorage storing this json
{
    manga: [
        {
            id: "manga_001",
            title: "Example Manga",
            siteId: "mangadex",

            mangaUrl: "https://mangadex.org/title/example",

            latestChapter: "25",
            latestChapterUrl: "https://mangadex.org/chapter/example",

            lastVisited: 1797680000000
        }
    ]
}