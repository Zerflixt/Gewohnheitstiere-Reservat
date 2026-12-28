/* =========================================================
RESERVAT - ZENTRALE TAGESZEITSTEUERUNG
========================================================= */
/* =========================================================
RESERVAT - ZENTRALES KALENDERDATUM
========================================================= */

window.reservatKalenderdatumErmitteln =
function (zeitpunkt = new Date()) {

    /* Deutsche Kalenderbestandteile ermitteln */

    const teile = new Intl.DateTimeFormat(
        "en-GB",
        {
            timeZone: "Europe/Berlin",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }
    ).formatToParts(zeitpunkt);

    const wert = function (typ) {
        return teile.find(
            teil => teil.type === typ
        ).value;
    };

    /* Datum im Format YYYY-MM-DD zurückgeben */

    return wert("year") + "-" +
           wert("month") + "-" +
           wert("day");

}; /* Ende reservatKalenderdatumErmitteln */

/* Ende zentrales Kalenderdatum */
/* -----------------------------------
Kalenderwechsel ueberwachen
----------------------------------- */

window.reservatLetztesKalenderdatum =
    window.reservatKalenderdatumErmitteln();

window.reservatKalenderwechselPruefen =
function () {

    const neuesDatum =
        window.reservatKalenderdatumErmitteln();

    if (
        neuesDatum ===
        window.reservatLetztesKalenderdatum
    ) {
        return;
    }

    window.reservatLetztesKalenderdatum =
        neuesDatum;

    window.reservatAnwesenheitssterneAktualisieren?.();

}; /* Ende Kalenderwechsel ueberwachen */
window.reservatTageszeitBestimmen =
function () {

    /* -----------------------------------
    Deutsche Stunde ermitteln
    ----------------------------------- */

    const zeitTeile =
        new Intl.DateTimeFormat("de-DE", {
            timeZone: "Europe/Berlin",
            hour: "2-digit",
            hourCycle: "h23"
        }).formatToParts(new Date());

    const stunde = Number(
        zeitTeile.find(
            teil => teil.type === "hour"
        ).value
    );

    /* -----------------------------------
    Tag oder Nacht zurückgeben
    ----------------------------------- */

    if (stunde >= 7 && stunde < 19) {
        return "tag";
    }

    return "nacht";

}; /* Ende reservatTageszeitBestimmen */
/* =========================================================
RESERVAT - TAGESZEITWECHSEL ÜBERWACHEN
========================================================= */

window.reservatLetzteTageszeit =
    window.reservatTageszeitBestimmen();


window.reservatTageszeitPruefen =
function () {
    /* Kalenderwechsel pruefen */

    window.reservatKalenderwechselPruefen();

    /* Ende Kalenderwechsel pruefen */
    /* -----------------------------------
    Aktuelle Tageszeit ermitteln
    ----------------------------------- */

    const neueTageszeit =
        window.reservatTageszeitBestimmen();


    /* -----------------------------------
    Nur bei tatsächlichem Wechsel reagieren
    ----------------------------------- */

    if (
        neueTageszeit ===
        window.reservatLetzteTageszeit
    ) {
        return;
    }


    window.reservatLetzteTageszeit =
        neueTageszeit;


    /* -----------------------------------
    Kartengrafiken aktualisieren
    ----------------------------------- */

    if (
        typeof window.kartenGrafikAktualisieren ===
        "function"
    ) {
        window.kartenGrafikAktualisieren();
    }
	
    /* -----------------------------------
    Objektgrafiken und Hervorhebungen
    beim Tageszeitwechsel aktualisieren
    ----------------------------------- */

    if (
        typeof window.npcGrafikenAktualisieren ===
        "function"
    ) {
        window.npcGrafikenAktualisieren();
    }

    if (
        typeof window.kontextAktionAktualisieren ===
        "function"
    ) {
        window.kontextAktionAktualisieren();
    }

    /* Ende Objektgrafiken aktualisieren */

    /* -----------------------------------
    Umgebungsgeräusche aktualisieren
    ----------------------------------- */

    const position =
        window.aktuelleSpielerPosition;

    if (
        position &&
        typeof window.reservatUmgebungSoundsAktualisieren ===
            "function"
    ) {

        window.reservatUmgebungSoundsAktualisieren(
            position.karte,
            position.x,
            position.y
        );

    }

    /* Ende Umgebungsgeräusche aktualisieren */
}; /* Ende reservatTageszeitPruefen */


/* -----------------------------------
Überwachung einmal pro 5 Minuten
----------------------------------- */

window.reservatTageszeitIntervall =
    setInterval(
        window.reservatTageszeitPruefen,
        300000
    );

/* Ende Tageszeitwechsel überwachen */
/* -----------------------------------
Kalenderwechsel bei Browser-Rueckkehr
----------------------------------- */

document.addEventListener(
    "visibilitychange",
    function () {

        if (document.visibilityState === "visible") {

            window.reservatKalenderwechselPruefen();

        }

    }
);

/* Ende Kalenderwechsel bei Browser-Rueckkehr */
/* Ende zentrale Tageszeitsteuerung */