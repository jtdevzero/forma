# FORMA 3 · BODY LAB
Development branch. Run python3 build.py and node --test tests/*.test.mjs with Node 24. Serve using python3 -m http.server 8080.

## ADR 001 · Migration
Source jtdevzero/onismeret@b17f154e9099f19832d4779cd092f0b5c552e410 (forma2). All 247 blobs preserved in 31b073dac8fc423b326187e952cd87186f340dbe. The redundant nested entry point was removed after import. Keep static ES modules and local assets to preserve offline operation. Use a separate IndexedDB forma3-bodylab, language key forma3-lang and cache prefix forma3-. Same-origin names separate data logically only.

## Adatköltözés
A régi beállításokban válaszd a Mentés fájlba lehetőséget. Ellenőrizd a JSON-t, majd mentsd az új alkalmazás adatait is. A visszatöltés lecseréli az új adatokat. Ellenőrizd a felmérések és edzések számát jóváhagyás előtt. Az idővonal CSV csak azonosítót, dátumot és típust tartalmaz. Visszaállításhoz a JSON szükséges. A régi oldal használható marad, az új edzések nem szinkronizálódnak vissza. A nyers forrásmentést az adatbázisnév miatt ne telepítsd az új címre.
