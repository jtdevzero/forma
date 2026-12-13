# FORMA · BODY LAB 3.0 alpha

Új, önálló alkalmazás. A korábbi FORMA kiadások adatait nem olvassa. A helyi napló kulcsa obsidian.journal.1. JSON-visszaállítás megerősítéssel, CSV-napló. A visszatöltés legfeljebb 8 MB-os mentést fogad. A böngészőben tárolt adatokhoz azonos eredetű szkriptek hozzáférhetnek. A többablakos szerkesztés nem támogatott.

## Indítás
python3 -m http.server 8090

## Ellenőrzés
A browser.mjs a /forma/ útvonalat várja. A GitHub Actions három képernyőméreten futtatja a Chrome-próbát, a képernyőképek a futás mellékletei.

## ADR 002
Az új termék saját statikus HTML, CSS és JavaScript alapra épül, futásidejű külső függőség nélkül. A korábbi migráció csak az előzményekben marad meg. A rövid naplóbejegyzésekhez helyi tárolás elegendő, nagyobb média külön adattárat igényel.
## Atlasz
Free Exercise DB · https://github.com/yuhonas/free-exercise-db/tree/eeaaab2f1ce627b2f543fc0ca3f4d7b2c13548d9 · LICENSE-exercises.txt. A névjegyzék angol, részleges magyar névfordítással. Az izomcsoportok, kategóriák, eszközök és szintek magyarul kereshetők. A kezdő értékek szerkeszthető mezők, edzésajánlást nem jelentenek.

## Testtérkép és trendek
A testtérkép saját, sematikus térbeli geometria, az atlasz szűrésére szolgál. Az ábra nem anatómiai referencia. A heti grafikonok az aktuális hét és hét korábbi hét mentett adatait összesítik. A nulla rögzített idő a napló állapotát jelzi.