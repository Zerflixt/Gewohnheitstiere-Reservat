/* =========================================================
RESERVAT - ZENTRALE FIREBASE-LISTENER-VERWALTUNG
========================================================= */

(function () {

    if (window.reservatListener) return;

    const listener = new Map();

    window.reservatListener = {

        /* Listener starten */

        starten(name, ref, callback, lebensdauer) {

            if (listener.has(name)) return false;

            if (!["sitzung", "passage", "fenster"].includes(lebensdauer)) {
                throw new Error("Unbekannte Listener-Lebensdauer");
            }

            const eintrag = {
                name: name,
                pfad: ref.toString(),
                lebensdauer: lebensdauer,
                aufrufe: 0,
                beenden: null
            };

            listener.set(name, eintrag);

            try {

                eintrag.beenden = window.firebaseOnValue(
                    ref,
                    function (snapshot) {

                        if (listener.get(name) !== eintrag) return;

                        eintrag.aufrufe++;

                        return callback(snapshot);

                    }
                );

            } catch (fehler) {

                listener.delete(name);

                throw fehler;

            }

            return true;

        },

        /* Einzelnen Listener beenden */

        beenden(name) {

            const eintrag = listener.get(name);

            if (!eintrag) return false;

            listener.delete(name);

            if (typeof eintrag.beenden === "function") {

                eintrag.beenden();

            }

            return true;

        },

        /* Listener einer Lebensdauer beenden */

        gruppeBeenden(lebensdauer) {

            for (const [name, eintrag] of listener) {

                if (eintrag.lebensdauer === lebensdauer) {

                    this.beenden(name);

                }

            }

        },

        /* Alle verwalteten Listener beenden */

        alleBeenden() {

            for (const name of listener.keys()) {

                this.beenden(name);

            }

        },

        /* Diagnose in der Browserkonsole */

        diagnose() {

            console.table(
                Array.from(listener.values()).map(eintrag => ({
                    Name: eintrag.name,
                    Pfad: eintrag.pfad,
                    Lebensdauer: eintrag.lebensdauer,
                    Aufrufe: eintrag.aufrufe
                }))
            );

        }

    };

    /* Beim Passagenwechsel aufräumen */

    $(document).on(
        ":passageinit.reservatListener",
        function () {

            window.reservatListener.gruppeBeenden("fenster");
            window.reservatListener.gruppeBeenden("passage");

        }
    );

})();

/* Ende zentrale Firebase-Listener-Verwaltung */