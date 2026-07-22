[README.md](https://github.com/user-attachments/files/30267476/README.md)
# TIROL 2050 – Der Weg zur Energieautonomie

Ein erster browserbasierter HTML/CSS/JavaScript-Prototyp für ein Strategiespiel im Stil von SimCity. Spieler*innen bauen erneuerbare Energien, Speicher, Netze, Gebäudesanierung, Mobilität und Industrieumstellung in den Tiroler Bezirken aus, um bis 2050 die bilanzielle Energieautonomie zu erreichen.

## Inhalt

- `index.html` – Grundstruktur des Spiels
- `style.css` – Layout, Karte und UI
- `game.js` – Spiellogik, Bezirke, Maßnahmen, Ereignisse

## Lokal starten

Einfach `index.html` im Browser öffnen.

Alternativ mit lokalem Server:

```bash
python3 -m http.server 8000
```

Danach im Browser öffnen:

```text
http://localhost:8000
```

## Auf GitHub Pages veröffentlichen

1. Neues GitHub-Repository erstellen, z. B. `tirol2050-energy-game`.
2. Diese vier Dateien hochladen.
3. In GitHub unter **Settings → Pages** gehen.
4. Als Quelle `Deploy from a branch` wählen.
5. Branch `main`, Ordner `/root` auswählen.
6. Speichern.

Nach der Veröffentlichung stellt GitHub eine öffentliche Spiel-URL bereit.

## Spielprinzip

- Zieljahr: 2050
- Ziel: 100 % Energieautonomie in der Jahresbilanz
- Steuerungsgrößen: Budget, Akzeptanz, Wirtschaft, Klimaschutz, Energieproduktion und Energiebedarf
- Karte: 9 Tiroler Bezirke als stilisierte SVG-Karte
- Maßnahmen: PV, Wasserkraft, Wind, Speicher/Netze, Sanierung/Wärmepumpen, Mobilität, Industrie, Bürgerdialog
- Zufallsereignisse: Bürgerinitiativen, Hagel, Hochwasser, EU-Förderungen, Speicher-Durchbruch, KI-Netzoptimierung usw.

## Hinweis

Die Zahlen sind für den Prototyp spielerisch vereinfacht und sollen später mit echten Daten, Gewichtungen und Szenariopfaden aus dem Tiroler Energie-Zielszenario weiter kalibriert werden.
