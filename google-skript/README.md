# Google-Skript: Fotos in Drive, QR-Ausweise, Push

**Stand: Platzhalter.** In `dienst.js` steht eine Dummy-Adresse, in `Code.gs` die Adresse `hotel-konto@example.com`.
Solange das so ist, sendet die App nichts an Google Drive und verschickt keine Push-Nachrichten.

## Einrichten (einmal, etwa mit dem Google-Konto des Hotels)
1. Auf <https://script.google.com> mit dem **Hotel-Konto** (am besten Google Workspace, kein privates Gmail) ein neues Projekt anlegen.
2. `Code.gs` und `Vapid.gs` einfügen. In den Projekteinstellungen „appsscript.json anzeigen“ einschalten und den Inhalt übernehmen.
3. In `Code.gs` bei `KONTAKT` die echte Adresse eintragen.
4. Projekteinstellungen → Skript-Eigenschaften:
   - `KUERZEL`: alle gültigen Kürzel, zum Beispiel `REZ,HD1,RA,RB` (`REZ` = Rezeption, `HM` = Hausmeister, bekommt Push bei Defekten; beide Kürzel nicht anders vergeben, `HM` auch im Tab „Personal“ anlegen). Die Kürzel müssen denen im Tab „Personal“ entsprechen.
   - `LEITUNG`: Kürzel, die alle Fotos sehen dürfen, zum Beispiel `HD1`
5. Funktion `einrichten` einmal starten und die Berechtigungen bestätigen. Sie legt Geheimnis, Push-Schlüssel, Foto-Ordner und die nächtliche Löschung an.
6. Bereitstellen → Neue Bereitstellung → Web-App, Ausführen als „Ich“, Zugriff „Jeder“. Die Adresse in `dienst.js` bei `DIENST_URL` eintragen.
7. Funktion `ausweiseAusgeben` starten. Die Codes aus dem Protokoll in `housekeeping/qr-codes.html` einfügen und die Ausweise drucken.

Codes und Geheimnis **nie** ins Repo, in Mails oder in den Chat.

## Übersetzen
Nachrichten von Gästen übersetzt das Skript über DeepL in die Sprache, die in der Housekeeping-App gewählt ist. Nur mit gültigem QR-Ausweis, höchstens 300 Zeichen, nichts wird gespeichert. Dafür den DeepL-API-Schlüssel in den Skript-Eigenschaften als `DEEPL_SCHLUESSEL` eintragen, nie ins Repo. Ohne Skript oder Schlüssel zeigt die App einen Link zu DeepL.

## Regeln
- Dateiname in Drive: `Zimmer-Motiv-Zeit-KÜRZEL.jpg`. Das Kürzel steht nur dort, nicht in der Datenbank. Nachsehen nur die Leitung und nur bei Beschwerden, keine Rangliste.
- Fotos werden nach 30 Tagen endgültig gelöscht (`LOESCHEN_NACH_TAGEN`).
- Ausweis verloren: Kürzel aus `KUERZEL` streichen, neues Kürzel vergeben.
- Der Ordner „Housekeeping-Fotos“ darf nur für die Leitung freigegeben sein.
