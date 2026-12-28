/* =========================================================
SPIELERINVENTAR - INVENTARFENSTER
========================================================= */

(function () {
    let inventarAktualisierung = 0;
    window.spielerInventarFensterErstellen = function () {

        const spielfeld = document.getElementById("spielfeld");

        if (!spielfeld) return null;

        const vorhanden = document.getElementById("spielerInventarFenster");

        if (vorhanden) return vorhanden;

        const inventar = document.createElement("div");

        inventar.id = "spielerInventarFenster";
        inventar.hidden = true;
		        /* Inventarinteraktionen abschirmen */

        inventar.addEventListener("click", function (ereignis) {

            ereignis.stopPropagation();

        });

        /* Ende Inventarinteraktionen abschirmen */
        /* Bedienbereich erstellen */

        const bedienbereich = document.createElement("div");

        bedienbereich.id = "spielerInventarBedienbereich";

        inventar.appendChild(bedienbereich);

        /* Inventarraster erstellen */

        const raster = document.createElement("div");

        raster.id = "spielerInventarRaster";

        for (let i = 1; i <= 10; i++) {

            const feld = document.createElement("div");

            feld.id = "spielerInventarFeld" + i;
            feld.className = "spielerInventarFeld";
            feld.dataset.platz = i;

            raster.appendChild(feld);

        }

        inventar.appendChild(raster);

        /* Ende Inventarraster erstellen */
        spielfeld.appendChild(inventar);

        return inventar;

    };

    /* Ende Inventarfenster erstellen */
	    /* =====================================================
    INVENTARPOSITION AUTOMATISCH BESTIMMEN
    ===================================================== */

    window.spielerInventarPositionAktualisieren = function () {

        const inventar =
            document.getElementById("spielerInventarFenster");

        const position =
            window.aktuelleSpielerPosition;

        if (!inventar || !position) return;

        if (typeof position.x !== "number") return;

        if (position.x <= 3) {

            inventar.classList.add("inventarRechts");

        } else if (position.x >= 6) {

            inventar.classList.remove("inventarRechts");

        }

    };

    /* Ende automatische Inventarposition */
	    /* =====================================================
    INVENTAR - GEGENSTAENDE DARSTELLEN
    ===================================================== */

	window.spielerInventarInhaltAktualisieren = async function (inventarSnapshot = null) {
		const aktualisierung = ++inventarAktualisierung;
        const inventar =
            document.getElementById("spielerInventarFenster");

        if (!inventar) return;

        const user = window.firebaseAuth?.currentUser;

        if (!user) return;

        const gegenstaende =
            await window.inventarGegenstaendeAuslesen(inventarSnapshot);

        if (!gegenstaende) return;
		if (aktualisierung !== inventarAktualisierung) return;

        if (window.firebaseAuth?.currentUser?.uid !== user.uid) return;

        if (!inventar.isConnected) return;
		if (inventar.hidden) return;

        const felder =
            inventar.querySelectorAll(".spielerInventarFeld");

        felder.forEach(function (feld, index) {

            feld.replaceChildren();

            feld.onclick = null;

            delete feld.dataset.gegenstandId;

            const gegenstand = gegenstaende[index];

            if (!gegenstand) return;

            feld.dataset.gegenstandId = gegenstand.id;

            const definition = gegenstand.definition;
			    feld.onclick = function (ereignis) {

                ereignis.stopPropagation();

                if (
                    window.firebaseAuth?.currentUser?.uid !== user.uid
                ) return;

                window.spielerInventarGegenstandBenutzen(
                    definition
                );

            };

            if (!definition.grafik) {

                feld.textContent = definition.name;

                return;

            }

            const bild = document.createElement("img");

            bild.className = "spielerInventarGegenstand";

            bild.src = definition.grafik;

            bild.alt = definition.name;

            bild.title = definition.name;

            bild.draggable = false;

            feld.appendChild(bild);

        });

    };

    /* Ende Inventar - Gegenstaende darstellen */
	    /* =====================================================
    INVENTAR - GEGENSTAND BENUTZEN
    ===================================================== */

    window.spielerInventarGegenstandBenutzen =
    function (definition) {

        if (!definition || !definition.benutzbar) return;

        if (definition.aktion === "zeitungLesen") {

            const zeitungFenster = window.open(
                definition.url,
                "Gewohnheitstiere_WaS" + definition.ausgabe
            );

            if (zeitungFenster) {

                zeitungFenster.focus();

            }

        }

    };

    /* Ende Inventar - Gegenstand benutzen */
	/* =====================================================
INVENTAR - FIREBASE-LISTENER
===================================================== */

let inventarListenerLauf = 0;

window.spielerInventarListenerStarten = async function () {

    const lauf = ++inventarListenerLauf;

    const inventar =
        document.getElementById("spielerInventarFenster");

    const user = window.firebaseAuth?.currentUser;

    if (!inventar || !user || inventar.hidden) return;

    try {

        /* Ladebereitschaft abwarten */

        await Promise.all([
            window.reservatListenerGeladen,
            window.inventarverwaltungGeladen,
            window.firebaseBereit
        ]);

        /* Voraussetzungen erneut pruefen */

        if (lauf !== inventarListenerLauf) return;
        if (!inventar.isConnected || inventar.hidden) return;
        if (SugarCube.State.passage !== "Spielfeld") return;
        if (window.firebaseAuth?.currentUser?.uid !== user.uid) return;

        const inventarRef = window.firebaseRef(
            window.firebaseDatabase,
            "spieler/" + user.uid + "/intern/inventar"
        );

        window.reservatListener.starten(
            "spielerInventar",
            inventarRef,
            function (snapshot) {

                if (lauf !== inventarListenerLauf) return;
                if (!inventar.isConnected || inventar.hidden) return;
                if (window.firebaseAuth?.currentUser?.uid !== user.uid) return;

                return window.spielerInventarInhaltAktualisieren(
                    snapshot
                );

            },
            "fenster"
        );

    } catch (fehler) {

        console.error(
            "Inventar-Listener konnte nicht gestartet werden:",
            fehler
        );

    }

};

window.spielerInventarListenerBeenden = function () {

    inventarListenerLauf++;
    inventarAktualisierung++;

    window.reservatListener?.beenden("spielerInventar");

};

/* Ende Inventar - Firebase-Listener */
    /* =====================================================
    INVENTAR OEFFNEN UND SCHLIESSEN
    ===================================================== */

    document.addEventListener("click", function (ereignis) {

        if (!ereignis.target.closest("#hudRucksack")) return;

        const inventar = window.spielerInventarFensterErstellen();

        if (!inventar) return;

        inventar.hidden = !inventar.hidden;
		inventarAktualisierung++;
        inventar.classList.remove("inventarPassiv");
        if (!inventar.hidden) {

            window.spielerInventarPositionAktualisieren();

            window.spielerInventarListenerStarten();

        } else {

            window.spielerInventarListenerBeenden();

        }
    });

    /* Ende Inventar oeffnen und schliessen */
})();

/* Ende Spielerinventar */