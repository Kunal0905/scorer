Scorer by Kunal - offline PWA (v5)

Files: index.html, manifest.webmanifest, sw.js and the png icons (all flat, no subfolders).
1. Upload ALL files in this folder to the root of your GitHub repo.
2. Open the URL once on your phone while online.
3. Android Chrome: menu > Install app (or Add to Home screen). iPhone Safari: Share > Add to Home Screen.
After that it works fully offline.

Updating:
- When you change index.html, raise the number in <meta name="app-version" content="N"> AND VERSION in sw.js (v5 -> v6) to the same N.
- The installed app and the website then stay matched: the app checks the website when opened, shows "New version ready" and the setup page shows "v5 · matches website".
- The newer version always wins: an older or broken copy from the network never replaces a newer cached copy.

Notes:
- A PWA does not work when you double-click index.html (file://). It needs https:// or localhost.
- PDF export needs its libraries once while online; after that they are cached.
