# dlrg-tamper

[![Version](https://img.shields.io/github/v/release/Yahatix/dlrg-tamper?style=flat-square&label=Version)](https://github.com/Yahatix/dlrg-tamper/releases)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-Userscript-2f2f2f?style=flat-square)](https://www.tampermonkey.net/)
[![dlrg.net](https://img.shields.io/badge/Userscript-f%C3%BCr%20dlrg.net-e30613?style=flat-square)](https://dlrg.net/)

Ein Userscript für [dlrg.net](https://dlrg.net/), das die Seminarplanung um einen **Utilities**-Button erweitert. Für ein Kursjahr und eine Kursnummer werden alle zugehörigen Seminare abgefragt, die Teilnehmerlisten inklusive Zusagen, Absagen und Warteliste eingesammelt und als **eine aufbereitete CSV-Datei** heruntergeladen.

> [!NOTE]
> Kein offizielles Angebot der DLRG. Das Skript nutzt die interne Weboberfläche von dlrg.net; Änderungen dort können es brechen. Die Nutzung erfolgt auf eigene Verantwortung und sollte mit den Vorgaben deiner Gliederung vereinbar sein.

## Inhaltsverzeichnis

- [Funktionen](#funktionen)
- [Installation](#installation)
- [Benutzung](#benutzung)
- [Voraussetzungen und Grenzen](#voraussetzungen-und-grenzen)
- [Datenschutz und Sicherheit](#datenschutz-und-sicherheit)
- [Entwicklung](#entwicklung)
- [Fehlerbehebung](#fehlerbehebung)

## Funktionen

- **Sammel-Export:** alle Seminare eines Kurses (z. B. `BAV2026K1`) in einem Vorgang.
- **Zusagen, Absagen und Warteliste:** die Teilnehmerlisten werden mit allen drei Status abgefragt.
- **Aufbereitet für die Weiterverarbeitung:** fortlaufende Platznumerierung, zwei Leerzeilen zwischen Seminaren, vereinheitlichte Spaltennamen, gekürzte Kursnamen und normalisierte Ortsangaben.
- **Läuft lokal im Browser:** kein eigener Server nötig; die Daten werden aus der bestehenden dlrg.net-Sitzung geladen und im Browser verarbeitet.

## Installation

**Direkt installieren:** [dlrg-tamper.user.js](https://github.com/Yahatix/dlrg-tamper/releases/latest/download/dlrg-tamper.user.js)

*Die Screenshots zeigen den Ablauf; die Versionsnummern können inzwischen abweichen.*

1. **Tampermonkey installieren**  
   Installiere die Browsererweiterung [Tampermonkey](https://www.tampermonkey.net/) für Chrome, Edge, Firefox, Safari oder Opera Next.

   [<img src="docs/screenshots/tampermonkey-home.png" alt="Tampermonkey-Downloadseite mit Links für Chrome, Microsoft Edge, Firefox, Safari und Opera Next" width="480">](docs/screenshots/tampermonkey-home.png)

2. **Userscript installieren**  
   Öffne den [Installationslink](https://github.com/Yahatix/dlrg-tamper/releases/latest/download/dlrg-tamper.user.js) oder wähle auf der [Release-Seite](https://github.com/Yahatix/dlrg-tamper/releases) das Asset `dlrg-tamper.user.js` aus. Tampermonkey öffnet daraufhin die Installationsansicht.

   [<img src="docs/screenshots/github-release.png" alt="GitHub-Release-Seite von dlrg-tamper mit dem Asset dlrg-tamper.user.js" width="680">](docs/screenshots/github-release.png)

3. **Installation bestätigen**  
   Tampermonkey zeigt die Metadaten und den Quellcode des Skripts. Bestätige mit **Install** (bei einer bereits installierten Version mit **Reinstall**).

   [<img src="docs/screenshots/tampermonkey-reinstall.png" alt="Tampermonkey-Installationsansicht des Userscripts mit Reinstall- und Cancel-Button" width="640">](docs/screenshots/tampermonkey-reinstall.png)

Lade anschließend dlrg.net neu. Das Skript ist nur auf `https://dlrg.net/*` aktiv. Zum Aktualisieren einfach den Installationslink erneut öffnen und die Installation bestätigen.

## Benutzung

1. Auf [dlrg.net](https://dlrg.net/) anmelden und **Seminar → Planung** öffnen.
2. Oben rechts in der Kopfzeile auf **Utilities** klicken.
3. Im Dialog das **Jahr** und die **Kursnummer (1–3)** angeben. Die Kurs-ID wird als `BAV<Jahr>K<Kursnummer>` gebildet, zum Beispiel `BAV2026K1`.
4. Auf **Gesamtliste für BAV… laden** klicken. Der Browser lädt die Datei `all.csv` herunter.

![DLRG-Seminarplanung mit dem gelben Utilities-Button oben rechts](docs/screenshots/dlrg-utilities.png)

Es werden alle Seminare exportiert, deren Lehrgangsnummer die gewählte Kurs-ID enthält. Die Seminare sind nach ihrer ID sortiert, die Personen innerhalb einer Liste nach Name. Zwischen zwei Seminarlisten stehen zwei leere Zeilen.

### Inhalt der CSV

Jede Datenzeile steht für eine Person. Die Datei enthält folgende Spalten:

| Bereich | Spalten |
| --- | --- |
| Kurs | `Kurs <Kursnummer> <Jahr>`, `Plätze` |
| Person | `Vorname`, `Nachname`, `Geschlecht`, `Alter in J`, `Geb.Dat`, `Helferkind` |
| Einordnung | `Ort`, `Kurs bei DLRG OG Bi-Bi`, `Mitglied`, `Geschwisterkinder`, `Geschwister selbe Uhrzeit?`, `Alternative Uhrzeit`, `Absage`, `Wenn ja: Wie oft?`, `Wenn ja: Für welchen Kurs?`, `Bemerkung` |
| Kontakt | `Straße`, `PLZ`, `E-Mail`, `Tel (mobil)`, `Tel (priv)`, `Tel (Notfall)` |

### Aufbereitung

- Die Spalte `Kurs …` enthält die Seminarkennung, also den Teil der Lehrgangsnummer nach `BAV<Jahr>K<Kursnummer>-`.
- `Plätze` ist eine fortlaufende Nummer innerhalb der jeweiligen Seminarliste.
- `Geschlecht` wird zu `W` (bei `weiblich`) beziehungsweise `M` (sonst) vereinheitlicht.
- Kursnamen werden abgekürzt: `Seepferdchen Übung` → `SeeÜ`, `Anfänger Schwimmkurs` / `Anfängerschwimmkurs` → `SK`, `Schwimmkurs in den Pfingst- oder Sommerferien` → `Ferien`, `Vorbereitung Juniorretter` → `Vorb. JR`, `noch keinen` → `-`.
- Häufige Schreibvarianten von Orten werden zusammengeführt, zum Beispiel `74321, Bietigheim-Bissingen` → `Bietigheim`.

## Voraussetzungen und Grenzen

- Du musst bei dlrg.net angemeldet sein und Zugriff auf **Seminar → Planung** haben. Der Abruf verwendet das CSRF-Token der Seite.
- Die Kursnummer ist in der Oberfläche auf `1–3` beschränkt. Gefiltert wird über die Kurs-ID `BAV<Jahr>K<Kursnummer>` in der Lehrgangsnummer.
- Das Skript nutzt die interne Weboberfläche von dlrg.net, keine offizielle API. Umbenennungen von Feldern oder Endpunkten können es unbrauchbar machen.
- Einige Aufbereitungsregeln (Spaltennamen, Kurskürzel und Ortszuordnung) sowie die fest eingetragene EDV-Nummer im Abruf sind auf die DLRG OG Bietigheim-Bissingen zugeschnitten. Für andere Gliederungen müssen die Zuordnungstabellen und die EDV-Nummer in [`src/App.svelte`](src/App.svelte) angepasst werden.

## Datenschutz und Sicherheit

Das Skript verarbeitet personenbezogene Daten wie Namen, Geburtsdatum, Anschrift, Telefonnummern und E-Mail-Adressen.

- Es gibt kein Backend. Die Daten werden im Browser aus der bestehenden dlrg.net-Sitzung geladen, dort aufbereitet und als `all.csv` gespeichert; das Skript selbst überträgt keine Daten an Dritte.
- Die exportierte Datei ist eine personenbezogene Datei. Bewahre sie entsprechend den Vorgaben deiner Gliederung auf, gib sie nur an berechtigte Personen weiter und committe sie nicht ins Repository.
- Bei Fehlern schreibt das Skript Meldungen in die Browser-Konsole.

## Entwicklung

Voraussetzungen: [Node.js](https://nodejs.org/) (`^20.19.0 || >=22.12.0`) und [pnpm](https://pnpm.io/).

```bash
git clone https://github.com/Yahatix/dlrg-tamper.git
cd dlrg-tamper
pnpm install
pnpm dev
```

`pnpm dev` startet den Vite-Dev-Server samt Userscript-Dev-Modus. Öffne die Vite-URL im Browser (standardmäßig `http://127.0.0.1:5173/`), installiere das dort angebotene Dev-Userscript in Tampermonkey und lade dlrg.net neu. Weitere Änderungen werden danach automatisch neu geladen.

| Befehl | Zweck |
| --- | --- |
| `pnpm dev` | Vite-Dev-Server mit Userscript-Dev-Modus starten |
| `pnpm build` | Produktions-Userscript nach `dist/dlrg-tamper.user.js` bauen |
| `pnpm preview` | Build über Vite Preview ansehen |
| `pnpm check` | Svelte-/TypeScript-Prüfung ausführen |

Optional stehen eine Nix-Flake und eine devenv-Konfiguration bereit: `nix develop` beziehungsweise `devenv shell`.

### Projektstruktur

- [`src/main.ts`](src/main.ts) – Einstiegspunkt; montiert die Svelte-App in die Navigation von dlrg.net.
- [`src/App.svelte`](src/App.svelte) – Utilities-Button, Dialog, Abruf der Seminare und XLSX-/CSV-Aufbereitung.
- [`src/lib/utils.ts`](src/lib/utils.ts) – Download-Helfer.
- [`src/app.css`](src/app.css) – Tailwind- und daisyUI-Styles.
- [`vite.config.ts`](vite.config.ts) – Build und Userscript-Metadaten (`@match https://dlrg.net/*`).
- [`docs/screenshots/`](docs/screenshots/) – Bilder für dieses README.

## Fehlerbehebung

- **Der Utilities-Button fehlt:** dlrg.net neu laden und prüfen, ob Tampermonkey sowie das Userscript aktiviert sind. Das Skript läuft nur auf `https://dlrg.net/*`.
- **Der Download ist leer:** Prüfen, ob du angemeldet bist und Zugriff auf **Seminar → Planung** hast. Die Browser-Konsole kann weitere Hinweise enthalten.
- **Nach einem Update fehlt der Button:** Die Reinstallation in Tampermonkey abschließen und die Seite neu laden.

---

Entwickelt von [@Yahatix](https://github.com/Yahatix).
