# Run chaiY on your laptop (Windows)
1. Install Node.js (LTS) from nodejs.org.
2. Unzip this folder somewhere permanent, e.g. C:\chaiY. Double-click start-chaiy.bat. Open http://localhost:3000 to test.
3. Auto-start: press Win+R, type shell:startup, Enter, and put a shortcut to start-chaiy.bat in that folder.
4. Settings > System > Power: set Sleep to Never (plugged in). Set "When I close the lid" to Do nothing.
5. Put the site online with a Cloudflare Tunnel (see chat instructions): public hostname chaiy.in -> http://localhost:3000
6. Backup: copy the "data" folder (db.json + photos) to a pen drive / Google Drive every week.
