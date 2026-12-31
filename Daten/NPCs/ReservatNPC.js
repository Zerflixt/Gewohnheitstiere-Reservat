/* =========================================================
RESERVAT – ALLGEMEINES NPC-SYSTEM
========================================================= */

(function () {

    "use strict";

    const npcSystem = {};

    /* -----------------------------------------------------
    Allgemeines NPC-Gedächtnis laden
    ----------------------------------------------------- */

    npcSystem.gedaechtnisLaden = async function (npcId) {

        if (!window.firebaseAuth?.currentUser || !npcId) {
            return null;
        }

        try {

            const snapshot =
                await window.firebaseGet(
                    window.firebaseRef(
                        window.firebaseDatabase,
                        "npcGedachtnisAllgemein/" + npcId
                    )
                );

            return snapshot.val() ?? {};

        } catch (fehler) {

            console.warn(
                "[NPC] Gedächtnis nicht verfügbar:",
                npcId,
                fehler
            );

            return null;

        }

    };

    /* Ende allgemeines NPC-Gedächtnis laden */
    /* -----------------------------------------------------
    Allgemeines NPC-Spielerverzeichnis laden
    ----------------------------------------------------- */

    npcSystem.spielerverzeichnisLaden = async function () {

        try {

            const snapshot =
                await window.firebaseGet(
                    window.firebaseRef(
                        window.firebaseDatabase,
                        "users"
                    )
                );

            const verzeichnis = {};

            for (const [uid, daten] of Object.entries(snapshot.val() || {})) {

                if (!daten?.habiticaId) {
                    continue;
                }

                const spieler =
                    window.reservatSpielerSuchen(
                        window.reservatSchnappschuss,
                        daten.habiticaId
                    );

                if (!spieler?.profile?.name) {
                    continue;
                }

                verzeichnis[uid] = {
                    name: spieler.profile.name,
                    klasse: spieler.stats?.class || null
                };

            }

            return verzeichnis;

        } catch (fehler) {

            console.warn(
                "[NPC] Spielerverzeichnis nicht verfügbar:",
                fehler
            );

            return {};

        }

    };

    /* Ende allgemeines NPC-Spielerverzeichnis laden */	
	    /* -----------------------------------------------------
    Letzten anderen NPC-Gesprächspartner ermitteln
    ----------------------------------------------------- */

    npcSystem.letztenGespraechspartnerErmitteln = function (
        gedaechtnis,
        spielerverzeichnis
    ) {

        const eigeneUid =
            window.firebaseAuth?.currentUser?.uid;

        let letzterPartner = null;

        for (const [uid, eintrag] of Object.entries(gedaechtnis || {})) {

            if (uid === eigeneUid) {
                continue;
            }

            const name = spielerverzeichnis?.[uid]?.name;
            const zeitpunkt = eintrag?.letztesGespraech;

            if (!name || !Number.isFinite(zeitpunkt) || zeitpunkt <= 0) {
                continue;
            }

            if (!letzterPartner || zeitpunkt > letzterPartner.zeitpunkt) {

                letzterPartner = {
                    name: name,
                    zeitpunkt: zeitpunkt
                };

            }

        }

        return letzterPartner;

    };

    /* Ende letzten anderen NPC-Gesprächspartner ermitteln */
	    /* -----------------------------------------------------
    Allgemeines NPC-Themenwissen aufbereiten
    ----------------------------------------------------- */

    npcSystem.themenwissenAufbereiten = function (
        gedaechtnis,
        spielerverzeichnis,
        themenKonfiguration
    ) {

        const wissen = {};

        const eigeneUid =
            window.firebaseAuth?.currentUser?.uid;

        const jetzt = Date.now();

        for (const [thema, konfiguration] of Object.entries(
            themenKonfiguration || {}
        )) {

            const praefix = "thema_" + thema + "_";

            const eigenerEintrag =
                gedaechtnis?.[eigeneUid]?.gespraechsthemen?.[thema];

            const pause =
                konfiguration?.gespraechspauseMinuten ?? 0;

            wissen[praefix + "anzahl"] =
                gedaechtnis === null
                    ? null
                    : eigenerEintrag?.anzahl ?? 0;

            wissen[praefix + "pauseAktiv"] =
                gedaechtnis === null
                    ? null
                    : !!eigenerEintrag &&
                      jetzt - eigenerEintrag.zuletzt < pause * 60000;

            let letzterAnderer = null;

            for (const [uid, eintrag] of Object.entries(
                gedaechtnis || {}
            )) {

                if (uid === eigeneUid) {
                    continue;
                }

                const name =
                    spielerverzeichnis?.[uid]?.name;

                const zeitpunkt =
                    eintrag?.gespraechsthemen?.[thema]?.zuletzt;

                if (
                    !name ||
                    !Number.isFinite(zeitpunkt) ||
                    zeitpunkt <= 0
                ) {
                    continue;
                }

                if (
                    !letzterAnderer ||
                    zeitpunkt > letzterAnderer.zeitpunkt
                ) {

                    letzterAnderer = {
                        name: name,
                        zeitpunkt: zeitpunkt
                    };

                }

            }

            wissen[praefix + "letzterAnderer"] =
                letzterAnderer?.name ?? null;

            wissen[praefix + "minutenSeitAnderem"] =
                letzterAnderer
                    ? Math.max(
                        0,
                        (jetzt - letzterAnderer.zeitpunkt) / 60000
                    )
                    : null;

        }

        return wissen;

    };

    /* Ende allgemeines NPC-Themenwissen aufbereiten */
    /* -----------------------------------------------------
    Persönliches NPC-Gedächtnis speichern
    ----------------------------------------------------- */

    npcSystem.gedaechtnisSpeichern = async function (
        npcId,
        gedaechtnis
    ) {

        const user =
            window.firebaseAuth?.currentUser;

        if (!user || !npcId || !gedaechtnis) {
            return false;
        }

        try {

              await window.firebaseUpdate(
                window.firebaseRef(
                    window.firebaseDatabase,
                    "npcGedachtnisAllgemein/" +
                    npcId + "/" + user.uid
                ),
                {
                    nameBekannt:
                        gedaechtnis.nameBekannt,

                    anzahlGespraeche:
                        gedaechtnis.anzahlGespraeche,

                    letztesGespraech:
                        window.firebaseServerTimestamp()
                }
            );

            return true;

        } catch (fehler) {

            console.warn(
                "[NPC] Gedächtnis konnte nicht gespeichert werden:",
                npcId,
                fehler
            );

            return false;

        }

    };

    /* Ende persönliches NPC-Gedächtnis speichern */
    /* -----------------------------------------------------
    NPC-Gesprächsthema dauerhaft merken
    ----------------------------------------------------- */

    npcSystem.gespraechsthemaMerken = async function (
        npcId,
        thema
    ) {

        const user =
            window.firebaseAuth?.currentUser;

        if (
            !user ||
            !npcId ||
            typeof thema !== "string" ||
            !/^[a-zA-Z0-9_-]+$/.test(thema)
        ) {
            return false;
        }

        try {

            const ergebnis =
                await window.firebaseRunTransaction(
                    window.firebaseRef(
                        window.firebaseDatabase,
                        "npcGedachtnisAllgemein/" +
                        npcId + "/" + user.uid +
                        "/gespraechsthemen/" + thema
                    ),
                    function (bisher) {

                        return {
                            anzahl: (bisher?.anzahl ?? 0) + 1,
                            zuletzt: window.firebaseServerTimestamp()
                        };

                    }
                );

            return ergebnis.committed === true;

        } catch (fehler) {

            console.warn(
                "[NPC] Gesprächsthema konnte nicht gespeichert werden:",
                npcId,
                thema,
                fehler
            );

            return false;

        }

    };

    /* Ende NPC-Gesprächsthema dauerhaft merken */
    /* -----------------------------------------------------
    Spielernamen dauerhaft merken
    ----------------------------------------------------- */

    npcSystem.spielernameMerken = async function (npcId) {

        const user =
            window.firebaseAuth?.currentUser;

        if (!user || !npcId) {
            return false;
        }

        try {

            await window.firebaseUpdate(
                window.firebaseRef(
                    window.firebaseDatabase,
                    "npcGedachtnisAllgemein/" +
                    npcId + "/" + user.uid
                ),
                {
                    nameBekannt: true
                }
            );

            return true;

        } catch (fehler) {

            console.warn(
                "[NPC] Spielername konnte nicht gemerkt werden:",
                npcId,
                fehler
            );

            return false;

        }

    };

    /* Ende Spielernamen dauerhaft merken */

    /* -----------------------------------------------------
    Allgemeine NPC-Gesprächsaktionen ausführen
    ----------------------------------------------------- */

    npcSystem.aktionAusfuehren = async function (
        aktion,
        npcId,
        spielerwissen
    ) {

        /* Antworten ohne Aktion unverändert zulassen */

        if (aktion === undefined) {
            return true;
        }

                const aktionsTyp =
            typeof aktion === "string"
                ? aktion
                : aktion?.typ;

        switch (aktionsTyp) {

            case "gespraechsthemaMerken": {

                const thema = aktion?.thema;

                if (
                    typeof thema !== "string" ||
                    !Number.isInteger(
                        spielerwissen["thema_" + thema + "_anzahl"]
                    )
                ) {
                    return false;
                }

                const gespeichert =
                    await npcSystem.gespraechsthemaMerken(
                        npcId,
                        thema
                    );

                return gespeichert;

            }

            case "spielernameMerken": {

                const gespeichert =
                    await npcSystem.spielernameMerken(
                        npcId
                    );

                if (gespeichert) {

                    spielerwissen.npcKenntSpielername =
                        true;

                }

                return gespeichert;

            }

            default:

                console.warn(
                    "[NPC] Unbekannte Gesprächsaktion:",
                    aktion
                );

                return false;

        }

    };

    /* Ende allgemeine NPC-Gesprächsaktionen ausführen */	
    /* -----------------------------------------------------
    Persönliches NPC-Wissen aufbereiten
    ----------------------------------------------------- */

    npcSystem.gedaechtnisAufbereiten = function (
        gedaechtnis,
        gespraechspauseMinuten = 0
    ) {

        const user =
            window.firebaseAuth?.currentUser;

        /* Nicht verfügbares Gedächtnis berücksichtigen */

        if (!user || gedaechtnis === null) {

            return {
                npcKenntSpielername: null,
                npcErstgespraech: null,
                npcAnzahlGespraeche: null,
                npcGespraechspauseAktiv: null
            };

        }

        /* Persönlichen Gedächtniseintrag ermitteln */

        const eintrag =
            gedaechtnis[user.uid];

        const anzahl =
            eintrag?.anzahlGespraeche ?? 0;

        const letztesGespraech =
            eintrag?.letztesGespraech ?? 0;

        /* Gesprächspause berechnen */

        const pauseMillisekunden =
            gespraechspauseMinuten * 60 * 1000;

        const pauseAktiv =
            pauseMillisekunden > 0 &&
            letztesGespraech > 0 &&
            Date.now() - letztesGespraech <
                pauseMillisekunden;

        /* Allgemeines NPC-Wissenspaket zurückgeben */

        return {

            npcKenntSpielername:
                eintrag?.nameBekannt === true,

            npcErstgespraech:
                anzahl === 0,

            npcAnzahlGespraeche:
                anzahl,

            npcGespraechspauseAktiv:
                pauseAktiv

        };

    };

    /* Ende persönliches NPC-Wissen aufbereiten */
    /* -----------------------------------------------------
    Gemeinsames Spielerwissen laden
    ----------------------------------------------------- */

    npcSystem.spielerwissenLaden = async function () {

        const user =
            window.firebaseAuth?.currentUser;

        if (!user) {
            return null;
        }

        /* Bereits vorhandene Avatardaten verwenden */

        const avatar =
            window.avatarNachUid?.[user.uid];

        /* Gemeinsames Wissenspaket vorbereiten */

        const wissen = {

            spielername:
                avatar?.dataset?.spielerName ||
                null,

            valoriaBesuche: null,

            traudelBekannt: null,

            traudelKenntSpielername: null

        };

        /* Valoria-Besuche ermitteln */

        try {

            const snapshot =
                await window.firebaseGet(
                    window.firebaseRef(
                        window.firebaseDatabase,
                        "spieler/" + user.uid +
                        "/extern/taten/valoriaBesuche"
                    )
                );

            wissen.valoriaBesuche =
                snapshot.val()?.anzahl ?? 0;

        } catch (fehler) {

            console.warn(
                "[NPC] Valoria-Wissen nicht verfügbar:",
                fehler
            );

        }

        /* Bekanntschaft mit Traudel ermitteln */

        try {

            const snapshot =
                await window.firebaseGet(
                    window.firebaseRef(
                        window.firebaseDatabase,
                        "npcGedachtnis/traudel/" +
                        user.uid
                    )
                );

            const gedaechtnis =
                snapshot.val();

            wissen.traudelBekannt =
                gedaechtnis?.traudelBekannt === true;

            wissen.traudelKenntSpielername =
                gedaechtnis?.nameGenannt === true;

        } catch (fehler) {

            console.warn(
                "[NPC] Traudel-Wissen nicht verfügbar:",
                fehler
            );

        }

        return wissen;

    };

    /* Ende gemeinsames Spielerwissen laden */
	
    /* -----------------------------------------------------
    Allgemeine Gesprächsbedingungen prüfen
    ----------------------------------------------------- */

    npcSystem.bedingungErfuellt = function (
        bedingung,
        wissen
    ) {

        /* Ohne Bedingung immer verfügbar */

        if (bedingung === undefined) {
            return true;
        }

        /* Ungültige Bedingungen abfangen */

        if (
            !bedingung ||
            typeof bedingung !== "object" ||
            Array.isArray(bedingung)
        ) {
            return false;
        }

        /* Alle angegebenen Bedingungen prüfen */

        return Object.entries(bedingung).every(
            function ([schluessel, vergleiche]) {

                const wert = wissen?.[schluessel];

                /* Unbekannte Werte ausschließen */

                if (wert === null || wert === undefined) {
                    return false;
                }

                if (
                    !vergleiche ||
                    typeof vergleiche !== "object" ||
                    Array.isArray(vergleiche)
                ) {
                    return false;
                }

                return Object.entries(vergleiche).every(
                    function ([operator, vergleichswert]) {

                        switch (operator) {

                            case "gleich":
                                return wert === vergleichswert;

                            case "groesserAls":
                                return (
                                    typeof wert === "number" &&
                                    typeof vergleichswert === "number" &&
                                    wert > vergleichswert
                                );

                            case "kleinerAls":
                                return (
                                    typeof wert === "number" &&
                                    typeof vergleichswert === "number" &&
                                    wert < vergleichswert
                                );

                            default:
                                return false;

                        }

                    }
                );

            }
        );

    };

    /* Ende allgemeine Gesprächsbedingungen prüfen */
    /* -----------------------------------------------------
    Zufallswert auswählen
    ----------------------------------------------------- */

    npcSystem.zufallAuswaehlen = function (wert) {

        /* Einzelnen Wert unverändert zurückgeben */

        if (!Array.isArray(wert)) {
            return wert;
        }

        /* Leere Auswahl abfangen */

        if (wert.length === 0) {
            return null;
        }

        /* Gleichberechtigte Zufallsauswahl */

        const index =
            Math.floor(Math.random() * wert.length);

        return wert[index];

    };

    /* Ende Zufallswert auswählen */

    /* -----------------------------------------------------
    Platzhalter in Gesprächs- und Antworttexten ersetzen
    ----------------------------------------------------- */

    npcSystem.textAufbereiten = function (
        text,
        spielerwissen
    ) {

        if (typeof text !== "string") {
            return text;
        }

        return text.replace(
            /\{([a-zA-Z0-9_]+)\}/g,
            function (platzhalter, schluessel) {

                const wert =
                    Object.prototype.hasOwnProperty.call(
                        spielerwissen || {},
                        schluessel
                    )
                        ? spielerwissen[schluessel]
                        : null;

                if (wert === null || wert === undefined) {

                    console.warn(
                        "[NPC] Unbekannter Textplatzhalter:",
                        schluessel
                    );

                    return platzhalter;

                }

                return String(wert);

            }
        );

    };

    /* Ende Textplatzhalter ersetzen */	
    /* -----------------------------------------------------
    Gesprächsabschnitt aufbereiten
    ----------------------------------------------------- */

    npcSystem.dialogAufbereiten = function (
        dialogDaten,
        dialogId,
        spielerwissen
    ) {

        const abschnitt = dialogDaten.dialoge[dialogId];

        if (!abschnitt) {

            console.error(
                "[NPC] Gesprächsabschnitt nicht gefunden:",
                dialogId
            );

            return null;

        }

        /* Stufe 1: Gesprächsvariante auswählen */

        /* Stufe 1: Gesprächsvariante auswählen */

        let variante = abschnitt;

        if (Array.isArray(abschnitt.varianten)) {

            /* Passende bedingte Varianten ermitteln */

            const passendeVarianten =
                abschnitt.varianten.filter(
                    function (eintrag) {

                        return (
                            eintrag.bedingung !== undefined &&
                            npcSystem.bedingungErfuellt(
                                eintrag.bedingung,
                                spielerwissen
                            )
                        );

                    }
                );

            /* Allgemeine Varianten als Rückfalllösung */

            const standardVarianten =
                abschnitt.varianten.filter(
                    function (eintrag) {

                        return eintrag.bedingung === undefined;

                    }
                );

            /* Passende Varianten bevorzugen */

            const kandidaten =
                passendeVarianten.length > 0
                    ? passendeVarianten
                    : standardVarianten;

            /* Priorität einer Variante ermitteln */

            const prioritaetErmitteln = function (eintrag) {

                return Number.isFinite(eintrag.prioritaet)
                    ? eintrag.prioritaet
                    : 0;

            };

            /* Höchste vorhandene Priorität ermitteln */

            const hoechstePrioritaet =
                Math.max(
                    ...kandidaten.map(prioritaetErmitteln)
                );

            /* Nur gleichrangige Spitzenvarianten zulassen */

            const bevorzugteVarianten =
                kandidaten.filter(function (eintrag) {

                    return (
                        prioritaetErmitteln(eintrag) ===
                        hoechstePrioritaet
                    );

                });

            /* Zufällig zwischen diesen Varianten auswählen */

            variante =
                npcSystem.zufallAuswaehlen(
                    bevorzugteVarianten
                );

        }

        /* Ende bedingte Gesprächsvariante auswählen */

        if (!variante) {
            return null;
        }

        /* Stufe 2: Einzelne Inhalte auswählen */

        const grafik =
            npcSystem.zufallAuswaehlen(variante.grafik);

        const text =
            npcSystem.textAufbereiten(
                npcSystem.zufallAuswaehlen(variante.text),
                spielerwissen
            );

        /* Verfügbare Antwortmöglichkeiten ermitteln */

        const antworten =
            (variante.antworten || [])
                .filter(function (antwort) {

                    return npcSystem.bedingungErfuellt(
                        antwort.bedingung,
                        spielerwissen
                    );

                })
                .map(function (antwort) {

                    return {
                        ...antwort,
                        text: npcSystem.textAufbereiten(
                            npcSystem.zufallAuswaehlen(antwort.text),
                            spielerwissen
                        )
                    };

                });

        /* Ende verfügbare Antwortmöglichkeiten ermitteln */

        /* Fertigen Gesprächsabschnitt zurückgeben */

        return {
            id: dialogId,
            grafik: grafik,
            text: text,
            antworten: antworten,
            aktion: variante.aktion
        };

    };

    /* Ende Gesprächsabschnitt aufbereiten */
	
    /* -----------------------------------------------------
    Allgemeine Dialogfläche erzeugen
    ----------------------------------------------------- */

    npcSystem.dialogFlaecheErzeugen = function () {

        /* Spielfeld suchen */

        const spielfeld =
            document.getElementById("spielfeld");

        if (!spielfeld) {

            console.error(
                "[NPC] Spielfeld nicht gefunden."
            );

            return null;

        }

        /* Vorhandenen Dialog nicht überschreiben */

        if (document.getElementById("reservatNpcDialogTest")) {
            return null;
        }

        /* Dialogfläche erzeugen */

        const dialog =
            document.createElement("div");

        dialog.id =
            "reservatNpcDialogTest";

        /* Zoom-Ebene erzeugen */

        const zoomEbene =
            document.createElement("div");

        zoomEbene.id =
            "reservatNpcDialogZoomEbene";

        dialog.appendChild(zoomEbene);

        /* Gemeinsamen Dialog-Hintergrund einsetzen */

        const hintergrund =
            document.createElement("img");

        hintergrund.src =
            "Daten/NPCs/Dialog-Hintergrund_01_768.png";

        hintergrund.id =
            "reservatNpcDialogHintergrund";

        zoomEbene.appendChild(hintergrund);
        /* -------------------------------------------------
        Dialog-Schließkreuz erzeugen
        ------------------------------------------------- */

        const beendenX =
            document.createElement("img");

        beendenX.id =
            "reservatNpcDialogBeenden";

        beendenX.src =
            "Daten/NPCs/dialog_beenden_X.png";

        beendenX.alt =
            "Dialog beenden";

        beendenX.addEventListener(
            "click",
            function (ereignis) {

                ereignis.stopPropagation();

                dialog.remove();

            }
        );

        zoomEbene.appendChild(beendenX);

        /* Ende Dialog-Schließkreuz erzeugen */
        /* Dialogfläche bereitstellen */

        return {
            spielfeld: spielfeld,
            dialog: dialog,
            zoomEbene: zoomEbene
        };

    };

    /* Ende allgemeine Dialogfläche erzeugen */
	
    /* -----------------------------------------------------
    Individuelle NPC-Grafik erzeugen
    ----------------------------------------------------- */

    npcSystem.dialogGrafikErzeugen = function (
        sonderfeld,
        dialogDaten,
        gespraechsabschnitt
    ) {

        /* Grafikdatei aus Dialogdaten ermitteln */

        const dateiname =
            dialogDaten.grafiken?.[gespraechsabschnitt.grafik];

        if (!dateiname) {

            console.warn(
                "[NPC] Dialoggrafik nicht gefunden:",
                gespraechsabschnitt.grafik
            );

            return null;

        }

        /* Speicherort der Dialogdatei ermitteln */

        const dialogDateiURL =
            new URL(
                sonderfeld.dialogDatei,
                document.baseURI
            );

        /* Grafikpfad relativ zur Dialogdatei auflösen */

        const grafikURL =
            new URL(
                dateiname,
                dialogDateiURL
            );

        /* NPC-Grafik erzeugen */

        const figur =
            document.createElement("img");

        figur.id =
            "reservatNpcDialogFigur";

        figur.src =
            grafikURL.href;

        figur.alt =
            dialogDaten.name || sonderfeld.npc;

        return figur;

    };

    /* Ende individuelle NPC-Grafik erzeugen */
	
    /* -----------------------------------------------------
    Allgemeines NPC-Textfeld erzeugen
    ----------------------------------------------------- */

    npcSystem.dialogTextErzeugen = function (text) {

        /* Canvas erzeugen */

        const canvas =
            document.createElement("canvas");

        canvas.id =
            "reservatNpcDialogText";

        canvas.width = 900;
        canvas.height = 700;

        const context =
            canvas.getContext("2d");

        /* Schrift festlegen */

        context.font =
            "48px Georgia, serif";

        context.fillStyle =
            "#000000";

        context.textBaseline =
            "top";

        /* Helle Textkontur */

        context.strokeStyle = "#FFF4D6";
        context.lineWidth = 3;
        context.lineJoin = "round";

        /* Ende helle Textkontur */
        /* Textbereich festlegen */

        const rand = 10;
        const zeilenHoehe = 60;

        const maxBreite =
            canvas.width - rand * 2;


        /* Sämtliche Textzeilen vorbereiten */

        const zeilen = [];

        const absaetze =
            String(text ?? "").split("\n");

        for (const absatz of absaetze) {

            /* Kursive Regieanweisung erkennen */

            const kursiv =
                absatz.startsWith("*") &&
                absatz.endsWith("*") &&
                absatz.length > 2;

            const absatzText =
                kursiv
                    ? absatz.slice(1, -1)
                    : absatz;

            context.font =
                kursiv
                    ? "italic 48px Georgia, serif"
                    : "48px Georgia, serif";

            const woerter =
                absatzText.split(/\s+/);

            let zeile = "";

            for (const wort of woerter) {

                const testZeile =
                    zeile ? zeile + " " + wort : wort;

                if (
                    zeile &&
                    context.measureText(testZeile).width > maxBreite
                ) {

				zeilen.push({
					text: zeile,
					kursiv: kursiv
				});

                    zeile = wort;

                } else {

                    zeile = testZeile;

                }

            }

            zeilen.push({
                text: zeile,
                kursiv: kursiv
            });

        }

        /* Textblock vertikal zentrieren */

        const textHoehe =
            zeilen.length * zeilenHoehe;

        let y =
            Math.max(
                rand,
                (canvas.height - textHoehe) / 2
            );

        /* Vorbereitete Textzeilen zeichnen */

        for (const zeile of zeilen) {

            context.font =
                zeile.kursiv
                    ? "italic 48px Georgia, serif"
                    : "48px Georgia, serif";

            context.strokeText(zeile.text, rand, y);
            context.fillText(zeile.text, rand, y);

            y += zeilenHoehe;

        }

        /* Ende vertikale Textzentrierung */

        if (y > canvas.height) {

            console.warn(
                "[NPC] Dialogtext überschreitet Textfeld."
            );

        }

        return canvas;

    };

    /* Ende allgemeines NPC-Textfeld erzeugen */
	
    /* -----------------------------------------------------
    Eigenen Spieleravatar für NPC-Dialog erzeugen
    ----------------------------------------------------- */

    npcSystem.dialogSpieleravatarErzeugen = function () {

        /* Eigenen Spieleravatar ermitteln */

        const firebaseUser =
            window.firebaseAuth?.currentUser;

        const eigenerAvatar =
            firebaseUser
                ? window.avatarNachUid?.[firebaseUser.uid]
                : null;

        if (!eigenerAvatar) {

            return null;

        }

        /* Eigenes Dialog-Canvas erzeugen */

        const spielerAvatar =
            document.createElement("canvas");

        spielerAvatar.id =
            "reservatNpcDialogSpieler";

        spielerAvatar.width =
            eigenerAvatar.width;

        spielerAvatar.height =
            eigenerAvatar.height;

        /* Bereits aufgebauten Avatar kopieren */

        const context =
            spielerAvatar.getContext("2d");

        context.drawImage(
            eigenerAvatar,
            0,
            0
        );

        return spielerAvatar;

    };

    /* Ende eigenen Spieleravatar erzeugen */
	
    /* -----------------------------------------------------
    Allgemeine NPC-Antwortfläche erzeugen
    ----------------------------------------------------- */

    npcSystem.dialogAntwortflaecheErzeugen = function () {

        /* Canvas erzeugen */

        const canvas =
            document.createElement("canvas");

        canvas.id =
            "reservatNpcDialogAntwortflaeche";

        canvas.width = 700;
        canvas.height = 500;

        return canvas;

    };

    /* Ende allgemeine NPC-Antwortfläche erzeugen */
	
    /* -----------------------------------------------------
    NPC-Antworttexte vorbereiten
    ----------------------------------------------------- */

    npcSystem.dialogAntworttexteVorbereiten = function (
        canvas,
        antworten
    ) {

        const context =
            canvas.getContext("2d");

        context.font =
            "bold 36px Georgia, serif";

        const maxBreite =
            canvas.width - 40;

        return antworten.map(function (antwort) {

            const zeilen = [];

            const woerter =
                String(antwort.text ?? "").split(/\s+/);

            let zeile = "";

            for (const wort of woerter) {

                const testZeile =
                    zeile ? zeile + " " + wort : wort;

                if (
                    zeile &&
                    context.measureText(testZeile).width > maxBreite
                ) {

                    zeilen.push(zeile);

                    zeile = wort;

                } else {

                    zeile = testZeile;

                }

            }

            zeilen.push(zeile);

            return {
                ...antwort,
                zeilen: zeilen
            };

        });

    };

    /* Ende NPC-Antworttexte vorbereiten */
	
    /* -----------------------------------------------------
    NPC-Antwortmöglichkeiten zeichnen
    ----------------------------------------------------- */

    npcSystem.dialogAntwortenZeichnen = function (
        canvas,
        antworten,
        auswahl = null
    ) {

        const context =
            canvas.getContext("2d");

        /* Vorherige Darstellung löschen */

        context.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        /* Schriftbild festlegen */

        context.font =
            "bold 36px Georgia, serif";

        context.textBaseline =
            "middle";

        context.fillStyle =
            "#2b2118";

        context.strokeStyle =
            "#FFF4D6";

        context.lineWidth = 3;
        context.lineJoin = "round";

        /* Positionen der Antwortmöglichkeiten */

        const positionen = [65, 150, 235];
        const zeilenHoehe = 40;

        /* Antworten einzeln zeichnen */

        antworten.forEach(function (antwort, index) {

            const mitte =
                positionen[index];

            if (mitte === undefined) {

                console.warn(
                    "[NPC] Zu viele Antwortmöglichkeiten."
                );

                return;

            }

            /* Ausgewählte Antwort hervorheben */

            context.shadowColor =
                auswahl === index
                    ? "#63ff63"
                    : "transparent";

            context.shadowBlur =
                auswahl === index ? 12 : 0;

            /* Mehrzeilige Antwort zentrieren */

            const startY =
                mitte -
                (antwort.zeilen.length - 1) *
                zeilenHoehe / 2;

            antwort.zeilen.forEach(function (zeile, i) {

                const y =
                    startY + i * zeilenHoehe;

                context.strokeText(zeile, 20, y);
                context.fillText(zeile, 20, y);

            });

        });

        /* Leuchteffekt zurücksetzen */

        context.shadowColor = "transparent";
        context.shadowBlur = 0;

    };

    /* Ende NPC-Antwortmöglichkeiten zeichnen */
	
    /* -----------------------------------------------------
    Angeklickte NPC-Antwort ermitteln
    ----------------------------------------------------- */

    npcSystem.dialogAntwortErmitteln = function (
        canvas,
        antworten,
        ereignis
    ) {

        /* Tatsächliche Canvas-Größe ermitteln */

        const rechteck =
            canvas.getBoundingClientRect();

        if (!rechteck.height) {

            return null;

        }

        /* Klickposition in Canvas-Koordinaten umrechnen */

        const mausY =
            (ereignis.clientY - rechteck.top) *
            (canvas.height / rechteck.height);

        /* Antwort anhand ihrer Position bestimmen */

        const index =
            Math.floor((mausY - 22.5) / 85);

        /* Ungültige Auswahl abfangen */

        if (
            index < 0 ||
            index >= antworten.length ||
            index >= 3
        ) {

            return null;

        }

        return index;

    };

    /* Ende angeklickte NPC-Antwort ermitteln */
	
    /* -----------------------------------------------------
    Allgemeinen NPC-Weiter-Pfeil erzeugen
    ----------------------------------------------------- */

    npcSystem.dialogWeiterPfeilErzeugen = function () {

        const pfeil =
            document.createElement("img");

        pfeil.id =
            "reservatNpcDialogWeiter";

        pfeil.classList.add("reservatNPCWeiter");
        pfeil.src =
            "Daten/NPCs/dialog_weiter_pfeil_medaillon.png";

        pfeil.alt =
            "Weiter";

        /* Ohne Antwortauswahl ausblenden */

        pfeil.style.display = "none";

        return pfeil;

    };

    /* Ende allgemeinen NPC-Weiter-Pfeil erzeugen */
	
    /* -----------------------------------------------------
    NPC-Weiter-Pfeil positionieren
    ----------------------------------------------------- */

    npcSystem.dialogWeiterPfeilPositionieren = function (
        pfeil,
        antwortflaeche,
        index
    ) {

        /* Mittelpunkt der ausgewählten Antwort */

        const positionen = [65, 150, 235];

        const mitte =
            positionen[index];

        if (mitte === undefined) {

            return;

        }

        /* Position innerhalb der Zoom-Ebene berechnen */

        const y =
            antwortflaeche.offsetTop +
            antwortflaeche.offsetHeight *
            (mitte / antwortflaeche.height);

        /* Weiter-Pfeil ausrichten */

        pfeil.style.right = "auto";
        pfeil.style.bottom = "auto";

        pfeil.style.left = "60%";
        pfeil.style.top = y + "px";

        pfeil.style.transform = "translateY(-50%)";

        /* Weiter-Pfeil sichtbar und aktiv machen */

        pfeil.style.display = "block";

        pfeil.classList.add("aktiv");

    };

    /* Ende NPC-Weiter-Pfeil positionieren */
    /* -----------------------------------------------------
    NPC-Dialogdaten laden
    ----------------------------------------------------- */

    npcSystem.dialogDatenLaden = async function (sonderfeld) {

        if (!sonderfeld?.dialogDatei) {

            console.error(
                "[NPC] Dialogdatei nicht angegeben:",
                sonderfeld?.npc
            );

            return null;

        }

        try {

            const antwort = await fetch(
                sonderfeld.dialogDatei,
                { cache: "no-store" }
            );

            if (!antwort.ok) {

                throw new Error(
                    "HTTP-Fehler " + antwort.status
                );

            }

            const daten = await antwort.json();

            /* Grundstruktur prüfen */

            if (
                daten.version !== 1 ||
                daten.npc !== sonderfeld.npc ||
                !daten.start ||
                !daten.dialoge ||
                !daten.dialoge[daten.start]
            ) {

                throw new Error(
                    "Ungültige Dialogdaten"
                );

            }

            return daten;

        } catch (fehler) {

            console.error(
                "[NPC] Dialogdatei konnte nicht geladen werden:",
                sonderfeld.dialogDatei,
                fehler
            );

            return null;

        }

    };

    /* Ende NPC-Dialogdaten laden */
    /* -----------------------------------------------------
    NPC-Dialog öffnen
    ----------------------------------------------------- */

    npcSystem.dialogOeffnen = async function (sonderfeld) {

        if (!sonderfeld || !sonderfeld.npc) {
            return;
        }

        /* Individuelle Dialogdaten laden */

        const dialogDaten =
            await npcSystem.dialogDatenLaden(sonderfeld);

        if (!dialogDaten) {
            return;
        }
        /* -------------------------------------------------
        Gemeinsames Spielerwissen für das Gespräch laden
        ------------------------------------------------- */

        const gemeinsamesWissen =
            await npcSystem.spielerwissenLaden();

        /* Allgemeines NPC-Gedächtnis laden */

        const npcGedaechtnis =
            await npcSystem.gedaechtnisLaden(
                dialogDaten.npc
            );

        /* Persönliches NPC-Wissen aufbereiten */

        const npcWissen =
            npcSystem.gedaechtnisAufbereiten(
                npcGedaechtnis,
                dialogDaten.gespraechspauseMinuten
            );

        /* Beide Wissensbereiche zusammenführen */

        const spielerwissen = {
            ...gemeinsamesWissen,
            ...npcWissen
        };

        /* Ende NPC-Wissen zusammenführen */
        /* -------------------------------------------------
        Wissen über andere Gesprächspartner ergänzen
        ------------------------------------------------- */

        const spielerverzeichnis =
            await npcSystem.spielerverzeichnisLaden();

        const letzterPartner =
            npcSystem.letztenGespraechspartnerErmitteln(
                npcGedaechtnis,
                spielerverzeichnis
            );

        spielerwissen.letzterAndererGespraechspartner =
            letzterPartner?.name ?? null;

        spielerwissen.minutenSeitAnderemGespraech =
            letzterPartner
                ? Math.max(
                    0,
                    (Date.now() - letzterPartner.zeitpunkt) / 60000
                )
                : null;

        /* Ende Wissen über andere Gesprächspartner ergänzen */
		        /* -------------------------------------------------
        Allgemeines NPC-Themenwissen ergänzen
        ------------------------------------------------- */

        Object.assign(
            spielerwissen,
            npcSystem.themenwissenAufbereiten(
                npcGedaechtnis,
                spielerverzeichnis,
                dialogDaten.gespraechsthemen
            )
        );

        /* Ende allgemeines NPC-Themenwissen ergänzen */
		        /* -------------------------------------------------
        Zeit seit letzter eigener NPC-Begegnung ergänzen
        ------------------------------------------------- */

        const eigeneUid =
            window.firebaseAuth?.currentUser?.uid;

        const letzteEigeneBegegnung =
            npcGedaechtnis?.[eigeneUid]?.letztesGespraech;

        spielerwissen.npcTageSeitLetztemGespraech =
            Number.isFinite(letzteEigeneBegegnung) &&
            letzteEigeneBegegnung > 0
                ? Math.max(
                    0,
                    (Date.now() - letzteEigeneBegegnung) / 86400000
                )
                : null;

        /* Ende Zeit seit letzter eigener NPC-Begegnung ergänzen */
		        /* -------------------------------------------------
        Allgemeines Spielerklassenwissen ergänzen
        ------------------------------------------------- */

        spielerwissen.spielerklasse =
            spielerverzeichnis[eigeneUid]?.klasse ?? null;

        /* Ende allgemeines Spielerklassenwissen ergänzen */
		        /* -------------------------------------------------
        Bekannten Spieler derselben Klasse auswählen
        ------------------------------------------------- */

        const bekannteSpielerGleicherKlasse =
            Object.entries(spielerverzeichnis)
                .filter(([uid, spieler]) =>
                    uid !== eigeneUid &&
                    spielerwissen.spielerklasse !== null &&
                    spieler.klasse === spielerwissen.spielerklasse &&
                    spieler.name &&
                    npcGedaechtnis?.[uid]?.nameBekannt === true
                )
                .map(([uid, spieler]) => spieler.name);

        spielerwissen.andererNameGleicherKlasse =
            bekannteSpielerGleicherKlasse.length > 0
                ? bekannteSpielerGleicherKlasse[
                    Math.floor(
                        Math.random() *
                        bekannteSpielerGleicherKlasse.length
                    )
                ]
                : null;

        /* Ende bekannten Spieler derselben Klasse auswählen */
        /* Vorläufige Testausgabe */

        console.log(
            "[NPC] Gemeinsames Spielerwissen:",
            spielerwissen
        );

        /* Ende gemeinsames Spielerwissen laden */
        /* Ersten Gesprächsabschnitt aufbereiten */

        const startDialog =
            npcSystem.dialogAufbereiten(
                dialogDaten,
                dialogDaten.start,
                spielerwissen
            );

        if (!startDialog) {
            return;
        }

        /* Vorläufige Testausgabe */

        console.log(
            "[NPC] Dialogdaten erfolgreich geladen:",
            dialogDaten.name
        );

        console.log(
            "[NPC] Erster Gesprächsabschnitt:",
            startDialog
        );

        /* Ende vorläufige Testausgabe */

        /* -------------------------------------------------
        Dialogfenster einblenden
        ------------------------------------------------- */

        const dialogFlaeche =
            npcSystem.dialogFlaecheErzeugen();

        if (!dialogFlaeche) {
            return;
        }
        /* -------------------------------------------------
        Individuelle NPC-Grafik einsetzen
        ------------------------------------------------- */

        let figur =
            npcSystem.dialogGrafikErzeugen(
                sonderfeld,
                dialogDaten,
                startDialog
            );

        if (figur) {

            dialogFlaeche.zoomEbene.appendChild(
                figur
            );

        }

        /* Ende individuelle NPC-Grafik einsetzen */

        /* -------------------------------------------------
        Individuellen NPC-Text einsetzen
        ------------------------------------------------- */
        let textfeld =
            npcSystem.dialogTextErzeugen(
                startDialog.text
            );

        dialogFlaeche.zoomEbene.appendChild(
            textfeld
        );

        /* Ende individuellen NPC-Text einsetzen */
		
        /* -------------------------------------------------
        Eigenen Spieleravatar einsetzen
        ------------------------------------------------- */

        const spielerAvatar =
            npcSystem.dialogSpieleravatarErzeugen();

        if (spielerAvatar) {

            dialogFlaeche.zoomEbene.appendChild(
                spielerAvatar
            );

        }

        /* Ende eigenen Spieleravatar einsetzen */

        /* -------------------------------------------------
        NPC-Antwortmöglichkeiten einsetzen
        ------------------------------------------------- */

        const antwortflaeche =
            npcSystem.dialogAntwortflaecheErzeugen();

        let antworten =
            npcSystem.dialogAntworttexteVorbereiten(
                antwortflaeche,
                startDialog.antworten
            );

        npcSystem.dialogAntwortenZeichnen(
            antwortflaeche,
            antworten
        );

        dialogFlaeche.zoomEbene.appendChild(
            antwortflaeche
        );

        /* Ende NPC-Antwortmöglichkeiten einsetzen */	

        /* -------------------------------------------------
        NPC-Weiter-Pfeil einsetzen
        ------------------------------------------------- */

        const weiterPfeil =
            npcSystem.dialogWeiterPfeilErzeugen();

        dialogFlaeche.zoomEbene.appendChild(
            weiterPfeil
        );

        /* Ende NPC-Weiter-Pfeil einsetzen */

        /* -------------------------------------------------
        NPC-Antwortauswahl ermöglichen
        ------------------------------------------------- */

        let gewaehlteAntwort = null;

        antwortflaeche.addEventListener(
            "click",
            function (ereignis) {

                ereignis.stopPropagation();

                const index =
                    npcSystem.dialogAntwortErmitteln(
                        antwortflaeche,
                        antworten,
                        ereignis
                    );

                if (index === null) {

                    return;

                }

                /* Gewählte Antwort merken */

                gewaehlteAntwort = index;

                /* Antwortfläche neu zeichnen */

                npcSystem.dialogAntwortenZeichnen(
                    antwortflaeche,
                    antworten,
                    gewaehlteAntwort
                );

                /* Weiter-Pfeil anzeigen und positionieren */

                npcSystem.dialogWeiterPfeilPositionieren(
                    weiterPfeil,
                    antwortflaeche,
                    gewaehlteAntwort
                );

                /* Ende Weiter-Pfeil anzeigen */
            }
        );

        /* Ende NPC-Antwortauswahl ermöglichen */		
		
        /* -------------------------------------------------
        Gesprächsabschnitt wechseln
        ------------------------------------------------- */

        function gespraechsabschnittWechseln(dialogId) {

            /* Neuen Gesprächsabschnitt aufbereiten */

            const neuerDialog =
                npcSystem.dialogAufbereiten(
                    dialogDaten,
                    dialogId,
                    spielerwissen
                );

            if (!neuerDialog) {

                return;

            }

            /* NPC-Grafik austauschen */

            if (figur) {

                figur.remove();

            }

            figur =
                npcSystem.dialogGrafikErzeugen(
                    sonderfeld,
                    dialogDaten,
                    neuerDialog
                );

            if (figur) {

                dialogFlaeche.zoomEbene.appendChild(
                    figur
                );

            }

            /* Gesprächstext austauschen */

            const neuesTextfeld =
                npcSystem.dialogTextErzeugen(
                    neuerDialog.text
                );

            textfeld.replaceWith(neuesTextfeld);

            textfeld = neuesTextfeld;

            /* Neue Antwortmöglichkeiten vorbereiten */

            antworten =
                npcSystem.dialogAntworttexteVorbereiten(
                    antwortflaeche,
                    neuerDialog.antworten
                );

            /* Bisherige Antwortauswahl zurücksetzen */

            gewaehlteAntwort = null;

            weiterPfeil.style.display = "none";

            weiterPfeil.classList.remove("aktiv");

            /* Neue Antworten zeichnen */

            npcSystem.dialogAntwortenZeichnen(
                antwortflaeche,
                antworten
            );

        }

        /* Ende Gesprächsabschnitt wechseln */
		
        /* -------------------------------------------------
        Ausgewählte NPC-Antwort bestätigen
        ------------------------------------------------- */

        weiterPfeil.addEventListener(
            "click",
            async function (ereignis) {

                ereignis.stopPropagation();

                /* Gültige Antwortauswahl sicherstellen */

                if (gewaehlteAntwort === null) {

                    return;

                }

                const antwort =
                    antworten[gewaehlteAntwort];

                if (!antwort) {

                    return;

                }
                /* Gesprächsaktion ausführen */

                if (antwort.aktion !== undefined) {

                    /* Mehrfachbestätigung verhindern */

                    weiterPfeil.style.pointerEvents =
                        "none";

                    antwortflaeche.style.pointerEvents =
                        "none";

                    const erfolgreich =
                        await npcSystem.aktionAusfuehren(
                            antwort.aktion,
                            dialogDaten.npc,
                            spielerwissen
                        );

                    weiterPfeil.style.pointerEvents =
                        "";

                    antwortflaeche.style.pointerEvents =
                        "";

                    /* Geschlossenen Dialog berücksichtigen */

                    if (!dialogFlaeche.dialog.isConnected) {
                        return;
                    }

                    /* Bei fehlgeschlagener Aktion nicht fortfahren */

                    if (!erfolgreich) {
                        return;
                    }

                }

                /* Ende Gesprächsaktion ausführen */
                /* Gespräch beenden */

                if (antwort.weiter === null) {

                    dialogFlaeche.dialog.remove();

                    return;

                }

                /* Nächsten Gesprächsabschnitt aufrufen */

                gespraechsabschnittWechseln(
                    antwort.weiter
                );

            }
        );

        /* Ende ausgewählte NPC-Antwort bestätigen */
		        /* -------------------------------------------------
        Reguläre NPC-Begegnung registrieren
        ------------------------------------------------- */

        if (
            npcWissen.npcGespraechspauseAktiv === false
        ) {

            const gespeichert =
                await npcSystem.gedaechtnisSpeichern(
                    dialogDaten.npc,
                    {
                        nameBekannt:
                            npcWissen.npcKenntSpielername,

                        anzahlGespraeche:
                            npcWissen.npcAnzahlGespraeche + 1
                    }
                );

            console.log(
                "[NPC] Begegnung gespeichert:",
                gespeichert
            );

        }

        /* Ende reguläre NPC-Begegnung registrieren */
		        /* -------------------------------------------------
        Automatische Begrüßungsaktion ausführen
        ------------------------------------------------- */

        if (startDialog.aktion !== undefined) {

            const erfolgreich =
                await npcSystem.aktionAusfuehren(
                    startDialog.aktion,
                    dialogDaten.npc,
                    spielerwissen
                );

            if (!erfolgreich) {
                return;
            }

        }

        /* Ende automatische Begrüßungsaktion ausführen */
        dialogFlaeche.spielfeld.appendChild(
            dialogFlaeche.dialog
        );

        /* Ende Dialogfenster einblenden */
		
        /* -------------------------------------------------
        Vorhandenen NPC-Dialogzoom initialisieren
        ------------------------------------------------- */

        window.npcDialogZoomInitialisieren(
            dialogFlaeche.dialog,
            dialogFlaeche.zoomEbene
        );

        /* Ende NPC-Dialogzoom initialisieren */
		

    };

    /* Ende NPC-Dialog öffnen */


    /* -----------------------------------------------------
    NPC-System bereitstellen
    ----------------------------------------------------- */

    window.reservatNPC = npcSystem;

})();

/* Ende allgemeines NPC-System */