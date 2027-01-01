/* =========================================================
RESERVAT - STERNBILDER
========================================================= */

(function () {

    /* Feste Sternbildzuordnung gemäß Kartenstudio */

    const sternbilder = {

        Montag:     { name: "Natur", grafik: "Natur_klein.webp" },
        Dienstag:   { name: "Feuer", grafik: "Flamme_klein.webp" },
        Mittwoch:   { name: "Kraft", grafik: "Kraft_klein.webp" },
        Donnerstag: { name: "Wolf",  grafik: "Wolf_klein.webp" },
        Freitag:    { name: "Liebe", grafik: "Liebe_klein.webp" },
        Samstag:    { name: "Biene", grafik: "Biene_klein.webp" },
        Sonntag:    { name: "Magie", grafik: "Magie_klein.webp" }

    };

    /* Sternbild anhand des Habitica-Geburtsdatums ermitteln */

    window.reservatSternbildErmitteln = function (erstelltAm) {

        if (!erstelltAm) return null;

        const datum = new Date(erstelltAm);

        if (!Number.isFinite(datum.getTime())) return null;

        const wochentag = new Intl.DateTimeFormat(
            "de-DE",
            {
                weekday: "long",
                timeZone: "Europe/Berlin"
            }
        ).format(datum);

        const sternbild = sternbilder[wochentag];

        if (!sternbild) return null;

        return {

            name: sternbild.name,

            wochentag: wochentag,

            grafik:
                "Daten/Grafiken/Sternbilder/" +
                sternbild.grafik

        };

    };

    /* Ende Sternbild ermitteln */

})();

/* Ende Reservat - Sternbilder */