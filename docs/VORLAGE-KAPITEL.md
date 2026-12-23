# Vorlage: Kapitel fuer Gaestemappe und Rezeptionshandbuch

> Feste Textvorlage. Die KI fuellt nur die Felder in {geschweiften Klammern}
> aus der Inhaltsdatei (`content/gaeste-info.json` bzw. `content/handbuch.json`).
> Grundlage: Best Practices fuer Web-Texte (umgekehrte Pyramide, Scannen,
> klare Sprache) und fuer Arbeitsanweisungen (SOP: gleiches Format,
> Checkliste, Version, Archiv).

---

## Regeln fuer die KI (gelten fuer jedes Kapitel)

1. **Wichtigstes zuerst.** Die Sofort-Antwort beantwortet die Frage, wegen der
   jemand den QR-Code gescannt hat. Alles andere kommt darunter.
2. **Nie Fakten erfinden.** Zeiten, Preise, Telefonnummern, Orte, Namen nur
   aus der Inhaltsdatei. Fehlt ein Wert: Satz "Bitte an der Rezeption
   erfragen." einsetzen und das Feld in der Rueckmeldung an Andre auflisten.
3. **Kurz.** Sofort-Antwort hoechstens 3 Zeilen. Ganzes Kapitel moeglichst
   unter 110 Woertern. Saetze unter 20 Woertern. Ein Gedanke pro Absatz.
4. **Einfach und international.** Aktiv formulieren, keine Redewendungen,
   keine Fachwoerter ohne Erklaerung. Gaeste lesen oft in einer Fremdsprache
   oder per Uebersetzer.
5. **Ueberschriften beschreiben den Inhalt** ("Fruehstueck: Zeiten und Ort",
   nicht "Genuss am Morgen"). Jede Ueberschrift mit passendem Icon.
6. **Listen statt Fliesstext**, sobald es mehr als zwei Punkte sind.
7. **Jedes Bild mit beschreibendem Alt-Text** (fuer blinde Menschen und Suche).
8. **Keine Daten von Gaesten oder Mitarbeitenden**, keine Tuer-PINs, kein
   WLAN-Passwort im Text.
9. **Ton Gaestemappe:** freundlich, Sie-Form, einladend, nie werblich
   uebertrieben. **Ton Handbuch:** sachlich, du-Form, Befehlsform
   ("Pruefe ...", "Schreibe ...").

---

## A) Kapitel Gaestemappe

```
## {icon} {titel}                                   [QR: /q/gm/{kennung}]

> **Auf einen Blick**
> {sofort_1}
> {sofort_2}
> {sofort_3 — optional}

{einleitung — ein Satz, was der Gast hier bekommt oder tun kann}

**Gut zu wissen**
- {detail_1}
- {detail_2}
- {detail_3 — optional}

**Fragen?** Die Rezeption hilft Ihnen gern: {telefon_intern} · rund um die Uhr
{oder: zu den Zeiten {rezeption_zeiten}}

{bild — optional, mit Alt-Text: "{alt_text}"}
```

**Beispiel (Felder bewusst leer gelassen, werden aus der JSON gefuellt):**

```
## ☕ Fruehstueck: Zeiten und Ort                    [QR: /q/gm/fruehstueck]

> **Auf einen Blick**
> Taeglich {fruehstueck_zeiten}
> {fruehstueck_ort}
> {fruehstueck_preis_hinweis}

Starten Sie den Tag mit unserem Fruehstueck im Haus.

**Gut zu wissen**
- {detail_ernaehrung — nur wenn in der JSON hinterlegt}
- {detail_zimmerservice — nur wenn in der JSON hinterlegt}

**Fragen?** Die Rezeption hilft Ihnen gern: {telefon_intern}
```

---

## B) Kapitel Rezeptionshandbuch (Arbeitsanweisung)

```
## {icon} {titel}                                   [QR: /q/hb/{kennung}]
Stand: {datum} · Version {nr} · Verantwortlich: {rolle, kein Name}

> **Sofort-Antwort**
> Wann: {ausloeser — in welcher Situation gilt das?}
> Was: {kernhandlung in einem Satz}
> Achtung: {wichtigste Falle oder Frist}

**Schritte**
1. {schritt_1 — Befehlsform}
2. {schritt_2}
3. {schritt_3}
   - Wenn {sonderfall}: {abweichung}

**Checkliste vor Schichtende**
- [ ] {pruefpunkt_1}
- [ ] {pruefpunkt_2}

**Nicht tun**
- {typischer_fehler}

**Weitergeben an:** {rolle} (z. B. Frontoffice-Leitung, Technik)
**Siehe auch:** {verwandtes_kapitel mit /q/hb/...}
```

**Pflege-Regeln fuer das Handbuch (SOP-Standard):**
- Jedes Kapitel hat Datum, Versionsnummer und eine verantwortliche **Rolle**.
- Aenderung = Version +1. Die alte Fassung kommt nach `archiv/handbuch/`,
  nie loeschen.
- Neue Kapitel nur nach Rueckmeldung aus dem Team (wer die Arbeit macht,
  weiss am besten, wie sie geht).
- Bis zum echten Team-Login (Paket 4) gilt: Handbuch-Seiten `noindex`, keine
  Verlinkung von oeffentlichen Seiten, QR-Codes nur im Haus ausgedruckt.

---

## C) QR-Code am Kapitel (Druck)

- Rechts neben der Ueberschrift, mindestens 2 x 2 cm, dunkel auf hell.
- Darunter klein die Kurzadresse als Text, z. B. `turmhotel/q/gm/fruehstueck`.
- Ein Code pro Kapitel. Kennung einmal festlegen, nie wieder aendern.
- Sprache im Code mitgeben: `?lang=en` auf der englischen Seite.
- Codes im Repo selbst erzeugen, kein fremder QR-Dienst.
