# Manga Tracker!

My manga tracker is simplistic. It checks if the current tab you have active has any variant of chapter in text with a number next to it. If it does it will store the title HTML tag and parse it for a manga title and chapter number.

## Future Plans

I want to include a separate database and create a webpage to track different mangas via a more centeralized page. I would link this extension with the website so 
there is easy/automatic tracking with the two. Those are some big steps, mainly <br/>1. Finding database with enough API request per day (and/or optimal updates instead of 
every read manga is a database update), <br/>2. Creating a webpage that will support all the different types of manga websites, <br/>3. Figuring out if this is fine under copyright or if I would have any legal issues.

## TODOs
### Tasks:
- Limit Scans on actual Manga websites
- Intergrate API call to database or outside service
- <s> Make toggle auto-tracking work </s>
- <s> Store data local to each device </s>
- Store data in sync for each profile
- <s> Delete Manga Records </s>

### Issues:
- Fix issue were first page does not track due to Frame ID: 0 error

## Storage
Local/Device Storage data is stored as below

    mangaTrackerAutoScanOn: true
    manga: [
        {
            title: "Example Manga",
            pageTitle, "1 | Example Manga Ch. 1 MangaDex"
            siteName: "mangadex",
            mangaUrl: "https://mangadex.org/title/example/ch1",
            readChapter: "25",
            lastVisited: 1797680000000
        }
    ]
