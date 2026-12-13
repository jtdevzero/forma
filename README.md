# FORMA · Body Lab 4.0 beta

A programgenerátor az atlasz felszerelés, szint, felosztás és kategória szerint elérhető elemeiből válogat. A heti többlet és az előzményalapú +1 összeadódik. A foglalt nap kimarad, a rotáció a következő szabad napon folytatódik. A riport nyomtatáskor PDF-be menthető. A kardió körszáma ismétlésként szerepel. A titkosított fotófájlok külön kezelendők, a JSON nem tartalmazza őket. Az időzítő csak megnyitott fülben jelez. A többablakos védelem elavult állapotot ellenőriz, egyidejű szerkesztéshez nincs tranzakciós zárolás. A napló továbbra is helyi, nincs felhőszinkron és AI szolgáltatás. A CI obsidian mellékletében media-report.json mutatja a lefedettséget. A mozgáscsaládok szemléltető jellegűek.


Új, önálló alkalmazás. A korábbi FORMA kiadások adatait nem olvassa. A helyi napló kulcsa obsidian.journal.1. JSON-visszaállítás megerősítéssel, CSV-napló. A visszatöltés legfeljebb 8 MB-os mentést fogad. A böngészőben tárolt adatokhoz azonos eredetű szkriptek hozzáférhetnek. A többablakos szerkesztés nem támogatott.

## Indítás
python3 -m http.server 8090

## Ellenőrzés
A browser.mjs a /forma/ útvonalat várja. A GitHub Actions három képernyőméreten futtatja a Chrome-próbát, a képernyőképek a futás mellékletei.

## ADR 002
Az új termék saját statikus HTML, CSS és JavaScript alapra épül, futásidejű külső függőség nélkül. A korábbi migráció csak az előzményekben marad meg. A rövid naplóbejegyzésekhez helyi tárolás elegendő, nagyobb média külön adattárat igényel.
## Atlasz
Free Exercise DB · https://github.com/yuhonas/free-exercise-db/tree/eeaaab2f1ce627b2f543fc0ca3f4d7b2c13548d9 · LICENSE-exercises.txt. Minden rekord magyar és angol néven kereshető. A magyar elnevezések szerkesztett fordítások, szakmai lektorálásuk még hátravan. Az izomcsoportok, kategóriák, eszközök és szintek magyarul kereshetők. A kezdő értékek szerkeszthető mezők, edzésajánlást nem jelentenek.

## Testtérkép és trendek
A testtérkép saját, sematikus térbeli geometria, az atlasz szűrésére szolgál. Az ábra nem anatómiai referencia. A heti grafikonok az aktuális hét és hét korábbi hét mentett adatait összesítik. A nulla rögzített idő a napló állapotát jelzi.

## Heti program és mobilitás
A Tervezőből 1–12 hétre oszthatók be a kiválasztott sablonok. A foglalt dátumok kimaradnak, a sorrend ilyenkor nem lép tovább. A kedvencekből készülő sablonokhoz az ismétlésszámot és a pihenőt a felhasználó adja meg. A Pihenés oldalon az atlasz nyújtás kategóriájából választható időzített gyakorlat. A mobilitást a napló az erősítő edzésektől elkülönítve tárolja.

## Vizuális frissítés
A sprint.webp generált sportillusztráció, az alkalmazással együtt kerül az offline gyorsítótárba. A Ma nézet a hétfővel kezdődő hét mentett edzéseit, perceit és sorozatait mutatja. A Beosztva mező az adott hétre dátumozott tervek száma. Az atlasz izomcsoport-gombjai a sematikus ábra megfelelő nézetére ugranak.

## 3.0 alfa · stabilitás és Body Lab

- A v2-es adatformátum beolvassa a korábbi v1 mentést. Az első módosításkor a validált adatokat az új formátumban írja vissza. Az előző helyi állapot a journal kulcs .previous végződésű párjában marad. Ez egyetlen visszaállítási pont, a böngésző törlésétől nem véd. A teljes törlés mindkét példányt eltávolítja. Sérült naplónál előbb töltsd le a nyers adatokat.
- A Tervező és az Élő edzés a névhez az atlasz azonosítóját társítja. A sorozat csak akkor számít a célba, ha eléri a megadott ismétlésszámot. A befejezés dátuma a mentés helyi napja. 24 órát meghaladó időnél kézzel kell megadni a tényleges időt.
- A Haladás menü 3D izomtérképe első alkalommal külön tölti le a modellt. A későbbi offline hozzáféréshez szabad tárhely és aktív service worker szükséges. A színezés a hét naplózott sorozatait számolja, csak az azonosítható elsődleges izomcsoportban. A modellrészeket név alapú szabályok sorolják csoportba, klinikai felhasználásra nem alkalmas. Források és licencek az ASSETS.md fájlban.
- A Haladás nézetben a kézzel megadott testzsír, derékbőség és testtömeg legutóbbi 30 mérése választható ki. A teljes mentéshez JSON-t használj. A CSV az eseménynaplót exportálja.
- A fotók és a sematikus mozgásábrák szemléltető jellegűek. A mozgás lejátszása kézzel indítható és megállítható.
- A CI ellenőrzi a logikát és az adatátvitelt, az atlaszt, a 3D betöltést, a helyreállítást és a teljes edzésfolyamatot. A mobileszközök emulált Chromium-profilok. Az éles telepítés, a fizikai telefonos próba és a Safari ellenőrzése külön feladat.
