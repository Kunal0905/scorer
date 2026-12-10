Scorer by Kunal - offline PWA

Files: index.html, manifest.webmanifest, sw.js, icons/
1. Upload this whole folder to any HTTPS host (GitHub Pages, Netlify, Cloudflare Pages...), keeping the structure.
2. Open the URL once on your phone while online.
3. Android Chrome: menu > Install app (or Add to Home screen). iPhone Safari: Share > Add to Home Screen.
After that it works fully offline.

Notes:
- A PWA does not work when you double-click index.html (file://). It needs https:// or localhost.
- PDF export needs its libraries once while online; after that they are cached.
- When you change index.html, change VERSION in sw.js (v1 -> v2) so phones pick up the new copy.
