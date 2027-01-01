/* =========================================================
CHARAKTERFENSTER
========================================================= */

(function () {
    /* Charakterfenster - Öffnungszustand */

    window.charakterfensterIstOffen = function () {

        return document.getElementById(
            "charakterfenster"
        )?.open === true;

    };

    /* Ende Charakterfenster - Öffnungszustand */
    /* Charakterfenster erstellen */

    window.charakterfensterErstellen = function () {

        const vorhanden =
            document.getElementById("charakterfenster");

        if (vorhanden) return vorhanden;

        const fenster = document.createElement("dialog");

        fenster.id = "charakterfenster";

        fenster.innerHTML = `

            <div id="charakterfensterZoomEbene">

            <!-- Modul A -->

            <div id="charakterfensterModulA">

                <!-- Dauerhaft sichtbarer Charakterkopf -->

                <div id="charakterfensterKopf">

                    <div id="charakterfensterAvatar"></div>

                    <div id="charakterfensterProfil">

                        <div id="charakterfensterNamenszeile">

                            <span id="charakterfensterName">
                                Spielername
                            </span>



                        </div>

                        <div id="charakterfensterKlasse">
                            Klasse
                        </div>
						<div id="charakterfensterLevel">
							Level -
						</div>
                        <div id="charakterfensterGeburtsdatum">
                            Geburtsdatum
                        </div>

                    </div>

                    <!-- Persönliches Sternbild -->

                    <div id="charakterfensterSternbild">

                        <img
                            id="charakterfensterSternbildGrafik"
                            alt=""
                        >

                        <span id="charakterfensterSternbildName">
                            -
                        </span>

                    </div>

                </div>

                <!-- Navigation -->

                <div id="charakterfensterNavigation">

                    <button
                        type="button"
                        class="charakterfensterReiter aktiv"
                        data-reiter="attribute"
                    >Attribute</button>

                    <button
                        type="button"
                        class="charakterfensterReiter"
                        data-reiter="lore"
                    >Lore</button>

                    <button
                        type="button"
                        class="charakterfensterReiter"
                        data-reiter="taten"
                    >Taten</button>

                </div>

                <!-- Wechselnder Inhalt Modul A -->

                <div id="charakterfensterInhaltA">

                    <div id="charakterfensterAttribute">

                        <!-- Entschlossenheit -->

                        <button
                            type="button"
                            class="charakterfensterAttribut"
                            data-attribut="entschlossenheit"
                        >

                            <img
                                class="charakterfensterAttributIcon"
                                src="Daten/Grafiken/CharFenster/HUD_Entschlossenheit.webp"
                                alt=""
                            >

                            <div class="charakterfensterAttributInfo">

                                <div class="charakterfensterAttributName">
                                    Entschlossenheit
                                </div>

                                <div class="charakterfensterBalken">

                                    <div
                                        class="charakterfensterBalkenFuellung"
                                        style="width: 0%"
                                    ></div>

                                    <span class="charakterfensterAttributWert">
                                        -
                                    </span>

                                </div>

                                <div class="charakterfensterAttributZutaten">
                                    -
                                </div>

                            </div>

                        </button>

                        <!-- Standhaftigkeit -->

                        <button
                            type="button"
                            class="charakterfensterAttribut"
                            data-attribut="standhaftigkeit"
                        >

                            <img
                                class="charakterfensterAttributIcon"
                                src="Daten/Grafiken/CharFenster/HUD_Standhaftigkeit.webp"
                                alt=""
                            >

                            <div class="charakterfensterAttributInfo">

                                <div class="charakterfensterAttributName">
                                    Standhaftigkeit
                                </div>

                                <div class="charakterfensterBalken">

                                    <div
                                        class="charakterfensterBalkenFuellung"
                                        style="width: 0%"
                                    ></div>

                                    <span class="charakterfensterAttributWert">
                                        -
                                    </span>

                                </div>

                                <div class="charakterfensterAttributZutaten">
                                    -
                                </div>

                            </div>

                        </button>

                        <!-- Zuversicht -->

                        <button
                            type="button"
                            class="charakterfensterAttribut"
                            data-attribut="zuversicht"
                        >

                            <img
                                class="charakterfensterAttributIcon"
                                src="Daten/Grafiken/CharFenster/HUD_Zuversicht.webp"
                                alt=""
                            >

                            <div class="charakterfensterAttributInfo">

                                <div class="charakterfensterAttributName">
                                    Zuversicht
                                </div>

                                <div class="charakterfensterBalken">

                                    <div
                                        class="charakterfensterBalkenFuellung"
                                        style="width: 0%"
                                    ></div>

                                    <span class="charakterfensterAttributWert">
                                        -
                                    </span>

                                </div>

                                <div class="charakterfensterAttributZutaten">
                                    -
                                </div>

                            </div>

                        </button>

                    </div>

                    <!-- Harmonie -->

                    <div id="charakterfensterHarmonie">

                        <button
                            type="button"
                            id="charakterfensterHarmonieButton"
                            data-attribut="harmonie"
                        >

                            <img
                                src="Daten/Grafiken/CharFenster/HUD_Harmonie.webp"
                                alt=""
                            >

                            <span id="charakterfensterHarmonieName">
                                Harmonie
                            </span>

                            <span id="charakterfensterHarmonieWert">
                                -
                            </span>

                        </button>

                    </div>

                    <!-- Auswertungszeitraum -->

                    <div id="charakterfensterAuswertung">

                        <div id="charakterfensterAuswertungTitel">
                            Auswertungszeitraum
                        </div>

                        <div id="charakterfensterAuswertungZeitraum">
                            -
                        </div>

                    </div>

                </div>

            </div>

            <!-- Modul B -->

            <div id="charakterfensterModulB">

                <div id="charakterfensterInhaltB">

                    <div class="charakterfensterInArbeit">
                        IN ARBEIT
                    </div>

                </div>

            </div>

            </div><!-- Ende charakterfensterZoomEbene -->
            <!-- Fester Schließen-Button außerhalb der Zoomebene -->

            <button
                id="charakterfensterSchliessen"
                type="button"
                aria-label="Charakterfenster schließen"
            >✕</button>
        `;

        fenster.addEventListener("click", function (ereignis) {

            ereignis.stopPropagation();

        });

        fenster.querySelector(
            "#charakterfensterSchliessen"
        ).addEventListener("click", function () {

            window.charakterfensterSchliessen();

        });

        document.body.appendChild(fenster);

        return fenster;

    };
    /* Charakterfenster - Position und Größe */

    window.charakterfensterLayoutAnpassen = function () {

        const fenster =
            document.getElementById("charakterfenster");

        if (!fenster?.open) return;

        const elemente = [
            "spielfeldKopf",
            "ereigniszeile",
            "spielfeld",
            "reservatHud",
            "bewegungssteuerung",
            "hudAnwesenheit"
        ];

        const rechtecke = elemente
            .map(id => document.getElementById(id))
            .filter(el => el && el.getClientRects().length)
            .map(el => el.getBoundingClientRect())
            .filter(r => r.width > 0 && r.height > 0);

        if (!rechtecke.length) return;

        const rand = 12;

        const links = Math.max(
            0,
            Math.min(...rechtecke.map(r => r.left))
        ) + rand;

        const oben = Math.max(
            0,
            Math.min(...rechtecke.map(r => r.top))
        ) + rand;

        const rechts = Math.min(
            window.innerWidth,
            Math.max(...rechtecke.map(r => r.right))
        ) - rand;

        const unten = Math.min(
            window.innerHeight,
            Math.max(...rechtecke.map(r => r.bottom))
        ) - rand;

        fenster.style.left = links + "px";
        fenster.style.top = oben + "px";

        fenster.style.width =
            Math.max(0, rechts - links) + "px";

        fenster.style.height =
            Math.max(0, unten - oben) + "px";

        fenster.style.maxWidth = "none";
        fenster.style.maxHeight = "none";

        fenster.style.transform = "none";

    };

    window.addEventListener(
        "resize",
        window.charakterfensterLayoutAnpassen
    );

    /* Ende Charakterfenster - Position und Größe */
	    /* Charakterfenster - Attributdaten laden */

    window.charakterfensterAttributeLaden = async function () {

        const fenster =
            document.getElementById("charakterfenster");

        const user =
            window.firebaseAuth?.currentUser;

        if (!fenster || !user) return;

        const attribute = [
            "entschlossenheit",
            "standhaftigkeit",
            "zuversicht"
        ];

        // Alte Anzeigewerte zurücksetzen

        window.charakterfensterAttributDaten = null;

        fenster.querySelectorAll(
            ".charakterfensterAttributZutaten"
        ).forEach(function (element) {

            element.textContent = "-";

        });

        fenster.querySelector(
            "#charakterfensterAuswertungZeitraum"
        ).textContent = "-";

        for (const attribut of attribute) {

            const button = fenster.querySelector(
                '[data-attribut="' + attribut + '"]'
            );

            button.querySelector(
                ".charakterfensterAttributWert"
            ).textContent = "-";

            button.querySelector(
                ".charakterfensterBalkenFuellung"
            ).style.width = "0%";

        }

        fenster.querySelector(
            "#charakterfensterHarmonieWert"
        ).textContent = "-";

        try {

            const datenRef = window.firebaseRef(
                window.firebaseDatabase,
                "spieler/" + user.uid +
                "/extern/charakterattribute/aktuell"
            );

            const snapshot =
                await window.firebaseGet(datenRef);

            if (!snapshot.exists()) return;

            if (
                window.firebaseAuth?.currentUser?.uid
                !== user.uid
            ) return;

            const daten = snapshot.val();

            window.charakterfensterAttributDaten = daten;

            /* Zugrunde liegende Leistungswerte darstellen */

            const details = daten.details;

            function leistungswertFormatieren(wert) {

                return Number.isFinite(wert)
                    ? wert.toLocaleString("de-DE", {
                        maximumFractionDigits: 2
                    })
                    : "-";

            }

            if (details) {

                const e = details.entschlossenheit;
                const s = details.standhaftigkeit;
                const z = details.zuversicht;

                const f = leistungswertFormatieren;

                const zutaten = {

                    entschlossenheit:
                        f(e?.epWirksam) + " EP",

                    standhaftigkeit:
                        f(s?.seWoche) + " SE · " +
                        f(s?.seHistorisch) + " historische SE",

                    zuversicht:
                        f(z?.ptWoche) + "/7 PT · " +
                        f(z?.entschlossenheit) + " Entschlossenheit · " +
                        f(z?.ptHistorisch) + " historische PT"

                };

                for (const attribut of attribute) {

                    fenster.querySelector(
                        '[data-attribut="' + attribut + '"] ' +
                        ".charakterfensterAttributZutaten"
                    ).textContent = zutaten[attribut];

                }

            }

            /* Ende zugrunde liegende Leistungswerte darstellen */

            /* Auswertungszeitraum darstellen */

            function auswertungsdatumFormatieren(wert) {

                if (!wert) return null;

                const datum = new Date(wert);

                if (!Number.isFinite(datum.getTime())) {
                    return null;
                }

                return datum.toLocaleDateString("de-DE", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    timeZone: "Europe/Berlin"
                });

            }

            const von = auswertungsdatumFormatieren(daten.von);
            const bis = auswertungsdatumFormatieren(daten.bis);

            fenster.querySelector(
                "#charakterfensterAuswertungZeitraum"
            ).textContent = von && bis
                ? von + " – " + bis
                : "Erste Auswertung steht noch aus";

            /* Ende Auswertungszeitraum darstellen */

            const persoenlich = daten.persoenlich;

            if (!persoenlich) return;

            for (const attribut of attribute) {

                const wert = persoenlich[attribut];

                if (!Number.isFinite(wert)) continue;

                const button = fenster.querySelector(
                    '[data-attribut="' + attribut + '"]'
                );

                button.querySelector(
                    ".charakterfensterAttributWert"
                ).textContent = wert.toLocaleString(
                    "de-DE",
                    {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1
                    }
                );

                button.querySelector(
                    ".charakterfensterBalkenFuellung"
                ).style.width =
                    Math.max(0, Math.min(100, wert)) + "%";

            }

            if (Number.isFinite(persoenlich.harmonie)) {

                fenster.querySelector(
                    "#charakterfensterHarmonieWert"
                ).textContent =
                    persoenlich.harmonie.toLocaleString(
                        "de-DE",
                        {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 1
                        }
                    );

            }

        } catch (fehler) {

            console.error(
                "Charakterattribute konnten nicht geladen werden:",
                fehler
            );

        }

    };

    /* Ende Charakterfenster - Attributdaten laden */
	    /* Charakterfenster - Spielername und Avatar */

    window.charakterfensterProfilDarstellen = function () {

        const fenster =
            document.getElementById("charakterfenster");

        const uid =
            window.firebaseAuth?.currentUser?.uid;

        if (!fenster || !uid) return;

        const avatar =
            window.avatarNachUid?.[uid];

        const spieler =
            window.spielerkartenEigenerSpieler;

        const name =
            spieler?.profile?.name ||
            avatar?.dataset.spielerName ||
            "Unbekanntes Gewohnheitstier";

        fenster.querySelector(
            "#charakterfensterName"
        ).textContent = name;
        /* Charakterklasse darstellen */

        const klassennamen = {
            warrior: "Krieger",
            healer: "Heiler",
            wizard: "Magier",
            rogue: "Schurke"
        };

        const klassenname =
            klassennamen[spieler?.stats?.class];

        fenster.querySelector(
            "#charakterfensterKlasse"
        ).textContent = klassenname || "-";

        /* Ende Charakterklasse darstellen */
		        /* Charakterlevel darstellen */

        const level = spieler?.stats?.lvl;

        fenster.querySelector(
            "#charakterfensterLevel"
        ).textContent = Number.isFinite(level)
            ? "Level " + level
            : "Level -";

        /* Ende Charakterlevel darstellen */
		        /* Klassenhintergrund zuordnen */

        fenster.style.backgroundImage = klassenname
            ? 'url("Daten/Grafiken/CharFenster/' +
              'Hintergruende_Charakterfenster/' +
              'Hintergrund_' + klassenname + '.webp")'
            : "";

        /* Ende Klassenhintergrund zuordnen */
		        /* Geburtsdatum darstellen */

        /* Geburtsdatum darstellen */

        const geburtsdatum =
            spieler?.auth?.timestamps?.created;

        const geburt = new Date(geburtsdatum);

        fenster.querySelector(
            "#charakterfensterGeburtsdatum"
        ).textContent = Number.isFinite(geburt.getTime())
            ? geburt.toLocaleDateString(
                "de-DE",
                {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    timeZone: "Europe/Berlin"
                }
            )
            : "-";

        /* Ende Geburtsdatum darstellen */
		        /* Sternbild darstellen */

        const sternbild =
            window.reservatSternbildErmitteln?.(geburtsdatum);

        const sternbildGrafik = fenster.querySelector(
            "#charakterfensterSternbildGrafik"
        );

        const sternbildName = fenster.querySelector(
            "#charakterfensterSternbildName"
        );

        if (sternbild) {

            sternbildGrafik.src = sternbild.grafik;
            sternbildGrafik.alt = sternbild.name;
            sternbildName.textContent = sternbild.name;

        } else {

            sternbildGrafik.removeAttribute("src");
            sternbildGrafik.alt = "";
            sternbildName.textContent = "-";

        }

        /* Ende Sternbild darstellen */
        const avatarFeld = fenster.querySelector(
            "#charakterfensterAvatar"
        );

        avatarFeld.replaceChildren();

        if (avatar instanceof HTMLCanvasElement) {

            const kopie = document.createElement("canvas");

            const pixel = avatar.getContext("2d")
                .getImageData(
                    0, 0, avatar.width, avatar.height
                ).data;

            let links = avatar.width;
            let oben = avatar.height;
            let rechts = -1;
            let unten = -1;

            for (let y = 0; y < avatar.height; y++) {

                for (let x = 0; x < avatar.width; x++) {

                    const alpha =
                        pixel[(y * avatar.width + x) * 4 + 3];

                    if (alpha > 0) {

                        links = Math.min(links, x);
                        oben = Math.min(oben, y);
                        rechts = Math.max(rechts, x);
                        unten = Math.max(unten, y);

                    }

                }

            }

            if (rechts < links || unten < oben) return;

            const breite = rechts - links + 1;
            const hoehe = unten - oben + 1;

            const groesse = Math.ceil(
                Math.max(breite, hoehe) / 0.8
            );

            kopie.width = groesse;
            kopie.height = groesse;

            const kontext = kopie.getContext("2d");

            kontext.imageSmoothingEnabled = false;

            kontext.drawImage(
                avatar,
                links, oben, breite, hoehe,
                Math.floor((groesse - breite) / 2),
                Math.floor((groesse - hoehe) / 2),
                breite, hoehe
            );

            kopie.style.width = "100%";
            kopie.style.height = "100%";
            kopie.style.objectFit = "contain";
            kopie.style.imageRendering = "pixelated";

            avatarFeld.appendChild(kopie);

        }

    };

    /* Ende Charakterfenster - Spielername und Avatar */
	    /* =====================================================
    CHARAKTERFENSTER - TOUCH-ZOOMSTEUERUNG
    ===================================================== */

    window.charakterfensterZoomInitialisieren = function (fenster) {

        const ebene = fenster.querySelector(
            "#charakterfensterZoomEbene"
        );

        if (!ebene) return;

        /* Bereits initialisierte Zoomebene zurücksetzen */

        if (fenster.zoomZuruecksetzen) {

            fenster.zoomZuruecksetzen();

            return;

        }

        /* Eigener Zoomzustand */

        let zoomFaktor = 1;

        const zoomMinimum = 1;
        const zoomMaximum = 2;

        let versatzX = 0;
        let versatzY = 0;

        let pinch = null;
        let verschieben = null;
        let pinchAktiv = false;


        /* Zoom darstellen und Verschiebung begrenzen */

        function zoomZeichnen() {

            versatzX = Math.min(
                0,
                Math.max(
                    ebene.clientWidth * (1 - zoomFaktor),
                    versatzX
                )
            );

            versatzY = Math.min(
                0,
                Math.max(
                    ebene.clientHeight * (1 - zoomFaktor),
                    versatzY
                )
            );

            ebene.style.transform =
                "translate3d(" +
                versatzX + "px, " +
                versatzY + "px, 0) scale(" +
                zoomFaktor + ")";

        }


        /* Abstand und Mittelpunkt zweier Finger */

        function fingerAbstand(a, b) {

            return Math.hypot(
                b.clientX - a.clientX,
                b.clientY - a.clientY
            );

        }

        function fingerMittelpunkt(a, b) {

            const rechteck = ebene.getBoundingClientRect();

            return {
                x: (a.clientX + b.clientX) / 2
                    - rechteck.left + versatzX,

                y: (a.clientY + b.clientY) / 2
                    - rechteck.top + versatzY
            };

        }


        /* Zwei-Finger-Zoom vorbereiten */

        function pinchBeginnen(a, b) {

            const mitte = fingerMittelpunkt(a, b);

            pinchAktiv = true;
            verschieben = null;

            pinch = {
                abstand: Math.max(1, fingerAbstand(a, b)),
                zoom: zoomFaktor,
                inhaltX: (mitte.x - versatzX) / zoomFaktor,
                inhaltY: (mitte.y - versatzY) / zoomFaktor
            };

        }


        /* Finger aufsetzen */

        ebene.addEventListener("touchstart", function (e) {

            e.stopPropagation();

            if (e.touches.length >= 2) {

                pinchBeginnen(e.touches[0], e.touches[1]);

                e.preventDefault();

                return;

            }

            if (pinchAktiv) {

                e.preventDefault();

                return;

            }

            if (zoomFaktor > 1 && e.touches.length === 1) {

                verschieben = {
                    x: e.touches[0].clientX,
                    y: e.touches[0].clientY,
                    versatzX: versatzX,
                    versatzY: versatzY,
                    aktiv: false
                };

            }

        }, { passive: false });


        /* Finger bewegen */

        ebene.addEventListener("touchmove", function (e) {

            e.stopPropagation();

            if (e.touches.length >= 2) {

                const a = e.touches[0];
                const b = e.touches[1];

                if (!pinch) pinchBeginnen(a, b);

                const mitte = fingerMittelpunkt(a, b);

                zoomFaktor = Math.min(
                    zoomMaximum,
                    Math.max(
                        zoomMinimum,
                        pinch.zoom *
                        fingerAbstand(a, b) /
                        pinch.abstand
                    )
                );

                versatzX = mitte.x - pinch.inhaltX * zoomFaktor;
                versatzY = mitte.y - pinch.inhaltY * zoomFaktor;

                zoomZeichnen();

                e.preventDefault();

                return;

            }

            if (pinchAktiv) {

                e.preventDefault();

                return;

            }

            if (verschieben && e.touches.length === 1) {

                const dx = e.touches[0].clientX - verschieben.x;
                const dy = e.touches[0].clientY - verschieben.y;

                if (Math.hypot(dx, dy) >= 8) {

                    verschieben.aktiv = true;

                }

                if (verschieben.aktiv) {

                    versatzX = verschieben.versatzX + dx;
                    versatzY = verschieben.versatzY + dy;

                    zoomZeichnen();

                    e.preventDefault();

                }

            }

        }, { passive: false });


        /* Finger loslassen */

        function touchBeenden(e) {

            e.stopPropagation();

            if (pinchAktiv || verschieben?.aktiv) {

                e.preventDefault();

            }

            verschieben = null;

            if (e.touches.length === 0) {

                pinch = null;
                pinchAktiv = false;

            }

        }

        ebene.addEventListener(
            "touchend",
            touchBeenden,
            { passive: false }
        );

        ebene.addEventListener(
            "touchcancel",
            touchBeenden,
            { passive: false }
        );


        /* Zoom beim erneuten Öffnen zurücksetzen */

        fenster.zoomZuruecksetzen = function () {

            zoomFaktor = 1;

            versatzX = 0;
            versatzY = 0;

            pinch = null;
            verschieben = null;
            pinchAktiv = false;

            zoomZeichnen();

        };

        fenster.zoomZuruecksetzen();

    };

    /* Ende Charakterfenster - Touch-Zoomsteuerung */
    /* Charakterfenster öffnen */

    window.charakterfensterOeffnen = function () {

        const fenster = window.charakterfensterErstellen();

        if (!fenster.open) {

                        fenster.showModal();

            window.charakterfensterLayoutAnpassen();

            window.charakterfensterZoomInitialisieren(fenster);

            window.charakterfensterProfilDarstellen();

            window.charakterfensterAttributeLaden();

        }

    };

    /* Charakterfenster schließen */

    window.charakterfensterSchliessen = function () {

        const fenster =
            document.getElementById("charakterfenster");

        if (fenster?.open) {

            fenster.close();

        }

    };
    /* Charakterfenster - Tastaturabschirmung */

    document.addEventListener(
        "keydown",
        function (ereignis) {

            if (!window.charakterfensterIstOffen()) {

                return;

            }

            ereignis.stopImmediatePropagation();

        },
        true
    );

    /* Ende Charakterfenster - Tastaturabschirmung */


    /* Charakterfenster - Passagenwechsel */

    $(document).on(
        ":passageinit",
        function () {

            window.charakterfensterSchliessen();

        }
    );

    /* Ende Charakterfenster - Passagenwechsel */
    /* Öffnungsbutton im HUD */

    document.addEventListener("click", function (ereignis) {

        if (!ereignis.target.closest(
            "#charakterfensterButton"
        )) return;

        window.charakterfensterOeffnen();

    });

})();

/* Ende Charakterfenster */
