# To-do-Quest

Eine einfache To-do-Liste mit einem kleinen gemalten Helden daneben. Jeder Haken ist ein Angriff, besiegte Monster lassen Ausrüstung und Begleiter da.

## Benutzen

Aufgabe eintippen oder über das Mikrofon einsprechen. Tag, Uhrzeit und Wiederholung werden erkannt:

- `Morgen um 10 Uhr Oma anrufen`
- `Jeden Montag um 18 Uhr Training`
- `Milch kaufen und dann Paket abholen` legt zwei Aufgaben an
- `Milch erledigt` hakt ab

Alles wird nur im eigenen Browser gespeichert. Unter „Sicherung“ lässt sich der Stand auf ein anderes Gerät mitnehmen.

## Aufbau

Reines HTML, CSS und JavaScript ohne Bauschritt. GitHub Pages kann den Ordner direkt ausliefern.

| Datei | Inhalt |
|---|---|
| `daten.js` | Figuren, Ausrüstung, Gegner, Orte, Wetter. Neue Inhalte kommen hier dazu. |
| `liste.js` | Aufgaben, Fortschritt, Beute, Sicherung |
| `sprache.js` | Macht aus einem Satz Aufgabe, Tag, Uhrzeit und Wiederholung |
| `mikrofon.js` | Spracheingabe samt Umwegen für iPhone und iPad |
| `szene.js` | Zeichnet Ort, Figur, Gegner und Angriffe |
| `atlas.js` | Lage der Motive in den Bilddateien |
| `sw.js`, `manifest.webmanifest` | Offline-Betrieb und Installation als App |
| `werkzeuge/` | Python-Skripte, mit denen Bilder zugeschnitten und Farbebenen erzeugt wurden |

## Prüfen

`node tests/mikrofon.js` stellt die bekannten Fehler der Spracherkennung auf dem iPhone nach.

`node tests/pruefung.js` (braucht Playwright) spielt die App auf fünf Bildschirmgrößen durch.

Zum lokalen Ausprobieren: `python3 -m http.server` und dann `http://localhost:8000` öffnen.

Gesprochenes steht sofort in der Eingabeleiste. Tag, Uhrzeit und Wiederholung wandern dabei in die Knöpfe darunter und lassen sich dort ändern.
