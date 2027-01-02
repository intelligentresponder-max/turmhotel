# Kühlschrank-Brücke (Probelauf)

Stand 02.01.2027. **Alles simuliert:** kein echter Schrank, kein Suite8, keine Gästedaten, kein Netzwerk.

| Datei | Zweck |
|---|---|
| `index.html`, `probe.css`, `probe.js` | Seite zum Ausprobieren |
| `bruecke-kern.js` | Logik der Brücke, dazu simulierter Schrank und simuliertes Suite8 |
| `../scripts/kuehlschrank-pruefung.js` | Prüfung: `node scripts/kuehlschrank-pruefung.js` |

## Ablauf
1. **Check-in:** Die Brücke merkt sich Zimmer, Kennung (QR, Zufallscode oder Karte) und Abreise 11:00 Uhr.
2. **Anmeldung:** Die Brücke prüft die Kennung. Abgelaufen, abgereist oder unbekannt: Der Schrank bleibt zu. Die Zimmernummer allein öffnet nie.
3. **Freigabe:** Die Brücke gibt am Schrank frei.
4. **Abholen:** Die Brücke sichert die Entnahme zuerst und quittiert sie dann. Damit endet der „Kassenfehler“.
5. **Buchen:** Die Brücke bucht auf das Zimmer, nur wenn es belegt ist. Bei Tagesabschluss wartet der Eintrag.
   Unklare Antwort, Absturz beim Buchen oder Gast schon abgereist: nie blind wiederholen, die Rezeption klärt es.
6. **Von Hand:** Die Rezeption arbeitet die Auswertung ab und hakt ab. Abgehaktes bucht die Brücke nicht mehr.

## Belegt (Herstellerunterlagen)
- Schrank: beliebig viele Benutzer, Schlüssel oder PIN ab 4 Stellen; Freigabezeit nur je Benutzergruppe als Uhrzeit, kein Ablaufdatum beschrieben
  ([Handbuch](https://dirmeier-wiki.de/images/e/e5/Smartschank_handbuch_-_basisfunktionen_v32_de.pdf), S. 30/31).
- Die Schublade öffnet bei einer Freigabe der Kasse automatisch ([Waagen](https://dirmeier-wiki.de/index.php/Waagen)).
- Eine Entnahme bleibt am Schrank, bis die Kasse sie abgeholt und gespeichert hat
  ([Kassenhersteller bessa](https://docs.bessa.app/de/help/current/kassa/einstellungen/schankeinstellungen)).
- Suite8 (jede Version) versteht FIAS: Minibar-Buchung `PS` mit `PTM`, Artikel und Menge; Uhrzeit bleibt, das Datum wird der Hoteltag;
  Tagesabschluss wird mit `NS`/`NE` gemeldet; Prüfung der Zimmerkarte für Minibars und Automaten ist vorgesehen
  ([Oracle FIAS 2.25](https://docs.oracle.com/cd/E94145_01/docs/HGBU-HPI-IFC8-FIAS-Specification2.25.pdf)).

## Noch offen
- Ist die Netzwerk-Schnittstelle an unseren Schränken freigeschaltet? Genaue Feldnamen fehlen noch.
- Öffnet unser Flaschenschrank ebenso automatisch wie die beschriebene Schublade?
- Liest der Kartenleser unsere Zimmerkarten?
- Lizenz und Zugang für eine weitere Schnittstelle an Suite8.
- Welche Nummern vergibt der Schrank nach einem Neustart? Die Brücke lässt gleiche Nummern mit anderem Inhalt klären.
- Die echte Brücke braucht einen dauerhaften Speicher (`sichern`). Die Probeseite hat absichtlich keinen.
- Alkohol nur in einen Schrank, den ausschließlich das Personal öffnet (Jugendschutz, mit dem Ordnungsamt klären).
