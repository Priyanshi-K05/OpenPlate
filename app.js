
"use strict";

/* =========================================
   OPENPLATE — SHARED WEBSITE FUNCTIONALITY
========================================= */

function refreshIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

refreshIcons();

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {

    menuToggle.addEventListener("click", () => {

        const isOpen =
            navigation.classList.toggle("is-visible");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

    });
}


/* =========================================
   INITIALIZE FOOD FINDER ONLY ON FIND PAGE
========================================= */

if (document.getElementById("map")) {
    initializeFinder();
}


function initializeFinder() {

    /* =====================================
       SAMPLE RESOURCE DATABASE

       All resource names, coordinates,
       schedules and attributes are fictional.

       Hours use 24-hour format.
       All resources are in the Cincinnati
       demonstration area.
    ===================================== */

    const resources = [

        {
            id: 1,
            name: "Community Table",
            type: "meal",
            lat: 39.1305,
            lon: -84.516,
            neighborhood: "Clifton",

            days: [
                "Monday",
                "Wednesday",
                "Friday"
            ],

            start: "11:00",
            end: "14:00",

            free: true,
            walkin: true,
            accessible: true,

            diets: [
                "Vegetarian",
                "Vegan"
            ],

            description:
                "A sample community meal program offering warm prepared lunches in a welcoming environment."
        },

        {
            id: 2,
            name: "Neighborhood Pantry",
            type: "grocery",
            lat: 39.117,
            lon: -84.503,
            neighborhood: "Mount Auburn",

            days: [
                "Tuesday",
                "Thursday"
            ],

            start: "10:00",
            end: "15:00",

            free: true,
            walkin: false,
            accessible: true,

            diets: [
                "Vegetarian",
                "Gluten-free"
            ],

            description:
                "A demonstration pantry with fresh produce, canned goods and household grocery essentials."
        },

        {
            id: 3,
            name: "Open Kitchen",
            type: "meal",
            lat: 39.106,
            lon: -84.514,
            neighborhood: "Over-the-Rhine",

            days: [
                "Saturday",
                "Sunday"
            ],

            start: "16:00",
            end: "19:00",

            free: true,
            walkin: true,
            accessible: true,

            diets: [
                "Vegetarian",
                "Halal"
            ],

            description:
                "An example weekend community kitchen serving prepared evening meals."
        },

        {
            id: 4,
            name: "Community Grocery Market",
            type: "grocery",
            lat: 39.148,
            lon: -84.541,
            neighborhood: "Northside",

            days: [
                "Monday",
                "Saturday"
            ],

            start: "09:00",
            end: "13:00",

            free: false,
            walkin: true,
            accessible: false,

            diets: [
                "Vegetarian",
                "Vegan",
                "Gluten-free"
            ],

            description:
                "An illustrative low-cost market offering affordable groceries and fresh produce."
        },

        {
            id: 5,
            name: "Fresh Food Hub",
            type: "grocery",
            lat: 39.162,
            lon: -84.495,
            neighborhood: "Greater Cincinnati",

            days: [
                "Wednesday",
                "Friday"
            ],

            start: "11:00",
            end: "16:00",

            free: true,
            walkin: true,
            accessible: true,

            diets: [
                "Vegetarian",
                "Vegan",
                "Halal"
            ],

            description:
                "A sample produce distribution program with seasonal fruit, vegetables and pantry staples."
        },

        {
            id: 6,
            name: "Shared Plate Center",
            type: "meal",
            lat: 39.125,
            lon: -84.478,
            neighborhood: "East Walnut Hills",

            days: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday"
            ],

            start: "09:00",
            end: "17:00",

            free: true,
            walkin: true,
            accessible: true,

            diets: [
                "Vegetarian",
                "Vegan",
                "Gluten-free",
                "Halal"
            ],

            description:
                "An example daytime meal center with several dietary options and walk-in access."
        },

        {
            id: 7,
            name: "Hope Grocery Corner",
            type: "grocery",
            lat: 39.100,
            lon: -84.535,
            neighborhood: "Queensgate",

            days: [
                "Tuesday",
                "Thursday",
                "Saturday"
            ],

            start: "12:00",
            end: "18:00",

            free: true,
            walkin: false,
            accessible: true,

            diets: [
                "Vegetarian",
                "Vegan"
            ],

            description:
                "A fictional grocery support program providing packaged food by appointment."
        },

        {
            id: 8,
            name: "The Welcome Table",
            type: "meal",
            lat: 39.176,
            lon: -84.521,
            neighborhood: "Greater Cincinnati",

            days: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday"
            ],

            start: "08:00",
            end: "20:00",

            free: false,
            walkin: true,
            accessible: true,

            diets: [
                "Vegetarian",
                "Gluten-free"
            ],

            description:
                "A demonstration community dining space offering affordable meals throughout the week."
        }
    ];


    /* =====================================
       VARIABLES AND ELEMENT REFERENCES
    ===================================== */

    const $ = id => document.getElementById(id);

    const defaultCenter = [39.131, -84.515];

    let center = [...defaultCenter];

    let map = null;
    let markerLayer = null;
    let originMarker = null;

    let currentResults = [];
    let selectedResource = null;

    let requestVersion = 0;

    const markers = new Map();

    const filters = $("filters");
    const results = $("results");
    const dialog = $("resource-dialog");

    const layout = $("finder-layout");

    const mobileQuery =
        window.matchMedia("(max-width: 650px)");


    /* =====================================
       INITIALIZE LEAFLET MAP
    ===================================== */

    if (window.L) {

        map = L.map("map", {
            zoomControl: false,
            scrollWheelZoom: true
        }).setView(center, 12);


        // OpenStreetMap tiles

        L.tileLayer(
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                maxZoom: 19,
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }
        ).addTo(map);


        // Zoom controls

        L.control.zoom({
            position: "bottomright"
        }).addTo(map);


        // Resource marker group

        markerLayer = L.layerGroup().addTo(map);


        // Current search location

        originMarker = L.circleMarker(center, {

            radius: 8,
            color: "#FFFFFF",
            weight: 3,

            fillColor: "#315C9B",
            fillOpacity: 1

        })
        .addTo(map)
        .bindTooltip("Your search location");


    } else {

        $("map").textContent =
            "The map could not load. You can still use the resource list.";
    }


    /* =====================================
       CUSTOM MAP MARKERS
    ===================================== */

    function createMarkerIcon(type) {

        const mealSvg = `
            <svg xmlns="http://www.w3.org/2000/svg"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="2"
                 stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="M3 11h18a9 9 0 0 1-18 0Z"/>
                <path d="M8 3v4M12 2v5M16 3v4"/>
                <path d="M9 21h6"/>
            </svg>
        `;

        const grocerySvg = `
            <svg xmlns="http://www.w3.org/2000/svg"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="2"
                 stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="m5 11 4-7M19 11l-4-7"/>
                <path d="M3 11h18l-2 9H5z"/>
                <path d="M9 14v3M15 14v3"/>
            </svg>
        `;

        return L.divIcon({

            className: "custom-marker",

            html: `
                <div class="map-pin ${type}">
                    ${type === "meal"
                        ? mealSvg
                        : grocerySvg}
                </div>
            `,

            iconSize: [34, 40],

            iconAnchor: [17, 34],

            popupAnchor: [0, -35]
        });
    }


    /* =====================================
       HAVERSINE DISTANCE CALCULATION
    ===================================== */

    function distance(a, b) {

        const radians =
            value => value * Math.PI / 180;

        const latitudeDifference =
            radians(b[0] - a[0]);

        const longitudeDifference =
            radians(b[1] - a[1]);

        const calculation =

            Math.sin(latitudeDifference / 2) ** 2 +

            Math.cos(radians(a[0])) *

            Math.cos(radians(b[0])) *

            Math.sin(longitudeDifference / 2) ** 2;

        return 3958.8 * 2 *

            Math.asin(
                Math.sqrt(Math.min(1, calculation))
            );
    }


    /* =====================================
       TIME AND AVAILABILITY
    ===================================== */

    function getLocalTime() {

        const parts = new Intl.DateTimeFormat(
            "en-US",
            {
                timeZone: "America/New_York",
                weekday: "long",
                hour: "2-digit",
                minute: "2-digit",
                hourCycle: "h23"
            }
        ).formatToParts(new Date());

        const values = Object.fromEntries(

            parts
                .filter(part => part.type !== "literal")
                .map(part => [part.type, part.value])
        );

        return {
            day: values.weekday,

            minutes:
                Number(values.hour) * 60 +
                Number(values.minute)
        };
    }


    function timeToMinutes(time) {

        const [hours, minutes] =
            time.split(":").map(Number);

        return hours * 60 + minutes;
    }


    function formatTime(time) {

        const [hours, minutes] =
            time.split(":").map(Number);

        const period = hours >= 12 ? "PM" : "AM";

        const displayHour = hours % 12 || 12;

        return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
    }


    function formatHours(resource) {

        return `${formatTime(resource.start)} – ${formatTime(resource.end)}`;
    }


    function isOpenToday(resource, clock = getLocalTime()) {

        return resource.days.includes(clock.day);
    }


    function isOpenNow(resource, clock = getLocalTime()) {

        if (!isOpenToday(resource, clock)) {
            return false;
        }

        const opening =
            timeToMinutes(resource.start);

        const closing =
            timeToMinutes(resource.end);

        return clock.minutes >= opening &&
               clock.minutes < closing;
    }


    function availabilityText(resource, clock) {

        if (isOpenNow(resource, clock)) {
            return "Open now";
        }

        if (isOpenToday(resource, clock)) {
            return "Open today";
        }

        return "Closed today";
    }


    /* =====================================
       FOOD TYPE DISPLAY
    ===================================== */

    function typeLabel(type) {

        return type === "meal"
            ? "Prepared meals"
            : "Groceries";
    }


    function typeIcon(type) {

        return type === "meal"
            ? "soup"
            : "shopping-basket";
    }


    /* =====================================
       FILTER RESOURCE DATABASE
    ===================================== */

    function getFilteredResources() {

        const foodTypes = [

            ...document.querySelectorAll(
                '[name="type"]:checked'
            )

        ].map(input => input.value);


        const dietaryPreferences = [

            ...document.querySelectorAll(
                '[name="diet"]:checked'
            )

        ].map(input => input.value);


        const selectedDay = $("day").value;

        const radius = Number($("radius").value);

        const todayOnly = $("today").checked;

        const nowOnly = $("now").checked;

        const freeOnly = $("free").checked;

        const walkinOnly = $("walkin").checked;

        const accessibleOnly = $("accessible").checked;

        const clock = getLocalTime();


        return resources

            .map(resource => ({

                ...resource,

                dist: distance(
                    center,
                    [resource.lat, resource.lon]
                )

            }))

            .filter(resource => {

                const matchesType =

                    foodTypes.length === 0 ||

                    foodTypes.includes(resource.type);


                const matchesDiet =

                    dietaryPreferences.every(diet =>

                        resource.diets.includes(diet)
                    );


                const matchesDay =

                    !selectedDay ||

                    resource.days.includes(selectedDay);


                const matchesToday =

                    !todayOnly ||

                    isOpenToday(resource, clock);


                const matchesNow =

                    !nowOnly ||

                    isOpenNow(resource, clock);


                return (

                    matchesType &&
                    matchesDiet &&
                    matchesDay &&
                    matchesToday &&
                    matchesNow &&

                    (!freeOnly || resource.free) &&

                    (!walkinOnly || resource.walkin) &&

                    (!accessibleOnly ||
                        resource.accessible) &&

                    resource.dist <= radius
                );

            })

            .sort((a, b) => a.dist - b.dist);
    }


    /* =====================================
       RESOURCE CARD HTML
    ===================================== */

    function createResourceCard(resource) {

        const clock = getLocalTime();

        return `

            <article
                class="resource-card
                    ${selectedResource === resource.id
                        ? "selected"
                        : ""}"
                id="resource-${resource.id}">

                <div class="resource-top">

                    <span class="resource-type type-${resource.type}">

                        <i data-lucide="${typeIcon(resource.type)}"></i>

                        ${typeLabel(resource.type)}

                    </span>

                    <span class="resource-distance">

                        ${resource.dist.toFixed(1)} mi

                    </span>

                </div>

                <h3>${resource.name}</h3>

                <div class="resource-meta">

                    <i data-lucide="map-pin"></i>

                    <span>${resource.neighborhood}</span>

                </div>

                <div class="resource-meta">

                    <i data-lucide="clock"></i>

                    <span>${formatHours(resource)}</span>

                </div>

                <div class="resource-meta">

                    <i data-lucide="wallet"></i>

                    <span>
                        ${resource.free ? "Free" : "Low cost"}
                        ·
                        ${resource.walkin
                            ? "Walk-ins welcome"
                            : "Appointment required"}
                    </span>

                </div>

                <span class="availability
                    ${isOpenToday(resource, clock)
                        ? "is-open"
                        : ""}">

                    ${availabilityText(resource, clock)}
                    (demo)

                </span>

                <div class="resource-actions">

                    <button type="button"
                            class="button button-outline"
                            data-action="map"
                            data-id="${resource.id}">

                        <i data-lucide="map-pin"></i>
                        On map

                    </button>

                    <button type="button"
                            class="button"
                            data-action="details"
                            data-id="${resource.id}">

                        Details
                        <i data-lucide="arrow-right"></i>

                    </button>

                </div>

            </article>
        `;
    }


    /* =====================================
       DISPLAY EMPTY STATE
    ===================================== */

    function renderEmptyState() {

        results.innerHTML = `

            <div class="empty-state">

                <i data-lucide="search-x"></i>

                <h3>No matching resources</h3>

                <p>
                    Try removing a filter or increasing
                    the distance.
                </p>

                <p>
                    This demonstration currently covers
                    Cincinnati only.
                </p>

                <button class="button button-outline button-small"
                        data-action="reset">

                    Clear all filters

                </button>

            </div>
        `;
    }


    /* =====================================
       UPDATE MAP BOUNDS
    ===================================== */

    function fitMap() {

        if (!map) {
            return;
        }

        const points = [

            center,

            ...currentResults.map(resource => [

                resource.lat,
                resource.lon
            ])
        ];

        if (points.length > 1) {

            map.fitBounds(points, {
                padding: [45, 45],
                maxZoom: 14,
                animate: false
            });

        } else {

            map.setView(center, 12);
        }
    }


    /* =====================================
       UPDATE MAP MARKERS
    ===================================== */

    function renderMarkers() {

        if (!map) {
            return;
        }

        markerLayer.clearLayers();

        markers.clear();


        currentResults.forEach(resource => {

            const marker = L.marker(
                [resource.lat, resource.lon],
                {
                    icon: createMarkerIcon(resource.type),

                    title: `${resource.name} — sample resource`,

                    alt: `${resource.name} demonstration marker`
                }
            );


            marker.addTo(markerLayer);


            marker.bindPopup(`

                <strong>${resource.name}</strong>

                <br>

                <span>${typeLabel(resource.type)}</span>

                <br>

                <span>${formatHours(resource)}</span>

                <br>

                <small>Fictional demonstration resource</small>

                <br><br>

                <button
                    class="button button-small"
                    data-popup-resource="${resource.id}">

                    View details

                </button>
            `);


            marker.on("click", () => {

                highlightResource(resource.id);
            });


            marker.on("popupopen", event => {

                const popupElement =
                    event.popup.getElement();

                const popupButton =
                    popupElement?.querySelector(
                        "[data-popup-resource]"
                    );

                if (popupButton) {

                    popupButton.onclick = () => {

                        showDetails(resource.id);
                    };
                }
            });


            markers.set(resource.id, marker);
        });


        fitMap();
    }


    /* =====================================
       RENDER THE FOOD FINDER
    ===================================== */

    function render() {

        currentResults = getFilteredResources();

        if (!currentResults.some(
            resource => resource.id === selectedResource
        )) {
            selectedResource = null;
        }

        const count = currentResults.length;

        $("count").textContent =

            `${count} sample resource${count === 1 ? "" : "s"}`;


        $("radius-value").textContent =
            `${$("radius").value} mi`;


        if (count > 0) {

            results.innerHTML =

                currentResults
                    .map(createResourceCard)
                    .join("");

        } else {

            renderEmptyState();
        }


        renderMarkers();

        refreshIcons();
    }


    /* =====================================
       HIGHLIGHT SELECTED RESOURCE
    ===================================== */

    function highlightResource(id) {

        selectedResource = id;

        document.querySelectorAll(".resource-card")

            .forEach(card => {

                card.classList.toggle(

                    "selected",

                    card.id === `resource-${id}`
                );
            });


        const selectedCard =
            $(`resource-${id}`);

        if (selectedCard &&
            selectedCard.getClientRects().length) {

            selectedCard.scrollIntoView({

                behavior: "smooth",

                block: "nearest"
            });
        }
    }


    /* =====================================
       MOBILE MAP / LIST SWITCH
    ===================================== */

    function setView(view) {

        layout.dataset.view = view;

        document.querySelectorAll(".view-button")

            .forEach(button => {

                const active =
                    button.dataset.view === view;

                button.classList.toggle(
                    "active",
                    active
                );

                button.setAttribute(
                    "aria-pressed",
                    String(active)
                );
            });


        if (view === "map" && map) {

            requestAnimationFrame(() => {

                map.invalidateSize();

                fitMap();
            });
        }
    }


    document.querySelectorAll(".view-button")

        .forEach(button => {

            button.addEventListener("click", () => {

                setView(button.dataset.view);
            });
        });


    mobileQuery.addEventListener("change", () => {

        if (map) {

            requestAnimationFrame(() => {

                map.invalidateSize();

                fitMap();
            });
        }
    });


    /* =====================================
       FOCUS ON RESOURCE MARKER
    ===================================== */

    function viewOnMap(id) {

        highlightResource(id);

        if (!map) {

            showDetails(id);

            return;
        }


        if (mobileQuery.matches) {

            setView("map");
        }


        requestAnimationFrame(() => {

            map.invalidateSize();

            const marker = markers.get(id);

            if (marker) {

                map.setView(
                    marker.getLatLng(),
                    15
                );

                marker.openPopup();
            }


            if (mobileQuery.matches) {

                $("map").scrollIntoView({

                    behavior: "smooth",

                    block: "center"
                });
            }
        });
    }


    /* =====================================
       RESOURCE DETAILS DIALOG
    ===================================== */

    function showDetails(id) {

        const resource =

            currentResults.find(item => item.id === id) ||

            resources.find(item => item.id === id);


        if (!resource) {
            return;
        }


        $("dialog-content").innerHTML = `

            <span class="resource-type type-${resource.type}">

                ${typeLabel(resource.type)}

            </span>

            <h2 id="dialog-title">

                ${resource.name}

            </h2>

            <p>${resource.description}</p>

            <div class="dialog-section">

                <h3>Location</h3>

                <p>

                    ${resource.neighborhood},
                    Cincinnati demonstration area

                </p>

                <p>

                    ${distance(
                        center,
                        [resource.lat, resource.lon]
                    ).toFixed(1)}

                    miles from your search location.

                </p>

            </div>

            <div class="dialog-section">

                <h3>Sample operating hours</h3>

                <p>${resource.days.join(", ")}</p>

                <p>${formatHours(resource)}</p>

            </div>

            <div class="dialog-section">

                <h3>Access and cost</h3>

                <p>

                    ${resource.free
                        ? "Free food"
                        : "Low-cost food"}

                </p>

                <p>

                    ${resource.walkin
                        ? "Walk-ins welcome"
                        : "Appointment required"}

                </p>

                <p>

                    ${resource.accessible
                        ? "Wheelchair accessible"
                        : "Accessibility not confirmed"}

                </p>

            </div>

            <div class="dialog-section">

                <h3>Sample dietary options</h3>

                <p>${resource.diets.join(", ")}</p>

            </div>

            <div class="dialog-notice">

                This resource is fictional.
                Do not travel to this location
                expecting food assistance.

                Contact 211 for real local support.

            </div>

            <div class="resource-actions">

                <button class="button button-outline"
                        id="dialog-map">

                    <i data-lucide="map-pin"></i>
                    View on demo map

                </button>

                <a class="button"
                   href="https://www.211.org/"
                   target="_blank"
                   rel="noopener">

                    Find real support
                    <i data-lucide="arrow-up-right"></i>

                </a>

            </div>
        `;


        $("dialog-map").addEventListener("click", () => {

            dialog.close();

            viewOnMap(resource.id);
        });


        refreshIcons();


        if (!dialog.open) {

            dialog.showModal();
        }
    }


    $("close-dialog").addEventListener("click", () => {

        dialog.close();
    });


    dialog.addEventListener("click", event => {

        if (event.target === dialog) {

            const bounds =
                dialog.getBoundingClientRect();

            const outside =

                event.clientX < bounds.left ||

                event.clientX > bounds.right ||

                event.clientY < bounds.top ||

                event.clientY > bounds.bottom;


            if (outside) {

                dialog.close();
            }
        }
    });


    /* =====================================
       RESOURCE BUTTON EVENT HANDLING
    ===================================== */

    results.addEventListener("click", event => {

        const button =

            event.target.closest("[data-action]");


        if (!button) {
            return;
        }


        const id = Number(button.dataset.id);


        switch (button.dataset.action) {

            case "map":

                viewOnMap(id);

                break;


            case "details":

                showDetails(id);

                break;


            case "reset":

                filters.reset();

                break;
        }
    });


    /* =====================================
       UPDATE SEARCH LOCATION
    ===================================== */

    function updateLocation(latitude, longitude, label) {

        center = [
            latitude,
            longitude
        ];


        if (originMarker) {

            originMarker.setLatLng(center);
        }


        $("status").textContent =

            `Searching near ${label}. Showing Cincinnati demonstration data only.`;


        selectedResource = null;

        render();
    }


    /* =====================================
       ZIP CODE SEARCH
    ===================================== */

    async function searchZip(zip) {

        zip = zip.trim();


        if (!/^\d{5}$/.test(zip)) {

            $("status").textContent =

                "Please enter a valid five-digit US ZIP code.";

            return;
        }


        const version = ++requestVersion;


        $("status").textContent =

            "Looking up your location...";


        try {

            const response = await fetch(

                `https://api.zippopotam.us/us/${zip}`
            );


            if (!response.ok) {

                throw new Error("ZIP code not found");
            }


            const data = await response.json();


            if (version !== requestVersion) {
                return;
            }


            const place = data.places?.[0];


            if (!place) {

                throw new Error("Location unavailable");
            }


            const latitude = Number(place.latitude);

            const longitude = Number(place.longitude);


            if (!Number.isFinite(latitude) ||
                !Number.isFinite(longitude)) {

                throw new Error("Invalid location");
            }


            updateLocation(

                latitude,

                longitude,

                `${place["place name"]}, ${place["state abbreviation"]} ${zip}`
            );


        } catch (error) {

            if (version !== requestVersion) {
                return;
            }

            $("status").textContent =

                "We couldn't find that ZIP code. Check your connection or try another ZIP code. Your previous location has been retained.";
        }
    }


    /* =====================================
       GPS LOCATION
    ===================================== */

    function useGPS() {

        const version = ++requestVersion;


        if (!navigator.geolocation) {

            $("status").textContent =

                "GPS isn't available in your browser. Please enter a ZIP code.";

            return;
        }


        $("status").textContent =

            "Waiting for location permission...";


        navigator.geolocation.getCurrentPosition(


            // Success

            position => {

                if (version !== requestVersion) {
                    return;
                }

                $("zip").value = "";

                updateLocation(

                    position.coords.latitude,

                    position.coords.longitude,

                    "your current location"
                );
            },


            // Error

            error => {

                if (version !== requestVersion) {
                    return;
                }

                let message;


                switch (error.code) {

                    case 1:

                        message =
                            "Location permission was denied.";

                        break;


                    case 2:

                        message =
                            "Your current location could not be determined.";

                        break;


                    case 3:

                        message =
                            "The location request timed out.";

                        break;


                    default:

                        message =
                            "GPS is currently unavailable.";
                }


                $("status").textContent =

                    `${message} You can enter a ZIP code instead.`;
            },


            {
                enableHighAccuracy: false,
                timeout: 12000,
                maximumAge: 60000
            }
        );
    }


    /* =====================================
       SEARCH EVENT LISTENERS
    ===================================== */

    $("search").addEventListener("submit", event => {

        event.preventDefault();

        searchZip($("zip").value);
    });


    $("gps").addEventListener("click", useGPS);


    $("recenter").addEventListener("click", () => {

        if (map) {

            map.invalidateSize();

            fitMap();
        }
    });


    /* =====================================
       FILTER EVENT LISTENERS
    ===================================== */

    filters.addEventListener("change", event => {

        // Avoid contradictory day selections.

        if (event.target.id === "day" &&
            $("day").value) {

            $("today").checked = false;

            $("now").checked = false;
        }


        if (event.target.id === "today" &&
            $("today").checked) {

            $("day").value = "";
        }


        if (event.target.id === "now" &&
            $("now").checked) {

            $("day").value = "";
        }


        render();
    });


    // Update the displayed slider value.

    $("radius").addEventListener("input", () => {

        $("radius-value").textContent =

            `${$("radius").value} mi`;
    });


    // Reset filters to their original defaults.

    filters.addEventListener("reset", () => {

        selectedResource = null;

        setTimeout(render, 0);
    });


    /* =====================================
       MOBILE FILTER TOGGLE
    ===================================== */

    $("filter-toggle").addEventListener("click", () => {

        const visible =

            $("filter-panel").classList.toggle(
                "is-visible"
            );


        $("filter-toggle").setAttribute(

            "aria-expanded",

            String(visible)
        );


        $("filter-toggle").innerHTML = `

            <i data-lucide="sliders-horizontal"></i>

            ${visible
                ? "Hide filters"
                : "Show filters"}
        `;


        refreshIcons();
    });


    /* =====================================
       HANDLE HOMEPAGE URL PARAMETERS
    ===================================== */

    const params =

        new URLSearchParams(window.location.search);


    const requestedType = params.get("type");


    if (requestedType) {

        document.querySelectorAll('[name="type"]')

            .forEach(input => {

                input.checked =

                    input.value === requestedType;
            });
    }


    // Display initial resources.

    render();


    // Handle ZIP search from homepage.

    if (params.has("zip")) {

        $("zip").value = params.get("zip");

        searchZip($("zip").value);
    }


    // Handle GPS request from homepage.

    if (params.get("gps") === "1") {

        useGPS();
    }


    /* =====================================
       REFRESH AVAILABILITY EVERY MINUTE
    ===================================== */

    setInterval(() => {

        if (!document.hidden && !dialog.open) {

            render();
        }

    }, 60000);

}
