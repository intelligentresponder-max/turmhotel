// foto.js: gemeinsame Foto-Funktion (Plan C1 in UEBERGABE_OPTIMIERUNG.md).
// Verkleinert Fotos im Browser, puffert sie auf dem Gerät (IndexedDB) und schickt sie über
// dienst.js an das Google-Skript des Hotels, das sie in Google Drive ablegt.
// In der Datenbank steht nur die Foto-Kennung, das Kürzel der Person steht nur in Drive.
//
// Solange in dienst.js die Platzhalter-Adresse steht, bleiben Fotos auf dem aufnehmenden Gerät.
const Foto = (function () {
  const KANTE = 1280; // lange Kante in Pixel, nie hochskalieren
  const ZIEL_BYTES = 200 * 1024;
  const LOKAL_TAGE = 7; // danach wird der Puffer auf dem Gerät gelöscht
  const ID_OK = /^[0-9]{4}-[0-9]{2}-[0-9]{2}\/[A-Za-z0-9_-]{1,60}$/;
  let sendetGerade = false;

  function offen() {
    return new Promise(function (ok, fehler) {
      const r = indexedDB.open('hk_fotos', 1);
      r.onupgradeneeded = function () {
        r.result.createObjectStore('fotos', { keyPath: 'id' });
      };
      r.onsuccess = function () {
        ok(r.result);
      };
      r.onerror = function () {
        fehler(r.error);
      };
    });
  }
  async function speicher(modus, aktion) {
    const db = await offen();
    try {
      return await new Promise(function (ok, fehler) {
        const t = db.transaction('fotos', modus);
        const r = aktion(t.objectStore('fotos'));
        t.oncomplete = function () {
          ok(r.result);
        };
        t.onerror = t.onabort = function () {
          fehler(t.error);
        };
      });
    } finally {
      db.close();
    }
  }

  // Neu gezeichnet auf einer Leinwand: dabei fallen auch Ort und Gerätedaten des Originals weg.
  async function verkleinern(datei) {
    const url = URL.createObjectURL(datei);
    try {
      const bild = new Image();
      await new Promise(function (ok, fehler) {
        bild.onload = ok;
        bild.onerror = function () {
          fehler(new Error('Bild nicht lesbar'));
        };
        bild.src = url;
      });
      const faktor = Math.min(1, KANTE / Math.max(bild.naturalWidth, bild.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(bild.naturalWidth * faktor);
      c.height = Math.round(bild.naturalHeight * faktor);
      c.getContext('2d').drawImage(bild, 0, 0, c.width, c.height);
      let blob = null;
      for (let q = 0.7; q > 0.25; q -= 0.15) {
        blob = await new Promise(function (ok) {
          c.toBlob(ok, 'image/jpeg', q);
        });
        if (!blob) throw new Error('Bild nicht umwandelbar');
        if (blob.size <= ZIEL_BYTES) break;
      }
      return blob;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // Liefert die Kennung. Der Name enthält Tag, Zimmer und Motiv, nie eine Person.
  async function aufnehmen(datei, tag, zimmer, motiv) {
    const blob = await verkleinern(datei);
    const id = tag + '/' + zimmer + '-' + motiv + '-' + Date.now();
    await speicher('readwrite', function (s) {
      return s.put({ id: id, zimmer: zimmer, motiv: motiv, zeit: Date.now(), cloud: false, ausweis: meinAusweis(), blob: blob });
    });
    return id;
  }

  function alsBase64(blob) {
    return new Promise(function (ok, fehler) {
      const r = new FileReader();
      r.onload = function () {
        ok(String(r.result).split(',')[1]);
      };
      r.onerror = function () {
        fehler(r.error);
      };
      r.readAsDataURL(blob);
    });
  }

  // Erst auf dem Gerät suchen, dann in Google Drive (eigene Fotos, Leitung: alle). null = hier nicht vorhanden.
  async function holen(id) {
    if (!ID_OK.test(String(id))) return null;
    try {
      const e = await speicher('readonly', function (s) {
        return s.get(id);
      });
      if (e) return e.blob;
    } catch (fehler) {
      console.warn('Foto-Puffer nicht lesbar', fehler);
    }
    if (!DIENST_AN || !meinAusweis()) return null;
    const bild = (await dienst('bild', { id: id })).bild;
    if (!bild) return null;
    const roh = atob(bild);
    return new Blob([Uint8Array.from(roh, (z) => z.charCodeAt(0))], { type: 'image/jpeg' });
  }

  // Löscht auf dem Gerät und, falls eingeschaltet, in Google Drive.
  async function loeschen(id) {
    if (!ID_OK.test(String(id))) return;
    await speicher('readwrite', function (s) {
      return s.delete(id);
    });
    if (DIENST_AN && meinAusweis()) await dienst('loeschen', { id: id });
  }

  // Wartende Fotos senden und alten Puffer löschen. hochgeladen(eintrag) je Erfolg.
  async function nachsenden(hochgeladen) {
    if (sendetGerade) return;
    sendetGerade = true;
    try {
      const alle = await speicher('readonly', function (s) {
        return s.getAll();
      });
      for (const e of alle) {
        if (Date.now() - e.zeit > LOKAL_TAGE * 86400000) {
          await speicher('readwrite', function (s) {
            return s.delete(e.id);
          });
          continue;
        }
        // Nur mit dem Ausweis vom Aufnehmen senden, sonst stünde in Drive das falsche Kürzel.
        if (!DIENST_AN || e.cloud || !e.ausweis) continue;
        const neuerCode = ausweisKuerzel(e.ausweis) === ausweisKuerzel(meinAusweis());
        try {
          await dienst('foto', { id: e.id, bild: await alsBase64(e.blob) }, neuerCode ? meinAusweis() : e.ausweis);
        } catch (fehler) {
          if (!String(fehler.message).startsWith('Dienst: ')) throw fehler; // kein Netz: später alle
          console.warn('Foto abgelehnt', e.id, fehler);
          continue;
        }
        e.cloud = true;
        // Während des Sendens ersetzt oder gelöscht? Dann auch aus Drive nehmen.
        const nochDa = await speicher('readonly', function (s) {
          return s.get(e.id);
        });
        if (!nochDa) {
          await loeschen(e.id);
          continue;
        }
        await speicher('readwrite', function (s) {
          return s.put(e);
        });
        hochgeladen(e);
      }
    } finally {
      sendetGerade = false;
    }
  }

  return { aufnehmen: aufnehmen, holen: holen, loeschen: loeschen, nachsenden: nachsenden };
})();
