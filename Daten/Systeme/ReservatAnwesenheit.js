/* =========================================================
RESERVAT - ANWESENHEITSTRACKER
========================================================= */

(function () {
    /* Anwesenheitserfassung zentral aktivieren */

    const anwesenheitsErfassungAktiv = true;

    /* Ende Schalter Anwesenheitserfassung */
    /* Bereits bestätigte Anwesenheitstage merken */

    const bestaetigteTage = new Set();

    /* Gleichzeitige Schreibversuche verhindern */

    const laufendeSpeicherungen = new Set();


    /* -----------------------------------
    Anwesenheit einmalig speichern
    ----------------------------------- */

    window.reservatAnwesenheitSpeichern =
    async function (uid, datum) {

        if (
            !uid ||
            !datum ||
            window.firebaseAuth?.currentUser?.uid !== uid
        ) {
            return false;
        }

        const schluessel = uid + "/" + datum;

        if (
            bestaetigteTage.has(schluessel) ||
            laufendeSpeicherungen.has(schluessel)
        ) {
            return false;
        }

        laufendeSpeicherungen.add(schluessel);

        try {

            const anwesenheitRef =
                window.firebaseRef(
                    window.firebaseDatabase,
                    "spieler/" + uid +
                    "/extern/taten/anwesenheit/" +
                    datum
                );

            /* Nur bisher fehlende Tage eintragen */

            const ergebnis =
                await window.firebaseRunTransaction(
                    anwesenheitRef,
                    function (bisher) {

                        if (bisher === true) {
                            return undefined;
                        }

                        return true;
                    },
                    { applyLocally: false }
                );

            /* Bestätigten Eintrag lokal merken */

            if (
                ergebnis.committed ||
                ergebnis.snapshot.val() === true
            ) {
                bestaetigteTage.add(schluessel);
            }

            /* Nur bei einem neuen Eintrag true zurückgeben */

            return ergebnis.committed;

        } catch (fehler) {

            console.error(
                "Anwesenheit konnte nicht gespeichert werden:",
                fehler
            );

            return false;

        } finally {

            laufendeSpeicherungen.delete(schluessel);

        }

    }; /* Ende reservatAnwesenheitSpeichern */
    /* -----------------------------------
    Anwesenheit der letzten 7 Tage auswerten
    ----------------------------------- */

    window.reservatAnwesenheitAuswerten =
    async function (uid, datum) {

        const anwesenheitRef =
            window.firebaseRef(
                window.firebaseDatabase,
                "spieler/" + uid +
                "/extern/taten/anwesenheit"
            );

        const snapshot =
            await window.firebaseGet(anwesenheitRef);

        const anwesenheit = snapshot.val() || {};

const tage =
    window.reservatAnwesenheitTagesstatusErmitteln(
        anwesenheit,
        datum
    );

return tage.filter(tag => tag === true).length;

    }; /* Ende reservatAnwesenheitAuswerten */
	/* -----------------------------------
Anwesenheitsstatus der letzten 7 Tage
----------------------------------- */

window.reservatAnwesenheitTagesstatusErmitteln =
function (anwesenheit, datum) {

    const tage = [];

    const kalendertag =
        new Date(datum + "T00:00:00Z");

    kalendertag.setUTCDate(
        kalendertag.getUTCDate() - 6
    );

    for (let i = 0; i < 7; i++) {

        const tag =
            kalendertag.toISOString().slice(0, 10);

        tage.push(anwesenheit[tag] === true);

        kalendertag.setUTCDate(
            kalendertag.getUTCDate() + 1
        );

    }

    return tage;

}; /* Ende Anwesenheitstagesstatus ermitteln */
/* -----------------------------------
Anwesenheitssterne im HUD aktualisieren
----------------------------------- */

window.reservatAnwesenheitssterneDarstellen =
function (tage) {

    const sterne =
        document.querySelectorAll(
            "#hudAnwesenheit .hudAnwesenheitsStern"
        );

    if (sterne.length !== 7 || tage.length !== 7) {
        return;
    }

    const magisch =
        tage.every(tag => tag === true);

/* Klassensymbol anhand des Schnappschusses bestimmen */

const klasse =
    window.spielerkartenEigenerSpieler?.stats?.class;

const klassennamen = {
    warrior: "Krieger",
    healer: "Heiler",
    wizard: "Magier",
    rogue: "Schurke"
};

const klassenname = klassennamen[klasse];
const variante = magisch ? "Magisch" : "Normal";

const grafik = klassenname
    ? "Daten/Grafiken/HUD_Klassensymbole/HUD_" +
      klassenname + "_" + variante + ".webp"
    : "Daten/Grafiken/HUD_Stern_" +
      variante + ".webp";

/* Ende Klassensymbol bestimmen */

    sterne.forEach(function (stern, index) {

        stern.classList.toggle("aktiv", tage[index]);
        stern.classList.toggle("magisch", magisch);

        if (stern.getAttribute("src") !== grafik) {
            stern.setAttribute("src", grafik);
        }

        stern.alt = tage[index]
            ? "Anwesend"
            : "Nicht anwesend";

    });

}; /* Ende Anwesenheitssterne darstellen */
/* -----------------------------------
Lokaler Anwesenheitsdatenbestand
----------------------------------- */

let hudAnwesenheitsDaten = null;
let hudAnwesenheitsUid = null;

window.reservatAnwesenheitssterneAktualisieren =
function () {

    const uid =
        window.firebaseAuth?.currentUser?.uid;

    if (
        !uid ||
        uid !== hudAnwesenheitsUid ||
        !hudAnwesenheitsDaten
    ) {
        return;
    }

    const datum =
        window.reservatKalenderdatumErmitteln(
            new Date()
        );

    const tage =
        window.reservatAnwesenheitTagesstatusErmitteln(
            hudAnwesenheitsDaten,
            datum
        );

    window.reservatAnwesenheitssterneDarstellen(tage);

}; /* Ende Anwesenheitssterne aktualisieren */
/* -----------------------------------
Anwesenheitslistener starten
----------------------------------- */

window.reservatAnwesenheitslistenerStarten =
async function () {

    const user = window.firebaseAuth?.currentUser;

    if (!user) return;

    try {

        await Promise.all([
            window.reservatListenerGeladen,
            window.reservatTageszeitGeladen,
            window.firebaseBereit
        ]);

        if (
            window.firebaseAuth?.currentUser?.uid !== user.uid
        ) {
            return;
        }

        const anwesenheitRef =
            window.firebaseRef(
                window.firebaseDatabase,
                "spieler/" + user.uid +
                "/extern/taten/anwesenheit"
            );

        window.reservatListener.starten(
            "hudAnwesenheit",
            anwesenheitRef,
            function (snapshot) {

                if (
                    window.firebaseAuth?.currentUser?.uid !== user.uid
                ) {
                    return;
                }

                hudAnwesenheitsUid = user.uid;
                hudAnwesenheitsDaten = snapshot.val() || {};

                window.reservatAnwesenheitssterneAktualisieren();

            },
            "sitzung"
        );

        window.reservatAnwesenheitssterneAktualisieren();

    } catch (fehler) {

        console.error(
            "Anwesenheitslistener konnte nicht gestartet werden:",
            fehler
        );

    }

}; /* Ende Anwesenheitslistener starten */
	    /* -----------------------------------
    Anwesenheitsbonus berechnen
    ----------------------------------- */

    window.reservatAnwesenheitBonusErmitteln =
    function (anzahl) {

        const bonusStufen = {

            0: 0,
            1: 1,
            2: 2,
            3: 3,
            4: 5,
            5: 7,
            6: 10,
            7: 15

        };

        return bonusStufen[anzahl] ?? 0;

    }; /* Ende Anwesenheitsbonus berechnen */
	    /* -----------------------------------
    Globale Spielerinteraktion erkennen
    ----------------------------------- */

    async function spielerInteraktionErkennen(ereignis) {

        /* Anwesenheitserfassung vorübergehend deaktivierbar */

        if (!anwesenheitsErfassungAktiv) {

            return;

        }

        /* Ende Prüfung Anwesenheitserfassung */
		
        /* Interaktionen während der eigenen Meldung ignorieren */

        if (anwesenheitsMeldungAktiv) {

            return;

        }

        /* Ende Prüfung eigener Anwesenheitsmeldung */
        /* Nur tatsächliche Benutzereingaben */

        if (
            !ereignis.isTrusted ||
            document.visibilityState !== "visible" ||
            ereignis.repeat
        ) {
            return;
        }

        /* Nur im eigentlichen Spielbereich */

        if (!document.getElementById("spielfeldKopf")) {
            return;
        }

        const user = window.firebaseAuth?.currentUser;

        if (!user) {
            return;
        }

        /* Zeitpunkt der tatsächlichen Interaktion merken */

        const zeitpunkt = new Date();

        try {

            await window.reservatTageszeitGeladen;

            const datum =
                window.reservatKalenderdatumErmitteln(
                    zeitpunkt
                );

            const neu =
                await window.reservatAnwesenheitSpeichern(
                    user.uid,
                    datum
                );

            if (!neu) {
                return;
            }

            const anzahl =
                await window.reservatAnwesenheitAuswerten(
                    user.uid,
                    datum
                );

            /* Anerkennungsmeldung vormerken */

            if (
                window.firebaseAuth?.currentUser?.uid ===
                user.uid
            ) {

                vorgemerkteMeldungen.push({
                    uid: user.uid,
                    datum: datum,
                    anzahl: anzahl
                });
                /* Benötigte Grafiken im Hintergrund laden */

                anwesenheitsGrafikenLaden()
                    .catch(function (fehler) {

                        console.warn(
                            "Anwesenheitsgrafiken konnten nicht geladen werden:",
                            fehler
                        );

                    });

                /* Ende Grafiken im Hintergrund laden */
				                /* Anzeige der vorgemerkten Meldung versuchen */

                window.reservatAnwesenheitMeldungenPruefen();

                /* Ende automatischer Anzeigeversuch */
				                /* Wartetimer bei Bedarf starten */

                anwesenheitsWarteTimerStarten();

                /* Ende Wartetimer starten */
            }

            /* Ende Anerkennungsmeldung vormerken */

        } catch (fehler) {

            console.error(
                "Fehler bei der Anwesenheitserkennung:",
                fehler
            );

        }

    } /* Ende spielerInteraktionErkennen */


    /* Maus, Touchscreen und Tastatur beobachten */

    document.addEventListener(
        "pointerdown",
        spielerInteraktionErkennen,
        true
    );

    document.addEventListener(
        "keydown",
        spielerInteraktionErkennen,
        true
    );

    /* Ende globale Interaktionserkennung */
    /* -----------------------------------
    Zentrale Verwaltung der Meldungssperren
    ----------------------------------- */

    const meldungsSperren = new Set();

    /* Vorgemerkte Anerkennungsmeldungen */

    const vorgemerkteMeldungen = [];


    /* Meldungsanzeige sperren */

    window.reservatAnwesenheitMeldungSperren =
    function (grund) {

        if (grund) {
            meldungsSperren.add(grund);
        }

    }; /* Ende Meldung sperren */


    /* Einzelnen Sperrgrund aufheben */

    window.reservatAnwesenheitMeldungFreigeben =
    function (grund) {

        meldungsSperren.delete(grund);
        /* Nach Aufhebung einer Meldungssperre erneut prüfen */

        if (meldungsSperren.size === 0) {

            window.reservatAnwesenheitMeldungenPruefen();

        }

        /* Ende Meldungsprüfung nach Sperrfreigabe */
    }; /* Ende Meldung freigeben */


    /* Prüfen, ob eine Meldung gesperrt ist */

    window.reservatAnwesenheitMeldungIstGesperrt =
    function () {

        return meldungsSperren.size > 0;

    }; /* Ende Sperrprüfung */

    /* Ende zentrale Meldungsverwaltung */	
	    /* -----------------------------------
    Voraussetzungen zur Meldungsanzeige
    ----------------------------------- */

    function anwesenheitsAnzeigeIstMoeglich() {

        return (

            document.visibilityState === "visible" &&

            !!window.firebaseAuth?.currentUser &&

            !!document.getElementById("spielfeld") &&

            !anwesenheitsMeldungAktiv &&

            !window.reservatAnwesenheitMeldungIstGesperrt() &&

            !document.getElementById("reservatAnwesenheitsOverlay") &&

			!document.getElementById("zeitungskisteDialog") &&

			!document.getElementById("reservatInfotafelFenster") &&

			!document.getElementById("memoryRuhmestafelFenster") &&

			!document.getElementById("reservatNpcDialogTest") &&

			!document.getElementById("reservatExternerLinkDialog") &&
			
			!document.getElementById("musikbox-overlay") &&

			!document.getElementById("spielerkartenBetrachter") &&

			window.reservatBedienungGesperrt !== true &&

			window.sonderfeldAktionLaeuft !== true

        );

    } /* Ende Voraussetzungen zur Meldungsanzeige */
	    /* -----------------------------------
    Texte der Anwesenheitsmeldungen
    ----------------------------------- */

    const anwesenheitsTexte = {

        1: "Jeder Besuch zählt!",

        2: "Schön, dass du wiederkommst!",

        3: "Du bist auf einem guten Weg!",

        4: "Deine Besuche werden zur Gewohnheit!",

        5: "Das Reservat wird dein Zuhause!",

        6: "Deine Treue ist beeindruckend!",

        7: "Fantastisch! Du bist uns treu geblieben!"

    };

    /* Ende Anwesenheitstexte */
    /* -----------------------------------
    Grafiken der Anwesenheitsmeldung
    ----------------------------------- */

    const anwesenheitsGrafikPfad =
        "Daten/Grafiken/Reservat_Anwesenheit.webp";

    const anwesenheitsButtonPfad =
        "Daten/Grafiken/Button_Super_danke.webp";


    /* Ladezustand der Grafiken merken */

    let anwesenheitsGrafikenGeladen = null;


    /* Einzelne Grafik laden */

    function anwesenheitsBildLaden(pfad) {

        return new Promise(function (resolve, reject) {

            const bild = new Image();

            bild.onload = function () {
                resolve(bild);
            };

            bild.onerror = reject;

            bild.src = pfad;

        });

    } /* Ende einzelne Grafik laden */


    /* Beide Grafiken bei Bedarf laden */

    function anwesenheitsGrafikenLaden() {

        if (!anwesenheitsGrafikenGeladen) {

            anwesenheitsGrafikenGeladen =
                Promise.all([
                    anwesenheitsBildLaden(
                        anwesenheitsGrafikPfad
                    ),
                    anwesenheitsBildLaden(
                        anwesenheitsButtonPfad
                    )
                ]).catch(function (fehler) {

                    anwesenheitsGrafikenGeladen = null;

                    throw fehler;

                });

        }

        return anwesenheitsGrafikenGeladen;

    } /* Ende Grafiken bei Bedarf laden */

    /* Ende Anwesenheitsgrafiken */	
	    /* -----------------------------------
    Anzeigestatus der Anwesenheitsmeldung
    ----------------------------------- */

    const anwesenheitsAnzeigeDauer = 15000;

    let anwesenheitsMeldungAktiv = false;

    let anwesenheitsAnzeigeWirdVorbereitet = false;

    let anwesenheitsOverlay = null;

    let anwesenheitsCountdownTimer = null;

    let anwesenheitsSchliessenTimer = null;


    /* Anzeigestatus für die Spielsteuerung */

    window.reservatAnwesenheitMeldungIstAktiv =
    function () {

        return anwesenheitsMeldungAktiv;

    }; /* Ende Abfrage Anzeigestatus */

    /* Ende Anzeigestatus Anwesenheitsmeldung */
	    /* -----------------------------------
    Anwesenheitsmeldung schließen
    ----------------------------------- */

    function anwesenheitsMeldungSchliessen() {

        /* Countdown beenden */

        clearInterval(anwesenheitsCountdownTimer);

        anwesenheitsCountdownTimer = null;


        /* Automatisches Schließen beenden */

        clearTimeout(anwesenheitsSchliessenTimer);

        anwesenheitsSchliessenTimer = null;


        /* Grafische Überlagerung entfernen */

        if (anwesenheitsOverlay) {

            anwesenheitsOverlay.remove();

            anwesenheitsOverlay = null;

        }


        /* Spielsteuerung wieder freigeben */

        anwesenheitsMeldungAktiv = false;
        /* Weitere vorgemerkte Meldungen prüfen */

        window.reservatAnwesenheitMeldungenPruefen();

        /* Ende Prüfung weiterer Meldungen */
    } /* Ende Anwesenheitsmeldung schließen */
    /* -----------------------------------
    Dialogebene der Anwesenheitsmeldung
    ----------------------------------- */

    function anwesenheitsOverlayErstellen() {

        /* Spielfeld suchen */

        const spielfeld =
            document.getElementById("spielfeld");

        if (!spielfeld) {

            return null;

        }


        /* Doppeltes Öffnen verhindern */

        if (
            document.getElementById(
                "reservatAnwesenheitsOverlay"
            )
        ) {

            return null;

        }


        /* Dialogebene erstellen */

        const dialog =
            document.createElement("div");

        dialog.id = "reservatAnwesenheitsOverlay";

        dialog.setAttribute("role", "dialog");

        dialog.setAttribute(
            "aria-label",
            "Anwesenheitsmeldung"
        );


        /* Fertige Dialogebene zurückgeben */

        return dialog;

    } /* Ende Dialogebene erstellen */	
	    /* -----------------------------------
    Texte der Anwesenheitsmeldung erzeugen
    ----------------------------------- */

    function anwesenheitsTexteErstellen(dialog, anzahl) {

        /* Bereits vorhandenen Spielernamen ermitteln */

        const uid =
            window.firebaseAuth?.currentUser?.uid;

        const spielerName =
            window.avatarNachUid?.[uid]?.dataset?.spielerName ||
            "Gewohnheitstier";


        /* Persönliche Namenszeile */

        const name =
            document.createElement("div");

        name.id =
            "reservatAnwesenheitName";

        name.textContent = spielerName;

        dialog.appendChild(name);


        /* Begrüßung */

        const begruessung =
            document.createElement("div");

        begruessung.id =
            "reservatAnwesenheitBegruessung";

        begruessung.textContent =
            "Schön, dass du da bist!";

        dialog.appendChild(begruessung);


        /* Dynamischer Anerkennungstext */

        const anerkennung =
            document.createElement("div");

        anerkennung.id =
            "reservatAnwesenheitAnerkennung";

        anerkennung.textContent =
            anwesenheitsTexte[anzahl] || "";

        dialog.appendChild(anerkennung);


        /* Einleitung der Anwesenheitsinformation */

        const einleitung =
            document.createElement("div");

        einleitung.id =
            "reservatAnwesenheitEinleitung";

        einleitung.textContent =
            "Du warst an";

        dialog.appendChild(einleitung);


        /* Anzahl der Anwesenheitstage */

        const tage =
            document.createElement("div");

        tage.id =
            "reservatAnwesenheitTage";

        tage.textContent =
            anzahl + " der letzten 7 Tage";

        dialog.appendChild(tage);


        /* Abschluss der Anwesenheitsinformation */

        const abschluss =
            document.createElement("div");

        abschluss.id =
            "reservatAnwesenheitAbschluss";

        abschluss.textContent =
            "im Reservat!";

        dialog.appendChild(abschluss);
		        /* Gemeinsame Zeile für den Anwesenheitsbonus */

        const bonusZeile =
            document.createElement("div");

        bonusZeile.id =
            "reservatAnwesenheitBonusZeile";

        dialog.appendChild(bonusZeile);
        /* Überschrift des Anwesenheitsbonus */

        const bonusTitel =
            document.createElement("div");

        bonusTitel.id =
            "reservatAnwesenheitBonusTitel";

        bonusTitel.textContent =
            "Dein Anwesenheitsbonus";

        bonusZeile.appendChild(bonusTitel);


        /* Höhe des Anwesenheitsbonus */

        const bonus =
            document.createElement("div");

        bonus.id =
            "reservatAnwesenheitBonus";

        bonus.textContent =
            "+" +
            window.reservatAnwesenheitBonusErmitteln(anzahl) +
            " %";

        bonusZeile.appendChild(bonus);
    } /* Ende Texte der Anwesenheitsmeldung erzeugen */
    /* -----------------------------------
    Grafikbutton der Anwesenheitsmeldung
    ----------------------------------- */

    function anwesenheitsButtonErstellen(dialog) {

        /* Schaltfläche erstellen */

        const button =
            document.createElement("button");

        button.id =
            "reservatAnwesenheitButton";

        button.type = "button";

        button.setAttribute(
            "aria-label",
            "Super, danke!"
        );


        /* Vorbereitete Buttongrafik verwenden */

        const grafik =
            document.createElement("img");

        grafik.src =
            anwesenheitsButtonPfad;

        grafik.alt = "Super, danke!";

        button.appendChild(grafik);


        /* Meldung bei Betätigung schließen */

        button.addEventListener(
            "click",
            function () {

                anwesenheitsMeldungSchliessen();

            }
        );


        /* Button dem Dialog hinzufügen */

        dialog.appendChild(button);

    } /* Ende Grafikbutton erstellen */
    /* -----------------------------------
    Countdown der Anwesenheitsmeldung
    ----------------------------------- */

    function anwesenheitsCountdownErstellen(dialog) {

        const countdown =
            document.createElement("div");

        countdown.id =
            "reservatAnwesenheitCountdown";

        countdown.textContent =
            "Schließt automatisch in " +
            Math.ceil(anwesenheitsAnzeigeDauer / 1000) +
            " Sekunden";

        dialog.appendChild(countdown);

        return countdown;

    } /* Ende Countdown erstellen */
	    /* -----------------------------------
    Countdown der Anwesenheitsmeldung starten
    ----------------------------------- */

    function anwesenheitsCountdownStarten(countdown) {

        /* Festen Endzeitpunkt bestimmen */

        const endzeitpunkt =
            performance.now() +
            anwesenheitsAnzeigeDauer;


        /* Verbleibende Sekunden aktualisieren */

        anwesenheitsCountdownTimer =
            setInterval(function () {

                const restSekunden =
                    Math.max(
                        0,
                        Math.ceil(
                            (endzeitpunkt - performance.now()) /
                            1000
                        )
                    );

                countdown.textContent =
                    "Schließt automatisch in " +
                    restSekunden +
                    (restSekunden === 1
                        ? " Sekunde"
                        : " Sekunden");

            }, 250);


        /* Meldung automatisch schließen */

        anwesenheitsSchliessenTimer =
            setTimeout(function () {

                anwesenheitsMeldungSchliessen();

            }, anwesenheitsAnzeigeDauer);

    } /* Ende Countdown starten */
    /* -----------------------------------
    Vollständigen Anwesenheitsdialog vorbereiten
    ----------------------------------- */

    function anwesenheitsDialogVorbereiten(anzahl) {

        /* Dialogebene erzeugen */

        const dialog =
            anwesenheitsOverlayErstellen();

        if (!dialog) {

            return null;

        }


        /* Persönliche Texte ergänzen */

        anwesenheitsTexteErstellen(
            dialog,
            anzahl
        );


        /* Grafikbutton ergänzen */

        anwesenheitsButtonErstellen(dialog);


        /* Countdown ergänzen */

        const countdown =
            anwesenheitsCountdownErstellen(dialog);


        /* Vollständig vorbereiteten Dialog zurückgeben */

        return {

            dialog: dialog,

            countdown: countdown

        };

    } /* Ende Anwesenheitsdialog vorbereiten */
	    /* -----------------------------------
    Schriftgröße des Spielernamens anpassen
    ----------------------------------- */

    function anwesenheitsNameAnpassen(dialog) {

        const name =
            dialog.querySelector(
                "#reservatAnwesenheitName"
            );

        if (!name || name.clientWidth === 0) {

            return;

        }


        /* Verfügbare und benötigte Breite ermitteln */

        const verfuegbareBreite =
            name.clientWidth;

        /* Tatsächliche Breite des Schriftzuges messen */

        const textbereich =
            document.createRange();

        textbereich.selectNodeContents(name);

        const benoetigteBreite =
            textbereich.getBoundingClientRect().width;


        /* Schrift nur bei Platzmangel verkleinern */

        if (benoetigteBreite > verfuegbareBreite) {

            const faktor =
                verfuegbareBreite /
                benoetigteBreite;


            /* Proportionale Skalierung beibehalten */

            name.style.fontSize =
                (4.8 * faktor * 0.98) + "cqw";

        }

    } /* Ende Schriftgröße des Spielernamens anpassen */
	    /* -----------------------------------
    Vorbereiteten Anwesenheitsdialog anzeigen
    ----------------------------------- */

    function anwesenheitsDialogEinblenden(vorbereitung) {

        /* Aktuelles Spielfeld ermitteln */

        const spielfeld =
            document.getElementById("spielfeld");

        if (
            !spielfeld ||
            !vorbereitung ||
            anwesenheitsMeldungAktiv ||
            window.reservatAnwesenheitMeldungIstGesperrt() ||
            document.getElementById("reservatAnwesenheitsOverlay")
        ) {

            return false;

        }


        /* Aktiven Dialog merken */

        anwesenheitsOverlay =
            vorbereitung.dialog;

        anwesenheitsMeldungAktiv = true;


        /* Dialog auf dem Spielfeld einblenden */

        spielfeld.appendChild(
            anwesenheitsOverlay
        );

        /* Schriftgröße des Spielernamens anpassen */

        anwesenheitsNameAnpassen(
            anwesenheitsOverlay
        );

        /* Ende automatische Namensanpassung */
        /* Countdown starten */

        anwesenheitsCountdownStarten(
            vorbereitung.countdown
        );

        return true;

    } /* Ende Anwesenheitsdialog einblenden */
	/* -----------------------------------
Anwesenheitsdialog manuell aufrufen
----------------------------------- */

window.reservatAnwesenheitsdialogManuellOeffnen =
async function () {

    if (
        anwesenheitsAnzeigeWirdVorbereitet ||
        !anwesenheitsAnzeigeIstMoeglich()
    ) {
        return;
    }

    const uid = window.firebaseAuth.currentUser.uid;

    if (
        hudAnwesenheitsUid !== uid ||
        !hudAnwesenheitsDaten
    ) {
        return;
    }

    anwesenheitsAnzeigeWirdVorbereitet = true;

    try {

        await window.reservatAnwesenheitCssGeladen;
        await anwesenheitsGrafikenLaden();

        if (
            !anwesenheitsAnzeigeIstMoeglich() ||
            window.firebaseAuth?.currentUser?.uid !== uid
        ) {
            return;
        }

        const datum =
            window.reservatKalenderdatumErmitteln(
                new Date()
            );

        const tage =
            window.reservatAnwesenheitTagesstatusErmitteln(
                hudAnwesenheitsDaten,
                datum
            );

        const anzahl =
            tage.filter(tag => tag === true).length;

        if (anzahl === 0) return;

        const vorbereitung =
            anwesenheitsDialogVorbereiten(anzahl);

        anwesenheitsDialogEinblenden(vorbereitung);

    } catch (fehler) {

        console.error(
            "Anwesenheitsdialog konnte nicht geöffnet werden:",
            fehler
        );

    } finally {

        anwesenheitsAnzeigeWirdVorbereitet = false;

    }

}; /* Ende manueller Anwesenheitsdialog */
/* -----------------------------------
Anwesenheitssterne anklicken
----------------------------------- */

$(document).on(
    "click.reservatAnwesenheit",
    "#hudAnwesenheit .hudAnwesenheitsStern",
    function () {

        window.reservatAnwesenheitsdialogManuellOeffnen();

    }
);

/* Ende Anwesenheitssterne anklicken */
	    /* -----------------------------------
    Vorgemerkte Anwesenheitsmeldungen verarbeiten
    ----------------------------------- */

    window.reservatAnwesenheitMeldungenPruefen =
    async function () {

        if (
            anwesenheitsAnzeigeWirdVorbereitet ||
            !anwesenheitsAnzeigeIstMoeglich()
        ) {

            return;

        }

        const uid = window.firebaseAuth.currentUser.uid;


        /* Meldungen anderer Benutzer verwerfen */

        while (
            vorgemerkteMeldungen.length > 0 &&
            vorgemerkteMeldungen[0].uid !== uid
        ) {

            vorgemerkteMeldungen.shift();

        }


        /* Keine vorgemerkte Meldung vorhanden */

        if (vorgemerkteMeldungen.length === 0) {

            return;

        }

        const meldung = vorgemerkteMeldungen[0];

        anwesenheitsAnzeigeWirdVorbereitet = true;

        try {

            /* Stylesheet und Grafiken abwarten */

            await window.reservatAnwesenheitCssGeladen;

            await anwesenheitsGrafikenLaden();


            /* Voraussetzungen erneut prüfen */

            if (
                !anwesenheitsAnzeigeIstMoeglich() ||
                window.firebaseAuth?.currentUser?.uid !== uid
            ) {

                return;

            }


            /* Anwesenheitsdialog vorbereiten */

            const vorbereitung =
                anwesenheitsDialogVorbereiten(
                    meldung.anzahl
                );


            /* Meldung erst nach erfolgreicher Anzeige entfernen */

            if (
                anwesenheitsDialogEinblenden(vorbereitung)
            ) {

                vorgemerkteMeldungen.shift();

            }

        } catch (fehler) {

            console.error(
                "Fehler bei der Anwesenheitsmeldung:",
                fehler
            );

        } finally {

            anwesenheitsAnzeigeWirdVorbereitet = false;

        }

    }; /* Ende vorgemerkte Anwesenheitsmeldungen verarbeiten */
	    /* -----------------------------------
    Meldungen bei Browser-Rückkehr prüfen
    ----------------------------------- */

    document.addEventListener(
        "visibilitychange",
        function () {

            if (document.visibilityState === "visible") {

                window.reservatAnwesenheitMeldungenPruefen();

            }

        }
    );

    /* Ende Meldungsprüfung bei Browser-Rückkehr */
	    /* -----------------------------------
    Wartende Anwesenheitsmeldungen überwachen
    ----------------------------------- */

    let anwesenheitsWarteTimer = null;

    function anwesenheitsWarteTimerStarten() {

        if (
            anwesenheitsWarteTimer !== null ||
            vorgemerkteMeldungen.length === 0
        ) {

            return;

        }

        anwesenheitsWarteTimer = setInterval(function () {

            /* Wartende Meldungen bei Abmeldung verwerfen */

            if (!window.firebaseAuth?.currentUser) {

                vorgemerkteMeldungen.length = 0;

            }

            /* Ende Prüfung auf Abmeldung */

            if (vorgemerkteMeldungen.length === 0) {

                clearInterval(anwesenheitsWarteTimer);

                anwesenheitsWarteTimer = null;

                return;

            }

            window.reservatAnwesenheitMeldungenPruefen();

        }, 500);

    } /* Ende wartende Anwesenheitsmeldungen überwachen */


})(); /* Ende Anwesenheitsmodul */