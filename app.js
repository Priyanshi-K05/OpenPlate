
"use strict";

/* =========================================
   OPENPLATE — SHARED WEBSITE FUNCTIONALITY
========================================= */

function refreshIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

const $ = id => document.getElementById(id);

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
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
   SAMPLE RESOURCE DATABASE

   All resource names, coordinates,
   schedules and attributes are fictional.
   No contact details, identification
   requirements or "what to bring" details
   are listed, so the interface shows
   "Contact provider to confirm" instead.

   Hours use 24-hour format.
   All resources are in the Cincinnati
   demonstration area.
========================================= */

const RESOURCES = [
    {
        id: 1,
        name: "Community Table",
        type: "meal",
        lat: 39.1305,
        lon: -84.516,
        neighborhood: "Clifton",
        days: ["Monday", "Wednesday", "Friday"],
        start: "11:00",
        end: "14:00",
        free: true,
        walkin: true,
        accessible: true,
        diets: ["Vegetarian", "Vegan"],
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
        days: ["Tuesday", "Thursday"],
        start: "10:00",
        end: "15:00",
        free: true,
        walkin: false,
        accessible: true,
        diets: ["Vegetarian", "Gluten-free"],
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
        days: ["Saturday", "Sunday"],
        start: "16:00",
        end: "19:00",
        free: true,
        walkin: true,
        accessible: true,
        diets: ["Vegetarian", "Halal"],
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
        days: ["Monday", "Saturday"],
        start: "09:00",
        end: "13:00",
        free: false,
        walkin: true,
        accessible: false,
        diets: ["Vegetarian", "Vegan", "Gluten-free"],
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
        days: ["Wednesday", "Friday"],
        start: "11:00",
        end: "16:00",
        free: true,
        walkin: true,
        accessible: true,
        diets: ["Vegetarian", "Vegan", "Halal"],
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
        days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        start: "09:00",
        end: "17:00",
        free: true,
        walkin: true,
        accessible: true,
        diets: ["Vegetarian", "Vegan", "Gluten-free", "Halal"],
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
        days: ["Tuesday", "Thursday", "Saturday"],
        start: "12:00",
        end: "18:00",
        free: true,
        walkin: false,
        accessible: true,
        diets: ["Vegetarian", "Vegan"],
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
        days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        start: "08:00",
        end: "20:00",
        free: false,
        walkin: true,
        accessible: true,
        diets: ["Vegetarian", "Gluten-free"],
        description:
            "A demonstration community dining space offering affordable meals throughout the week."
    }
];

const findResource = id =>
    RESOURCES.find(resource => resource.id === Number(id)) || null;

const DAYS = [
    "Monday", "Tuesday", "Wednesday", "Thursday",
    "Friday", "Saturday", "Sunday"
];

const UNCONFIRMED = "Contact provider to confirm";


/* =========================================
   TIME AND AVAILABILITY
   (Demo schedules use Cincinnati local time.)
========================================= */

function getLocalTime() {

    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        weekday: "long",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
    }).formatToParts(new Date());

    const values = Object.fromEntries(
        parts
            .filter(part => part.type !== "literal")
            .map(part => [part.type, part.value])
    );

    return {
        day: values.weekday,
        minutes: Number(values.hour) * 60 + Number(values.minute)
    };
}

function timeToMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
}

function formatTime(time) {
    const [hours, minutes] = time.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    const displayHour = hours % 12 || 12;
    return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

function hasSchedule(resource) {
    return Array.isArray(resource.days) &&
        resource.days.length > 0 &&
        Boolean(resource.start) &&
        Boolean(resource.end);
}

function formatHours(resource) {
    return hasSchedule(resource)
        ? `${formatTime(resource.start)} – ${formatTime(resource.end)}`
        : UNCONFIRMED;
}

function shortDays(resource) {
    if (!hasSchedule(resource)) {
        return "";
    }
    if (resource.days.length === 7) {
        return "Every day";
    }
    return resource.days.map(day => day.slice(0, 3)).join(", ");
}

function isOpenToday(resource, clock = getLocalTime()) {
    return hasSchedule(resource) && resource.days.includes(clock.day);
}

function isOpenNow(resource, clock = getLocalTime()) {

    if (!isOpenToday(resource, clock)) {
        return false;
    }

    return clock.minutes >= timeToMinutes(resource.start) &&
           clock.minutes < timeToMinutes(resource.end);
}

// Finds the next listed opening, starting from "now".
function nextOpening(resource, clock = getLocalTime()) {

    if (!hasSchedule(resource)) {
        return null;
    }

    const todayIndex = DAYS.indexOf(clock.day);
    const start = timeToMinutes(resource.start);
    const end = timeToMinutes(resource.end);

    for (let offset = 0; offset <= 7; offset++) {

        const day = DAYS[(todayIndex + offset) % 7];

        if (!resource.days.includes(day)) {
            continue;
        }

        if (offset === 0) {

            if (clock.minutes < start) {
                return { offset, day, sortKey: start };
            }

            if (clock.minutes < end) {
                return { offset, day, sortKey: clock.minutes, openNow: true };
            }

            continue;
        }

        return { offset, day, sortKey: offset * 1440 + start };
    }

    return null;
}

function describeOpening(resource, next) {

    if (!next) {
        return UNCONFIRMED;
    }

    if (next.openNow) {
        return `Open now until ${formatTime(resource.end)}`;
    }

    const when =
        next.offset === 0 ? "Today" :
        next.offset === 1 ? "Tomorrow" :
        next.offset === 7 ? `Next ${next.day}` :
        next.day;

    return `${when} at ${formatTime(resource.start)}`;
}

// Status uses text + icon, never color alone.
function statusInfo(resource, clock = getLocalTime()) {

    if (!hasSchedule(resource)) {
        return {
            state: "unknown",
            icon: "circle-help",
            label: `Hours unknown · ${UNCONFIRMED}`
        };
    }

    if (isOpenNow(resource, clock)) {
        return {
            state: "open",
            icon: "circle-check",
            label: `Open now · until ${formatTime(resource.end)}`
        };
    }

    const next = nextOpening(resource, clock);

    if (next && next.offset === 0) {
        return {
            state: "later",
            icon: "clock",
            label: `Opens today at ${formatTime(resource.start)}`
        };
    }

    const opening = describeOpening(resource, next);

    return {
        state: "closed",
        icon: "circle-minus",
        label: `Closed now · Opens ${opening.charAt(0).toLowerCase()}${opening.slice(1)}`
    };
}

function typeLabel(type) {
    return type === "meal" ? "Prepared meals" : "Groceries";
}

function typeIcon(type) {
    return type === "meal" ? "soup" : "shopping-basket";
}


/* =========================================
   CALENDAR DATE HELPERS
   (Planner dates use the browser's local date.)
========================================= */

const pad = number => String(number).padStart(2, "0");

function toISODate(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseISODate(value) {

    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");

    if (!match) {
        return null;
    }

    const [year, month, day] = match.slice(1).map(Number);
    const date = new Date(year, month - 1, day);

    return date.getFullYear() === year &&
           date.getMonth() === month - 1 &&
           date.getDate() === day
        ? date
        : null;
}

function addDays(date, days) {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + days);
    return copy;
}

function startOfWeek(date) {
    const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    copy.setDate(copy.getDate() - ((copy.getDay() + 6) % 7));
    return copy;
}

const weekdayName = date => DAYS[(date.getDay() + 6) % 7];
const todayISO = () => toISODate(new Date());

const formatDateLong = date =>
    date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

const formatDateShort = date =>
    date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });


/* =========================================
   SAFE LOCAL STORAGE
========================================= */

const storage = {

    readRaw(key) {
        try {
            return { ok: true, value: localStorage.getItem(key) };
        } catch {
            return { ok: false, value: null };
        }
    },

    write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch {
            showToast(
                "We couldn't save this on your device. Your browser may be blocking storage or may be full.",
                { kind: "error" }
            );
            return false;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch {
            return false;
        }
    }
};


/* =========================================
   SAVED RESOURCES (favorites)
========================================= */

const SavedResources = {

    key: "openplate.savedResources.v1",

    ids() {

        const { value } = storage.readRaw(this.key);

        if (!value) {
            return [];
        }

        try {
            const parsed = JSON.parse(value);

            return Array.isArray(parsed)
                ? [...new Set(parsed.filter(id => findResource(id)))]
                : [];
        } catch {
            return [];
        }
    },

    has(id) {
        return this.ids().includes(Number(id));
    },

    // Returns the new saved state.
    toggle(id) {

        id = Number(id);

        const ids = this.ids();
        const wasSaved = ids.includes(id);

        const next = wasSaved
            ? ids.filter(item => item !== id)
            : [...ids, id];

        return storage.write(this.key, next) ? !wasSaved : wasSaved;
    },

    clear() {
        return storage.remove(this.key);
    }
};


/* =========================================
   MEAL PLAN STORE
========================================= */

const SLOTS = [
    { id: "breakfast", label: "Breakfast", icon: "sunrise", meal: true },
    { id: "lunch", label: "Lunch", icon: "sun", meal: true },
    { id: "dinner", label: "Dinner", icon: "moon", meal: true },
    { id: "grocery", label: "Groceries & pantry", icon: "shopping-basket", meal: false }
];

const slotById = id => SLOTS.find(slot => slot.id === id) || SLOTS[0];

function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }
    return `entry-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeEntry(entry) {

    if (!entry || typeof entry !== "object") {
        return null;
    }

    if (typeof entry.id !== "string" || !entry.id ||
        !parseISODate(entry.date) ||
        !SLOTS.some(slot => slot.id === entry.slot)) {
        return null;
    }

    const text = (value, max) =>
        typeof value === "string" ? value.trim().slice(0, max) : "";

    const resourceId =
        findResource(entry.resourceId) ? Number(entry.resourceId) : null;

    return {
        id: entry.id,
        date: entry.date,
        slot: entry.slot,
        title: text(entry.title, 120),
        time: /^\d{2}:\d{2}$/.test(entry.time || "") ? entry.time : "",
        location: text(entry.location, 160),
        notes: text(entry.notes, 300),
        source: resourceId || entry.source === "provider" ? "provider" : "home",
        resourceId,
        completed: entry.completed === true,
        createdAt: text(entry.createdAt, 40)
    };
}

const MealPlan = {

    key: "openplate.mealPlan.v1",

    // True when stored data existed but could not be fully read.
    loadProblem: false,

    all() {

        this.loadProblem = false;

        const { ok, value } = storage.readRaw(this.key);

        if (!ok) {
            this.loadProblem = true;
            return [];
        }

        if (value === null) {
            return [];
        }

        try {
            const parsed = JSON.parse(value);

            if (!parsed || !Array.isArray(parsed.entries)) {
                this.loadProblem = true;
                return [];
            }

            const entries = parsed.entries.map(normalizeEntry).filter(Boolean);

            if (entries.length !== parsed.entries.length) {
                this.loadProblem = true;
            }

            return entries;

        } catch {
            this.loadProblem = true;
            return [];
        }
    },

    saveAll(entries) {
        return storage.write(this.key, { version: 1, entries });
    },

    add(data) {

        const entry = normalizeEntry({
            ...data,
            id: createId(),
            completed: false,
            createdAt: new Date().toISOString()
        });

        if (!entry) {
            return null;
        }

        const entries = this.all();
        entries.push(entry);

        return this.saveAll(entries) ? entry : null;
    },

    update(id, changes) {

        const entries = this.all();
        const index = entries.findIndex(entry => entry.id === id);

        if (index === -1) {
            return null;
        }

        const updated = normalizeEntry({ ...entries[index], ...changes, id });

        if (!updated) {
            return null;
        }

        entries[index] = updated;

        return this.saveAll(entries) ? updated : null;
    },

    remove(id) {

        const entries = this.all();
        const removed = entries.find(entry => entry.id === id);

        if (!removed) {
            return null;
        }

        return this.saveAll(entries.filter(entry => entry.id !== id))
            ? removed
            : null;
    },

    restore(restoredEntries) {

        const existing = this.all();
        const ids = new Set(existing.map(entry => entry.id));

        return this.saveAll([
            ...existing,
            ...restoredEntries.filter(entry => !ids.has(entry.id))
        ]);
    },

    clearAll() {
        return storage.remove(this.key);
    }
};


/* =========================================
   TOAST CONFIRMATION MESSAGES
========================================= */

let toastTimer = null;

function ensureToastRegion() {

    let region = $("toast-region");

    if (!region) {
        region = document.createElement("div");
        region.id = "toast-region";
        region.className = "toast-region";
        region.setAttribute("role", "status");
        region.setAttribute("aria-live", "polite");
        document.body.append(region);
    }

    return region;
}

/*
   action: { label, href } or { label, onClick }
*/
function showToast(message, { kind = "success", action = null, duration = 7000 } = {}) {

    const region = ensureToastRegion();

    clearTimeout(toastTimer);

    const icon = kind === "error" ? "circle-alert" : "circle-check";

    region.innerHTML = `
        <div class="toast toast-${kind}">
            <i data-lucide="${icon}"></i>
            <span>${escapeHTML(message)}</span>
            ${action
                ? action.href
                    ? `<a class="toast-action" href="${escapeHTML(action.href)}">${escapeHTML(action.label)}</a>`
                    : `<button type="button" class="toast-action">${escapeHTML(action.label)}</button>`
                : ""}
            <button type="button" class="toast-close" aria-label="Dismiss message">
                <i data-lucide="x"></i>
            </button>
        </div>
    `;

    const actionButton = region.querySelector("button.toast-action");

    if (actionButton && action.onClick) {
        actionButton.addEventListener("click", () => {
            region.innerHTML = "";
            action.onClick();
        });
    }

    region.querySelector(".toast-close").addEventListener("click", () => {
        region.innerHTML = "";
    });

    refreshIcons();

    toastTimer = setTimeout(() => {
        // Keep the message if the user is interacting with it.
        if (!region.contains(document.activeElement)) {
            region.innerHTML = "";
        }
    }, action ? duration + 4000 : duration);
}


/* =========================================
   ACCESSIBLE DIALOG HELPERS
   Native <dialog> provides focus trapping
   and Escape support. These helpers add
   backdrop-click closing and return focus
   to the control that opened the dialog.
========================================= */

function describeFocusTarget(element) {

    if (!element || element === document.body) {
        return null;
    }

    return {
        element,
        action: element.dataset?.action || null,
        id: element.dataset?.id || null
    };
}

function restoreFocus(target) {

    if (!target) {
        return;
    }

    if (target.element && target.element.isConnected) {
        target.element.focus();
        return;
    }

    if (target.action) {

        const selector = target.id
            ? `[data-action="${target.action}"][data-id="${target.id}"]`
            : `[data-action="${target.action}"]`;

        const replacement = document.querySelector(selector);

        if (replacement) {
            replacement.focus();
        }
    }
}

function openModal(dialog, returnTarget = describeFocusTarget(document.activeElement)) {

    dialog._returnTarget = returnTarget;

    if (!dialog._helpersBound) {

        dialog._helpersBound = true;

        dialog.addEventListener("close", () => {
            const target = dialog._returnTarget;
            dialog._returnTarget = null;
            restoreFocus(target);
        });

        dialog.addEventListener("click", event => {

            if (event.target.closest("[data-close]")) {
                dialog.close();
                return;
            }

            if (event.target !== dialog) {
                return;
            }

            const bounds = dialog.getBoundingClientRect();

            const outside =
                event.clientX < bounds.left ||
                event.clientX > bounds.right ||
                event.clientY < bounds.top ||
                event.clientY > bounds.bottom;

            if (outside) {
                dialog.close();
            }
        });
    }

    if (!dialog.open) {
        dialog.showModal();
    }
}

// Close one dialog and pass its return-focus target to the next.
function handOffModal(fromDialog) {
    const target = fromDialog._returnTarget;
    fromDialog._returnTarget = null;
    fromDialog.close();
    return target;
}

function confirmAction({ title, message, confirmLabel = "Confirm" }) {

    let dialog = $("confirm-dialog");

    if (!dialog) {

        dialog = document.createElement("dialog");
        dialog.id = "confirm-dialog";
        dialog.className = "resource-dialog confirm-dialog";
        dialog.setAttribute("aria-labelledby", "confirm-title");
        dialog.setAttribute("aria-describedby", "confirm-message");

        dialog.innerHTML = `
            <form method="dialog">
                <h2 id="confirm-title"></h2>
                <p id="confirm-message"></p>
                <div class="dialog-actions">
                    <button class="button button-outline" value="cancel" autofocus>
                        Cancel
                    </button>
                    <button class="button button-danger" value="confirm" id="confirm-ok">
                        <i data-lucide="trash-2"></i>
                        <span id="confirm-label"></span>
                    </button>
                </div>
            </form>
        `;

        document.body.append(dialog);
    }

    $("confirm-title").textContent = title;
    $("confirm-message").textContent = message;
    $("confirm-label").textContent = confirmLabel;
    dialog.returnValue = "";

    refreshIcons();
    openModal(dialog);

    return new Promise(resolve => {
        dialog.addEventListener("close", () => {
            resolve(dialog.returnValue === "confirm");
        }, { once: true });
    });
}

// Keeps keyboard focus on the same control after a re-render.
function captureFocus() {
    const active = document.activeElement;
    return active && active.dataset && active.dataset.action
        ? { action: active.dataset.action, id: active.dataset.id || null }
        : null;
}

function restoreCapturedFocus(captured, fallback = null) {

    if (!captured) {
        return;
    }

    const selector = captured.id
        ? `[data-action="${captured.action}"][data-id="${captured.id}"]`
        : `[data-action="${captured.action}"]`;

    const element = document.querySelector(selector) || fallback;

    if (element) {
        element.focus({ preventScroll: true });
    }
}


/* =========================================
   ADD-TO-PLAN DIALOG
   Shared by the food finder and the planner.
========================================= */

function suggestSlot(resource) {

    if (resource.type === "grocery") {
        return "grocery";
    }

    const start = timeToMinutes(resource.start);

    if (start < 10 * 60 + 30) {
        return "breakfast";
    }

    return start < 15 * 60 ? "lunch" : "dinner";
}

// The next calendar date on which a resource is listed as open.
function nextOpeningDateISO(resource) {

    const next = nextOpening(resource);

    return toISODate(addDays(new Date(), next ? next.offset : 0));
}

function scheduleWarnings(resource, dateISO, time) {

    if (!resource) {
        return [];
    }

    if (!hasSchedule(resource)) {
        return [`No hours are listed for this resource. ${UNCONFIRMED}.`];
    }

    const date = parseISODate(dateISO);

    if (!date) {
        return [];
    }

    const day = weekdayName(date);

    if (!resource.days.includes(day)) {
        return [
            `${resource.name} isn't listed as open on ${day}s. Listed days: ${resource.days.join(", ")}.`
        ];
    }

    if (time) {

        const minutes = timeToMinutes(time);

        if (minutes < timeToMinutes(resource.start) ||
            minutes >= timeToMinutes(resource.end)) {

            return [
                `${formatTime(time)} is outside the listed hours (${formatHours(resource)}).`
            ];
        }
    }

    return [];
}

function ensurePlanDialog() {

    let dialog = $("plan-dialog");

    if (dialog) {
        return dialog;
    }

    dialog = document.createElement("dialog");
    dialog.id = "plan-dialog";
    dialog.className = "resource-dialog plan-dialog";
    dialog.setAttribute("aria-labelledby", "plan-dialog-title");

    dialog.innerHTML = `
        <button type="button"
                class="icon-button dialog-close"
                data-close
                aria-label="Close without saving">
            <i data-lucide="x"></i>
        </button>

        <h2 id="plan-dialog-title">Add to your meal plan</h2>

        <div id="plan-resource" class="plan-resource" hidden></div>

        <form id="plan-form" novalidate>

            <div class="form-grid">

                <div class="form-field">
                    <label for="plan-date">
                        Date <span class="field-hint">(required)</span>
                    </label>
                    <input type="date" id="plan-date" required
                           aria-describedby="plan-error">
                </div>

                <div class="form-field">
                    <label for="plan-slot">Meal or visit</label>
                    <select id="plan-slot">
                        ${SLOTS.map(slot =>
                            `<option value="${slot.id}">${slot.meal ? slot.label : "Grocery / pantry visit"}</option>`
                        ).join("")}
                    </select>
                </div>

                <div class="form-field">
                    <label for="plan-time">
                        Time <span class="field-hint">(optional)</span>
                    </label>
                    <input type="time" id="plan-time">
                </div>

            </div>

            <fieldset class="form-field source-field" id="plan-source-field">
                <legend>Where is this food from?</legend>
                <label class="check-option">
                    <input type="radio" name="plan-source" value="home" checked>
                    <i data-lucide="house"></i>
                    At home or my own food
                </label>
                <label class="check-option">
                    <input type="radio" name="plan-source" value="provider">
                    <i data-lucide="hand-heart"></i>
                    A food provider or community program
                </label>
            </fieldset>

            <div class="form-field">
                <label for="plan-title">
                    Meal or visit name <span class="field-hint">(optional)</span>
                </label>
                <input type="text" id="plan-title" maxlength="120"
                       placeholder="e.g. Oatmeal, community lunch, pantry visit">
            </div>

            <div class="form-field">
                <label for="plan-location">
                    Location or food source <span class="field-hint">(optional)</span>
                </label>
                <input type="text" id="plan-location" maxlength="160"
                       placeholder="e.g. Home, neighborhood pantry">
            </div>

            <div class="form-field">
                <label for="plan-notes">
                    Notes <span class="field-hint">(optional)</span>
                </label>
                <textarea id="plan-notes" rows="2" maxlength="300"
                          placeholder="e.g. Bring reusable bags"></textarea>
            </div>

            <div id="plan-warning" class="form-warning" aria-live="polite"></div>

            <p id="plan-error" class="form-error" role="alert"></p>

            <p class="form-privacy">
                <i data-lucide="lock"></i>
                Saved only in this browser on this device.
            </p>

            <div class="dialog-actions">
                <button type="button" class="button button-outline" data-close>
                    Cancel
                </button>
                <button type="submit" class="button">
                    <i data-lucide="calendar-plus"></i>
                    <span id="plan-submit-label">Save to plan</span>
                </button>
            </div>

        </form>
    `;

    document.body.append(dialog);

    const form = $("plan-form");

    const currentResource = () => findResource(dialog.dataset.resourceId);

    const updateWarnings = () => {

        const warnings = scheduleWarnings(
            currentResource(),
            $("plan-date").value,
            $("plan-time").value
        );

        $("plan-warning").innerHTML = warnings.length
            ? `<p><i data-lucide="triangle-alert"></i>
                   <span><strong>Heads up:</strong> ${escapeHTML(warnings.join(" "))}
                   You can still save this plan.</span></p>`
            : "";

        refreshIcons();
    };

    $("plan-date").addEventListener("input", () => {
        $("plan-date").removeAttribute("aria-invalid");
        $("plan-error").textContent = "";
        updateWarnings();
    });

    $("plan-time").addEventListener("input", updateWarnings);

    form.addEventListener("change", event => {

        if (event.target.name === "plan-source") {
            form.dataset.sourceTouched = "true";
        }

        // Grocery collection is usually a visit somewhere.
        if (event.target.id === "plan-slot" &&
            event.target.value === "grocery" &&
            form.dataset.sourceTouched !== "true") {
            form.querySelector('[name="plan-source"][value="provider"]').checked = true;
        }
    });

    form.addEventListener("submit", event => {

        event.preventDefault();

        const date = $("plan-date").value;

        if (!parseISODate(date)) {
            $("plan-date").setAttribute("aria-invalid", "true");
            $("plan-error").textContent = "Please choose a date for this plan.";
            $("plan-date").focus();
            return;
        }

        const resource = currentResource();

        const data = {
            date,
            slot: $("plan-slot").value,
            time: $("plan-time").value,
            title: $("plan-title").value,
            location: $("plan-location").value,
            notes: $("plan-notes").value,
            resourceId: resource ? resource.id : null,
            source: resource
                ? "provider"
                : form.querySelector('[name="plan-source"]:checked').value
        };

        const editingId = dialog.dataset.entryId;

        const saved = editingId
            ? MealPlan.update(editingId, data)
            : MealPlan.add(data);

        if (!saved) {
            return;
        }

        const onSaved = dialog._onSaved;
        dialog.close();

        const onPlanner = Boolean($("planner"));
        const savedDate = parseISODate(saved.date);

        showToast(
            editingId
                ? "Your plan has been updated."
                : `Added to your plan for ${formatDateLong(savedDate)}.`,
            {
                action: onPlanner
                    ? null
                    : {
                        label: "View plan",
                        href: `planner.html?week=${toISODate(startOfWeek(savedDate))}`
                    }
            }
        );

        if (onSaved) {
            onSaved(saved);
        }
    });

    dialog._updateWarnings = updateWarnings;

    return dialog;
}

function openPlanDialog({
    entry = null,
    resource = null,
    defaults = {},
    returnTarget = describeFocusTarget(document.activeElement),
    onSaved = null
} = {}) {

    const dialog = ensurePlanDialog();
    const form = $("plan-form");

    form.reset();
    delete form.dataset.sourceTouched;
    $("plan-error").textContent = "";
    $("plan-date").removeAttribute("aria-invalid");

    if (entry && entry.resourceId) {
        resource = findResource(entry.resourceId);
    }

    dialog.dataset.entryId = entry ? entry.id : "";
    dialog.dataset.resourceId = resource ? String(resource.id) : "";
    dialog._onSaved = onSaved;

    $("plan-dialog-title").textContent =
        entry ? "Edit your plan" :
        resource ? "Add to your meal plan" :
        "Add a meal or visit";

    $("plan-submit-label").textContent = entry ? "Save changes" : "Save to plan";

    const panel = $("plan-resource");

    if (resource) {

        panel.hidden = false;

        panel.innerHTML = `
            <div class="plan-resource-head">
                <span class="resource-type type-${resource.type}">
                    <i data-lucide="${typeIcon(resource.type)}"></i>
                    ${typeLabel(resource.type)}
                </span>
                <span class="demo-badge">
                    <i data-lucide="info"></i>
                    Demo resource
                </span>
            </div>
            <strong>${escapeHTML(resource.name)}</strong>
            <p>
                <i data-lucide="calendar-days"></i>
                <span>
                    Listed schedule (fictional):
                    ${escapeHTML(hasSchedule(resource) ? resource.days.join(", ") : UNCONFIRMED)}
                    · ${formatHours(resource)}
                </span>
            </p>
            <p class="plan-resource-note">
                Adding this to your plan doesn't reserve a spot or
                guarantee food will be available. Always confirm with
                the provider.
            </p>
        `;

        $("plan-source-field").hidden = true;

    } else {

        panel.hidden = true;
        panel.innerHTML = "";
        $("plan-source-field").hidden = false;
    }

    const values = entry || {
        date: defaults.date || (resource ? nextOpeningDateISO(resource) : todayISO()),
        slot: defaults.slot || (resource ? suggestSlot(resource) : "breakfast"),
        time: defaults.time ?? (resource && hasSchedule(resource) ? resource.start : ""),
        title: resource ? resource.name : "",
        location: resource ? `${resource.neighborhood} (Cincinnati demo area)` : "",
        notes: "",
        source: resource || defaults.slot === "grocery" ? "provider" : "home"
    };

    $("plan-date").value = values.date;
    $("plan-slot").value = values.slot;
    $("plan-time").value = values.time || "";
    $("plan-title").value = values.title || "";
    $("plan-location").value = values.location || "";
    $("plan-notes").value = values.notes || "";

    const sourceInput =
        form.querySelector(`[name="plan-source"][value="${values.source}"]`);

    if (sourceInput) {
        sourceInput.checked = true;
    }

    dialog._updateWarnings();
    refreshIcons();
    openModal(dialog, returnTarget);
}


/* =========================================
   PAGE INITIALIZATION
========================================= */

ensureToastRegion();

if ($("map")) {
    initializeFinder();
}

if ($("support-guide")) {
    initializeSupportGuide();
}


/* =========================================
   FOOD FINDER
========================================= */

function initializeFinder() {

    const DEFAULT_CENTER = [39.131, -84.515];
    const DEFAULT_RADIUS = 10;
    const MAX_RADIUS = 25;

    let center = [...DEFAULT_CENTER];

    let map = null;
    let markerLayer = null;
    let originMarker = null;

    let currentResults = [];
    let mapResults = [];
    let selectedResource = null;

    let requestVersion = 0;

    // "I need food today" mode
    let immediateMode = false;

    // "all" or "saved"
    let resultsView = "all";

    // Optional date/slot handed over from the planner.
    let planDefaults = {};

    let activeChips = [];

    const markers = new Map();

    const filters = $("filters");
    const results = $("results");
    const dialog = $("resource-dialog");
    const layout = $("finder-layout");

    const mobileQuery = window.matchMedia("(max-width: 650px)");


    /* =====================================
       INITIALIZE LEAFLET MAP
    ===================================== */

    if (window.L) {

        map = L.map("map", {
            zoomControl: false,
            scrollWheelZoom: true
        }).setView(center, 12);

        L.tileLayer(
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                maxZoom: 19,
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }
        ).addTo(map);

        L.control.zoom({ position: "bottomright" }).addTo(map);

        markerLayer = L.layerGroup().addTo(map);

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
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" stroke-width="2"
                 stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 11h18a9 9 0 0 1-18 0Z"/>
                <path d="M8 3v4M12 2v5M16 3v4"/>
                <path d="M9 21h6"/>
            </svg>
        `;

        const grocerySvg = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" stroke-width="2"
                 stroke-linecap="round" stroke-linejoin="round">
                <path d="m5 11 4-7M19 11l-4-7"/>
                <path d="M3 11h18l-2 9H5z"/>
                <path d="M9 14v3M15 14v3"/>
            </svg>
        `;

        return L.divIcon({
            className: "custom-marker",
            html: `<div class="map-pin ${type}">${type === "meal" ? mealSvg : grocerySvg}</div>`,
            iconSize: [34, 40],
            iconAnchor: [17, 34],
            popupAnchor: [0, -35]
        });
    }


    /* =====================================
       HAVERSINE DISTANCE CALCULATION
    ===================================== */

    function distance(a, b) {

        const radians = value => value * Math.PI / 180;

        const latitudeDifference = radians(b[0] - a[0]);
        const longitudeDifference = radians(b[1] - a[1]);

        const calculation =
            Math.sin(latitudeDifference / 2) ** 2 +
            Math.cos(radians(a[0])) *
            Math.cos(radians(b[0])) *
            Math.sin(longitudeDifference / 2) ** 2;

        return 3958.8 * 2 * Math.asin(Math.sqrt(Math.min(1, calculation)));
    }

    const withDistance = resource => ({
        ...resource,
        dist: distance(center, [resource.lat, resource.lon])
    });

    const byDistance = (a, b) => a.dist - b.dist;


    /* =====================================
       READ AND APPLY FILTERS
    ===================================== */

    function readFilters() {

        const checkedValues = name => [
            ...document.querySelectorAll(`[name="${name}"]:checked`)
        ].map(input => input.value);

        return {
            types: checkedValues("type"),
            diets: checkedValues("diet"),
            day: $("day").value,
            radius: Number($("radius").value),
            today: $("today").checked,
            now: $("now").checked,
            free: $("free").checked,
            walkin: $("walkin").checked,
            accessible: $("accessible").checked
        };
    }

    // "ignore" lists filters to leave out, used for clearly
    // labelled alternative results only.
    function matchesFilters(resource, f, clock, ignore = []) {

        const use = key => !ignore.includes(key);

        if (use("types") && f.types.length && !f.types.includes(resource.type)) return false;
        if (use("diets") && !f.diets.every(diet => resource.diets.includes(diet))) return false;
        if (use("day") && f.day && !resource.days.includes(f.day)) return false;
        if (use("today") && f.today && !isOpenToday(resource, clock)) return false;
        if (use("now") && f.now && !isOpenNow(resource, clock)) return false;
        if (use("free") && f.free && !resource.free) return false;
        if (use("walkin") && f.walkin && !resource.walkin) return false;
        if (use("accessible") && f.accessible && !resource.accessible) return false;
        if (use("radius") && resource.dist > f.radius) return false;

        return true;
    }

    function getFilteredResources(f = readFilters(), clock = getLocalTime()) {
        return RESOURCES
            .map(withDistance)
            .filter(resource => matchesFilters(resource, f, clock))
            .sort(byDistance);
    }

    const immediatePrefsIntact = f =>
        f.now && f.free && f.walkin &&
        f.types.length === 1 && f.types[0] === "meal";

    function applyImmediateMode() {

        immediateMode = true;
        resultsView = "all";

        document.querySelectorAll('[name="type"]').forEach(input => {
            input.checked = input.value === "meal";
        });

        $("now").checked = true;
        $("today").checked = false;
        $("day").value = "";
        $("free").checked = true;
        $("walkin").checked = true;
    }

    function exitImmediateMode() {

        immediateMode = false;

        document.querySelectorAll('[name="type"]').forEach(input => {
            input.checked = false;
        });

        $("now").checked = false;
        $("free").checked = false;
        $("walkin").checked = false;
    }


    /* =====================================
       ACTIVE FILTER CHIPS
    ===================================== */

    function buildChips(f) {

        const chips = [];

        const uncheck = selector => () => {
            const input = document.querySelector(selector);
            if (input) input.checked = false;
        };

        f.types.forEach(type => chips.push({
            label: type === "meal" ? "Prepared meals" : "Groceries / pantry",
            clear: uncheck(`[name="type"][value="${type}"]`)
        }));

        if (f.now) chips.push({ label: "Open now", clear: uncheck("#now") });
        if (f.today) chips.push({ label: "Open today", clear: uncheck("#today") });
        if (f.day) chips.push({ label: `Open ${f.day}`, clear: () => { $("day").value = ""; } });
        if (f.free) chips.push({ label: "Free only", clear: uncheck("#free") });
        if (f.walkin) chips.push({ label: "No appointment needed", clear: uncheck("#walkin") });
        if (f.accessible) chips.push({ label: "Wheelchair accessible", clear: uncheck("#accessible") });

        f.diets.forEach(diet => chips.push({
            label: `${diet} options`,
            clear: uncheck(`[name="diet"][value="${diet}"]`)
        }));

        if (f.radius !== DEFAULT_RADIUS) {
            chips.push({
                label: `Within ${f.radius} mi`,
                clear: () => { $("radius").value = DEFAULT_RADIUS; }
            });
        }

        return chips;
    }

    function renderChips(f) {

        const container = $("active-filters");

        activeChips = resultsView === "all" ? buildChips(f) : [];

        if (!activeChips.length) {
            container.hidden = true;
            container.innerHTML = "";
            return;
        }

        container.hidden = false;

        container.innerHTML = `
            <p class="visually-hidden" id="chips-label">Active filters</p>
            <ul class="chip-list" aria-labelledby="chips-label">
                ${activeChips.map((chip, index) => `
                    <li>
                        <button type="button"
                                class="active-chip"
                                data-chip="${index}"
                                aria-label="Remove filter: ${escapeHTML(chip.label)}">
                            ${escapeHTML(chip.label)}
                            <i data-lucide="x"></i>
                        </button>
                    </li>
                `).join("")}
            </ul>
            <button type="button" class="text-button" data-chip="all">
                Clear all filters
            </button>
        `;
    }

    $("active-filters").addEventListener("click", event => {

        const button = event.target.closest("[data-chip]");

        if (!button) {
            return;
        }

        if (button.dataset.chip === "all") {
            filters.reset();
            showToast("All filters cleared.");
            $("count").focus();
            return;
        }

        const index = Number(button.dataset.chip);
        const chip = activeChips[index];

        if (!chip) {
            return;
        }

        chip.clear();
        render();

        // Move focus to a sensible neighbor after removal.
        const remaining = $("active-filters").querySelectorAll(".active-chip");
        const next = remaining[Math.min(index, remaining.length - 1)];

        (next || $("count")).focus();
    });


    /* =====================================
       RESOURCE CARD HTML
    ===================================== */

    function createResourceCard(resource, { alternative = "", showPlan = false } = {}) {

        const clock = getLocalTime();
        const status = statusInfo(resource, clock);
        const saved = SavedResources.has(resource.id);

        return `
            <article class="resource-card
                        ${selectedResource === resource.id ? "selected" : ""}
                        ${alternative ? "is-alternative" : ""}"
                     id="resource-${resource.id}">

                ${alternative
                    ? `<p class="alternative-label">
                           <i data-lucide="info"></i>
                           <span>${escapeHTML(alternative)}</span>
                       </p>`
                    : ""}

                <div class="resource-top">

                    <span class="resource-type type-${resource.type}">
                        <i data-lucide="${typeIcon(resource.type)}"></i>
                        ${typeLabel(resource.type)}
                    </span>

                    <span class="resource-top-right">

                        <span class="resource-distance">
                            ${resource.dist.toFixed(1)} mi
                        </span>

                        <button type="button"
                                class="save-button ${saved ? "is-saved" : ""}"
                                data-action="save"
                                data-id="${resource.id}"
                                aria-pressed="${saved}"
                                aria-label="Save ${escapeHTML(resource.name)}"
                                title="${saved ? "Saved — select to remove" : "Save this resource"}">
                            <i data-lucide="${saved ? "bookmark-check" : "bookmark"}"></i>
                        </button>

                    </span>

                </div>

                <h3>${escapeHTML(resource.name)}</h3>

                <div class="resource-meta">
                    <i data-lucide="map-pin"></i>
                    <span>${escapeHTML(resource.neighborhood)}</span>
                </div>

                <div class="resource-meta">
                    <i data-lucide="clock"></i>
                    <span>${shortDays(resource)} · ${formatHours(resource)}</span>
                </div>

                <div class="resource-meta">
                    <i data-lucide="wallet"></i>
                    <span>
                        ${resource.free ? "Free" : "Low cost"}
                        ·
                        ${resource.walkin ? "Walk-ins welcome" : "Appointment required"}
                    </span>
                </div>

                <span class="availability status-${status.state}">
                    <i data-lucide="${status.icon}"></i>
                    ${status.label}
                    <span class="demo-tag">(demo)</span>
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

                    ${showPlan
                        ? `<button type="button"
                                   class="button button-outline span-2"
                                   data-action="plan"
                                   data-id="${resource.id}">
                               <i data-lucide="calendar-plus"></i>
                               Add to meal plan
                           </button>`
                        : ""}

                </div>

            </article>
        `;
    }


    /* =====================================
       EMPTY STATE WITH ALTERNATIVES
       Alternatives never silently relax
       filters: each one is labelled with
       what is different.
    ===================================== */

    function renderEmptyState(f, clock) {

        const pool = RESOURCES.map(withDistance);

        // Matches everything except "open now", opening later today.
        const later = f.now
            ? pool
                .filter(r =>
                    matchesFilters(r, f, clock, ["now", "today"]) &&
                    isOpenToday(r, clock) &&
                    timeToMinutes(r.start) > clock.minutes)
                .sort(byDistance)
                .slice(0, 3)
            : [];

        const laterIds = new Set(later.map(r => r.id));

        // Next scheduled opening, ignoring time-of-day filters.
        const upcoming = pool
            .filter(r =>
                !laterIds.has(r.id) &&
                matchesFilters(r, f, clock, ["now", "today", "day"]))
            .map(r => ({ resource: r, next: nextOpening(r, clock) }))
            .filter(item => item.next && !item.next.openNow)
            .sort((a, b) =>
                a.next.sortKey - b.next.sortKey ||
                a.resource.dist - b.resource.dist)
            .slice(0, 2);

        const widerCount = f.radius < MAX_RADIUS
            ? pool.filter(r => matchesFilters(r, { ...f, radius: MAX_RADIUS }, clock)).length
            : 0;

        const nothingNearby = pool.every(r => r.dist > MAX_RADIUS);

        const mealsOnly = f.types.length === 1 && f.types[0] === "meal";
        const groceriesOnly = f.types.length === 1 && f.types[0] === "grocery";

        mapResults = [...later, ...upcoming.map(item => item.resource)];

        const heading = immediateMode
            ? "Nothing matches all of your “food today” preferences right now"
            : "No resources match all of your filters";

        const intro = immediateMode
            ? "None of the free, walk-in prepared meals in this demo are open at this moment. Here are other options — each one is clearly marked with what's different."
            : "Try removing a filter or increasing the distance. You can also explore the options below.";

        results.innerHTML = `

            <div class="empty-state">
                <i data-lucide="search-x"></i>
                <h3>${heading}</h3>
                <p>${intro}</p>
                ${nothingNearby
                    ? `<p><strong>This demonstration only covers the Cincinnati area,</strong>
                       and your search location is outside it.</p>`
                    : `<p>This demonstration currently covers Cincinnati only.</p>`}
            </div>

            ${later.length
                ? `<section class="alt-group" aria-labelledby="alt-later">
                       <h3 class="alt-heading" id="alt-later">
                           <i data-lucide="clock"></i>
                           Opening later today
                       </h3>
                       <p class="alt-note">
                           These match your other preferences but are not open right now.
                       </p>
                       ${later.map(r => createResourceCard(r, {
                           alternative: `Alternative — opens today at ${formatTime(r.start)}, not open now`
                       })).join("")}
                   </section>`
                : ""}

            ${upcoming.length
                ? `<section class="alt-group" aria-labelledby="alt-next">
                       <h3 class="alt-heading" id="alt-next">
                           <i data-lucide="calendar-days"></i>
                           Next scheduled ${mealsOnly ? "meal service" : "openings"}
                       </h3>
                       <p class="alt-note">
                           These match your other preferences on a different day or time.
                       </p>
                       ${upcoming.map(({ resource, next }) => createResourceCard(resource, {
                           alternative: `Alternative — next listed opening: ${describeOpening(resource, next)}`
                       })).join("")}
                   </section>`
                : ""}

            <section class="alt-group" aria-labelledby="alt-other">

                <h3 class="alt-heading" id="alt-other">
                    <i data-lucide="compass"></i>
                    Other options
                </h3>

                <div class="alt-options">

                    ${f.radius < MAX_RADIUS && !nothingNearby
                        ? `<button type="button" class="alt-option" data-action="expand-radius">
                               <i data-lucide="maximize-2"></i>
                               <span>
                                   <strong>Search within ${MAX_RADIUS} miles</strong>
                                   <small>${widerCount
                                       ? `${widerCount} demo resource${widerCount === 1 ? "" : "s"} match with a wider search`
                                       : "Your other filters will stay the same"}</small>
                               </span>
                           </button>`
                        : ""}

                    ${nothingNearby
                        ? `<button type="button" class="alt-option" data-action="demo-area">
                               <i data-lucide="map-pinned"></i>
                               <span>
                                   <strong>Show the Cincinnati demo area</strong>
                                   <small>See how the finder works with sample resources</small>
                               </span>
                           </button>`
                        : ""}

                    ${!groceriesOnly
                        ? `<button type="button" class="alt-option" data-action="show-pantries">
                               <i data-lucide="shopping-basket"></i>
                               <span>
                                   <strong>Explore food pantries & groceries</strong>
                                   <small>Shows grocery resources on any day</small>
                               </span>
                           </button>`
                        : ""}

                    <button type="button" class="alt-option" data-action="reset">
                        <i data-lucide="rotate-ccw"></i>
                        <span>
                            <strong>Clear all filters</strong>
                            <small>See every sample resource nearby</small>
                        </span>
                    </button>

                    <a class="alt-option alt-call" href="tel:211">
                        <i data-lucide="phone"></i>
                        <span>
                            <strong>Call 211</strong>
                            <small>Free, confidential help finding real food assistance near you</small>
                        </span>
                    </a>

                    <a class="alt-option" href="https://www.211.org/" target="_blank" rel="noopener">
                        <i data-lucide="arrow-up-right"></i>
                        <span>
                            <strong>Visit 211.org</strong>
                            <small>Search real community resources online</small>
                        </span>
                    </a>

                </div>

            </section>
        `;
    }

    function renderSavedEmptyState() {

        results.innerHTML = `
            <div class="empty-state">
                <i data-lucide="bookmark"></i>
                <h3>No saved resources yet</h3>
                <p>
                    Select the bookmark icon on any resource to keep it
                    here for quick access. Saved resources stay on this
                    device only.
                </p>
                <button type="button"
                        class="button button-outline button-small"
                        data-action="show-all">
                    Browse all resources
                </button>
            </div>
        `;
    }


    /* =====================================
       UPDATE MAP BOUNDS AND MARKERS
    ===================================== */

    function fitMap() {

        if (!map) {
            return;
        }

        const points = [
            center,
            ...mapResults.map(resource => [resource.lat, resource.lon])
        ];

        if (points.length > 1) {
            map.fitBounds(points, { padding: [45, 45], maxZoom: 14, animate: false });
        } else {
            map.setView(center, 12);
        }
    }

    function renderMarkers() {

        if (!map) {
            return;
        }

        markerLayer.clearLayers();
        markers.clear();

        mapResults.forEach(resource => {

            const marker = L.marker([resource.lat, resource.lon], {
                icon: createMarkerIcon(resource.type),
                title: `${resource.name} — sample resource`,
                alt: `${resource.name} demonstration marker`
            });

            marker.addTo(markerLayer);

            marker.bindPopup(`
                <strong>${escapeHTML(resource.name)}</strong>
                <br>
                <span>${typeLabel(resource.type)}</span>
                <br>
                <span>${shortDays(resource)} · ${formatHours(resource)}</span>
                <br>
                <small>Fictional demonstration resource</small>
                <br><br>
                <button class="button button-small" data-popup-resource="${resource.id}">
                    View details
                </button>
            `);

            marker.on("click", () => {
                highlightResource(resource.id);
            });

            marker.on("popupopen", event => {

                const popupButton = event.popup
                    .getElement()
                    ?.querySelector("[data-popup-resource]");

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

        const focus = captureFocus();
        const f = readFilters();
        const clock = getLocalTime();

        // If someone removes one of the "food today" preferences,
        // the mode ends and we say so instead of pretending.
        if (immediateMode && !immediatePrefsIntact(f)) {
            immediateMode = false;
            showToast("You've adjusted the “food today” preferences. Showing results for your chosen filters.");
        }

        $("immediate-banner").hidden = !immediateMode;
        $("start-immediate").hidden = immediateMode;

        $("radius-value").textContent = `${$("radius").value} mi`;

        const savedIds = SavedResources.ids();
        $("saved-count").textContent = savedIds.length;

        document.querySelectorAll("[data-results-view]").forEach(button => {
            const active = button.dataset.resultsView === resultsView;
            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", String(active));
        });

        renderChips(f);

        if (resultsView === "saved") {

            currentResults = RESOURCES
                .filter(resource => savedIds.includes(resource.id))
                .map(withDistance)
                .sort(byDistance);

            mapResults = currentResults;

            const count = currentResults.length;

            $("count").textContent = `${count} saved resource${count === 1 ? "" : "s"}`;
            $("results-subtitle").textContent =
                "Saved on this device · Filters don't apply to saved resources";

            if (count) {
                results.innerHTML = currentResults
                    .map(resource => createResourceCard(resource, { showPlan: true }))
                    .join("");
            } else {
                renderSavedEmptyState();
            }

        } else {

            currentResults = getFilteredResources(f, clock);
            mapResults = currentResults;

            const count = currentResults.length;

            $("count").textContent =
                `${count} sample resource${count === 1 ? "" : "s"}${activeChips.length ? " match your filters" : ""}`;

            $("results-subtitle").textContent = immediateMode
                ? "Free prepared meals · open now · walk-in · nearest first"
                : "Sorted by nearest distance";

            if (count > 0) {
                results.innerHTML = currentResults
                    .map(resource => createResourceCard(resource))
                    .join("");
            } else {
                renderEmptyState(f, clock);
            }
        }

        if (!mapResults.some(resource => resource.id === selectedResource)) {
            selectedResource = null;
        }

        renderMarkers();
        refreshIcons();
        restoreCapturedFocus(focus, $("count"));
    }


    /* =====================================
       HIGHLIGHT SELECTED RESOURCE
    ===================================== */

    function highlightResource(id) {

        selectedResource = id;

        document.querySelectorAll(".resource-card").forEach(card => {
            card.classList.toggle("selected", card.id === `resource-${id}`);
        });

        const selectedCard = $(`resource-${id}`);

        if (selectedCard && selectedCard.getClientRects().length) {
            selectedCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    }


    /* =====================================
       MOBILE MAP / LIST SWITCH
    ===================================== */

    function setView(view) {

        layout.dataset.view = view;

        document.querySelectorAll(".view-button").forEach(button => {
            const active = button.dataset.view === view;
            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", String(active));
        });

        if (view === "map" && map) {
            requestAnimationFrame(() => {
                map.invalidateSize();
                fitMap();
            });
        }
    }

    document.querySelectorAll(".view-button").forEach(button => {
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
                map.setView(marker.getLatLng(), 15);
                marker.openPopup();
            }

            if (mobileQuery.matches) {
                $("map").scrollIntoView({ behavior: "smooth", block: "center" });
            }
        });
    }


    /* =====================================
       SAVE / UNSAVE AND ADD TO PLAN
    ===================================== */

    function toggleSaved(id) {

        const resource = findResource(id);
        const saved = SavedResources.toggle(id);

        showToast(
            saved
                ? `Saved ${resource.name}. Find it under “Saved”.`
                : `Removed ${resource.name} from your saved resources.`
        );

        return saved;
    }

    function planResource(id, returnTarget) {

        const resource = findResource(id);

        if (!resource) {
            return;
        }

        openPlanDialog({
            resource,
            defaults: { ...planDefaults },
            returnTarget
        });
    }


    /* =====================================
       RESOURCE DETAILS — BEFORE YOU GO
    ===================================== */

    function detailRow(icon, label, value) {
        return `
            <div class="detail-row">
                <dt><i data-lucide="${icon}"></i>${label}</dt>
                <dd>${value}</dd>
            </div>
        `;
    }

    function resourceSummaryText(resource) {

        const next = nextOpening(resource);

        return [
            `${resource.name} (FICTIONAL DEMONSTRATION RESOURCE — not a real provider)`,
            `${typeLabel(resource.type)} · ${resource.neighborhood}, Cincinnati demonstration area`,
            `Listed hours: ${hasSchedule(resource) ? resource.days.join(", ") : UNCONFIRMED} · ${formatHours(resource)}`,
            `Next scheduled opening: ${describeOpening(resource, next)}`,
            `Cost: ${resource.free ? "Free" : `Low cost — ${UNCONFIRMED.toLowerCase()} prices`}`,
            `Appointment: ${resource.walkin ? "Walk-ins welcome" : "Appointment required"}`,
            `Identification: ${UNCONFIRMED}`,
            `Dietary options: ${resource.diets.join(", ") || UNCONFIRMED}`,
            `Wheelchair access: ${resource.accessible ? "Listed as accessible" : UNCONFIRMED}`,
            `What to bring: ${UNCONFIRMED}`,
            "",
            "For real food assistance, call 211 or visit https://www.211.org/"
        ].join("\n");
    }

    async function copyText(text) {

        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            const area = document.createElement("textarea");
            area.value = text;
            area.setAttribute("readonly", "");
            area.style.position = "fixed";
            area.style.opacity = "0";
            dialog.append(area);
            area.select();

            let copied = false;

            try {
                copied = document.execCommand("copy");
            } catch {
                copied = false;
            }

            area.remove();
            return copied;
        }
    }

    function saveButtonContent(saved) {
        return saved
            ? `<i data-lucide="bookmark-check"></i> Saved`
            : `<i data-lucide="bookmark"></i> Save resource`;
    }

    function showDetails(id, returnTarget) {

        const resource = findResource(id);

        if (!resource) {
            return;
        }

        const clock = getLocalTime();
        const status = statusInfo(resource, clock);
        const next = nextOpening(resource, clock);
        const saved = SavedResources.has(resource.id);
        const miles = distance(center, [resource.lat, resource.lon]).toFixed(1);

        $("dialog-content").innerHTML = `

            <div class="dialog-badges">
                <span class="resource-type type-${resource.type}">
                    <i data-lucide="${typeIcon(resource.type)}"></i>
                    ${typeLabel(resource.type)}
                </span>
                <span class="demo-badge">
                    <i data-lucide="info"></i>
                    Fictional demo resource
                </span>
            </div>

            <h2 id="dialog-title">${escapeHTML(resource.name)}</h2>

            <p>${escapeHTML(resource.description)}</p>

            <p class="availability status-${status.state} status-line">
                <i data-lucide="${status.icon}"></i>
                ${status.label}
                <span class="demo-tag">(demo schedule)</span>
            </p>

            <div class="dialog-section">

                <h3>Before you go</h3>

                <dl class="detail-list">
                    ${detailRow("calendar-days", "Listed hours",
                        hasSchedule(resource)
                            ? `${resource.days.join(", ")}<br>${formatHours(resource)}`
                            : UNCONFIRMED)}
                    ${detailRow("clock", "Next scheduled opening", describeOpening(resource, next))}
                    ${detailRow("wallet", "Cost",
                        resource.free ? "Free" : `Low cost — ${UNCONFIRMED.toLowerCase()} prices`)}
                    ${detailRow("calendar-check", "Appointment",
                        resource.walkin ? "Walk-ins welcome" : "Appointment required")}
                    ${detailRow("file-text", "Identification", UNCONFIRMED)}
                    ${detailRow("leaf", "Dietary options",
                        resource.diets.length
                            ? `${resource.diets.join(", ")}<br><small>Confirm ingredients and allergens with the provider.</small>`
                            : UNCONFIRMED)}
                    ${detailRow("accessibility", "Wheelchair access",
                        resource.accessible ? "Listed as wheelchair accessible" : UNCONFIRMED)}
                    ${detailRow("phone", "Contact",
                        `${UNCONFIRMED}<br><small>No contact details are listed for this demonstration resource.</small>`)}
                    ${detailRow("backpack", "What to bring", UNCONFIRMED)}
                    ${detailRow("map-pin", "Location",
                        `${escapeHTML(resource.neighborhood)}, Cincinnati demonstration area<br>
                         <small>${miles} miles from your search location (straight-line estimate)</small>`)}
                </dl>

            </div>

            <div class="dialog-notice">
                <strong>This resource is fictional.</strong>
                Do not travel to this location expecting food assistance.
                For real local support, <a href="tel:211">call 211</a>
                or visit <a href="https://www.211.org/" target="_blank" rel="noopener">211.org</a>.
            </div>

            <div class="dialog-action-grid">

                <button type="button" class="button" id="dialog-plan">
                    <i data-lucide="calendar-plus"></i>
                    Add to meal plan
                </button>

                <button type="button"
                        class="button button-outline"
                        id="dialog-save"
                        aria-pressed="${saved}">
                    ${saveButtonContent(saved)}
                </button>

                <button type="button" class="button button-outline" id="dialog-copy">
                    <i data-lucide="copy"></i>
                    Copy details
                </button>

                <button type="button" class="button button-outline" id="dialog-map">
                    <i data-lucide="map-pin"></i>
                    View on demo map
                </button>

            </div>

            <div class="unavailable-actions">

                <div class="unavailable-buttons">
                    <button type="button" class="button button-outline" disabled
                            aria-describedby="demo-action-note">
                        <i data-lucide="phone"></i>
                        Call provider
                    </button>
                    <button type="button" class="button button-outline" disabled
                            aria-describedby="demo-action-note">
                        <i data-lucide="navigation"></i>
                        Get directions
                    </button>
                </div>

                <p id="demo-action-note">
                    Calling and directions are turned off because this
                    provider is fictional.
                </p>

            </div>

            <p id="dialog-feedback" class="dialog-feedback" role="status" aria-live="polite"></p>
        `;

        $("dialog-map").addEventListener("click", () => {
            handOffModal(dialog);
            viewOnMap(resource.id);
        });

        $("dialog-plan").addEventListener("click", () => {
            const target = handOffModal(dialog);
            planResource(resource.id, target);
        });

        $("dialog-save").addEventListener("click", () => {

            const nowSaved = SavedResources.toggle(resource.id);
            const button = $("dialog-save");

            button.setAttribute("aria-pressed", String(nowSaved));
            button.innerHTML = saveButtonContent(nowSaved);

            $("dialog-feedback").textContent = nowSaved
                ? "Saved. You can find it under “Saved” in the results list."
                : "Removed from your saved resources.";

            refreshIcons();
            render();
        });

        $("dialog-copy").addEventListener("click", async () => {

            const copied = await copyText(resourceSummaryText(resource));

            $("dialog-feedback").textContent = copied
                ? "Details copied. They are labelled as a fictional demonstration resource."
                : "Copying isn't available in this browser.";
        });

        refreshIcons();
        openModal(dialog, returnTarget);
    }


    /* =====================================
       RESOURCE BUTTON EVENT HANDLING
    ===================================== */

    results.addEventListener("click", event => {

        const button = event.target.closest("[data-action]");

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

            case "save":
                toggleSaved(id);
                render();
                break;

            case "plan":
                planResource(id);
                break;

            case "reset":
                filters.reset();
                showToast("All filters cleared.");
                $("count").focus();
                break;

            case "show-all":
                resultsView = "all";
                render();
                $("count").focus();
                break;

            case "expand-radius":
                $("radius").value = MAX_RADIUS;
                render();
                showToast(`Search area expanded to ${MAX_RADIUS} miles. Your other filters haven't changed.`);
                $("count").focus();
                break;

            case "show-pantries":
                immediateMode = false;
                document.querySelectorAll('[name="type"]').forEach(input => {
                    input.checked = input.value === "grocery";
                });
                $("now").checked = false;
                $("today").checked = false;
                $("day").value = "";
                render();
                showToast("Now showing groceries & pantries on any day.");
                $("count").focus();
                break;

            case "demo-area":
                $("zip").value = "";
                updateLocation(DEFAULT_CENTER[0], DEFAULT_CENTER[1], "the Cincinnati demonstration area");
                $("count").focus();
                break;
        }
    });


    /* =====================================
       RESULTS VIEW (ALL / SAVED) AND
       IMMEDIATE MODE CONTROLS
    ===================================== */

    document.querySelectorAll("[data-results-view]").forEach(button => {
        button.addEventListener("click", () => {
            resultsView = button.dataset.resultsView;
            render();
        });
    });

    $("start-immediate").addEventListener("click", () => {
        applyImmediateMode();
        render();
        $("immediate-banner").focus();
    });

    $("exit-immediate").addEventListener("click", () => {
        exitImmediateMode();
        render();
        showToast("Showing the standard food finder.");
        $("count").focus();
    });


    /* =====================================
       STATUS MESSAGES AND LOADING STATE
    ===================================== */

    function setStatus(message, kind = "info") {

        const icons = {
            info: "info",
            success: "map-pin",
            error: "circle-alert",
            loading: "loader-circle"
        };

        const status = $("status");

        status.className = `map-status is-${kind}`;
        status.innerHTML = `
            <i data-lucide="${icons[kind]}"></i>
            <span>${escapeHTML(message)}</span>
        `;

        refreshIcons();
    }

    function setLoading(loading) {

        $("search").querySelectorAll("button").forEach(button => {
            button.disabled = loading;
        });

        document.querySelector(".results-panel")
            .setAttribute("aria-busy", String(loading));
    }


    /* =====================================
       UPDATE SEARCH LOCATION
    ===================================== */

    function updateLocation(latitude, longitude, label) {

        center = [latitude, longitude];

        if (originMarker) {
            originMarker.setLatLng(center);
        }

        setStatus(
            `Searching near ${label}. Showing Cincinnati demonstration data only.`,
            "success"
        );

        selectedResource = null;
        render();
    }


    /* =====================================
       ZIP CODE SEARCH
    ===================================== */

    async function searchZip(zip) {

        zip = zip.trim();

        const input = $("zip");

        if (!/^\d{5}$/.test(zip)) {
            input.setAttribute("aria-invalid", "true");
            setStatus(
                "Please enter a valid five-digit US ZIP code, such as 45219.",
                "error"
            );
            return;
        }

        input.removeAttribute("aria-invalid");

        const version = ++requestVersion;

        setStatus("Looking up your location…", "loading");
        setLoading(true);

        try {

            const response = await fetch(`https://api.zippopotam.us/us/${zip}`);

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

            if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
                throw new Error("Invalid location");
            }

            updateLocation(
                latitude,
                longitude,
                `${place["place name"]}, ${place["state abbreviation"]} ${zip}`
            );

        } catch {

            if (version !== requestVersion) {
                return;
            }

            input.setAttribute("aria-invalid", "true");

            setStatus(
                "We couldn't find that ZIP code. Check your connection or try another ZIP code. Your previous location has been kept.",
                "error"
            );

        } finally {

            if (version === requestVersion) {
                setLoading(false);
            }
        }
    }


    /* =====================================
       GPS LOCATION
    ===================================== */

    function useGPS() {

        const version = ++requestVersion;

        if (!navigator.geolocation) {
            setStatus("GPS isn't available in your browser. Please enter a ZIP code instead.", "error");
            return;
        }

        setStatus("Waiting for location permission…", "loading");
        setLoading(true);

        navigator.geolocation.getCurrentPosition(

            position => {

                if (version !== requestVersion) {
                    return;
                }

                setLoading(false);
                $("zip").value = "";
                $("zip").removeAttribute("aria-invalid");

                updateLocation(
                    position.coords.latitude,
                    position.coords.longitude,
                    "your current location"
                );
            },

            error => {

                if (version !== requestVersion) {
                    return;
                }

                setLoading(false);

                const messages = {
                    1: "Location permission was denied — that's okay.",
                    2: "Your current location could not be determined.",
                    3: "The location request timed out."
                };

                setStatus(
                    `${messages[error.code] || "GPS is currently unavailable."} You can enter a ZIP code instead. Still showing your previous search area.`,
                    "error"
                );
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

    $("zip").addEventListener("input", () => {
        $("zip").removeAttribute("aria-invalid");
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

        if (event.target.id === "day" && $("day").value) {
            $("today").checked = false;
            $("now").checked = false;
        }

        if (event.target.id === "today" && $("today").checked) {
            $("day").value = "";
        }

        if (event.target.id === "now" && $("now").checked) {
            $("day").value = "";
        }

        // Filters apply to "All results", so switch back to it.
        resultsView = "all";

        render();
    });

    $("radius").addEventListener("input", () => {
        $("radius-value").textContent = `${$("radius").value} mi`;
    });

    filters.addEventListener("reset", () => {
        selectedResource = null;
        immediateMode = false;
        resultsView = "all";
        setTimeout(render, 0);
    });


    /* =====================================
       MOBILE FILTER TOGGLE
    ===================================== */

    $("filter-toggle").addEventListener("click", () => {

        const visible = $("filter-panel").classList.toggle("is-visible");

        $("filter-toggle").setAttribute("aria-expanded", String(visible));

        $("filter-toggle").innerHTML = `
            <i data-lucide="sliders-horizontal"></i>
            ${visible ? "Hide filters" : "Show filters"}
        `;

        refreshIcons();
    });


    /* =====================================
       HANDLE URL PARAMETERS
       (homepage, planner and support page)
    ===================================== */

    const params = new URLSearchParams(window.location.search);

    const requestedType = params.get("type");

    if (requestedType === "meal" || requestedType === "grocery") {
        document.querySelectorAll('[name="type"]').forEach(input => {
            input.checked = input.value === requestedType;
        });
    }

    const requestedDay = params.get("day");

    if (DAYS.includes(requestedDay)) {
        $("day").value = requestedDay;
    }

    if (params.get("mode") === "today") {
        applyImmediateMode();
    }

    if (params.get("view") === "saved") {
        resultsView = "saved";
    }

    // Coming from an open slot in the planner.
    const planDate = parseISODate(params.get("planDate"));
    const planSlot = params.get("planSlot");

    if (planDate) {

        planDefaults = {
            date: toISODate(planDate),
            slot: SLOTS.some(slot => slot.id === planSlot) ? planSlot : undefined
        };

        const context = $("plan-context");
        context.hidden = false;
        context.querySelector("span").textContent =
            `Planning ${planDefaults.slot ? slotById(planDefaults.slot).label.toLowerCase() : "a meal"} for ${formatDateLong(planDate)}. Open a resource's details and choose “Add to meal plan”.`;
    }

    // Display initial resources.
    render();

    const requestedZip = (params.get("zip") || "").trim();

    if (requestedZip) {
        $("zip").value = requestedZip;
        searchZip(requestedZip);
    }

    if (params.get("gps") === "1") {
        useGPS();
    }

    // Keep the saved count in sync with other tabs.
    window.addEventListener("storage", event => {
        if (event.key === SavedResources.key && !dialog.open) {
            render();
        }
    });


    /* =====================================
       REFRESH AVAILABILITY EVERY MINUTE
    ===================================== */

    setInterval(() => {
        if (!document.hidden && !document.querySelector("dialog[open]")) {
            render();
        }
    }, 60000);
}


/* =========================================
   SUPPORT PAGE — GUIDED NAVIGATION
   Simple signposting only. It does not
   make eligibility decisions.
========================================= */

function initializeSupportGuide() {

    const guides = {

        "meal-today": {
            title: "Find a meal today",
            text: "See free prepared meals that are open now and welcome walk-ins, nearest first. If nothing is open, the finder suggests what opens later. For real help right now, 211 can connect you with local meal programs.",
            links: [
                { label: "Show food for today", href: "find.html?mode=today", icon: "utensils", primary: true },
                { label: "Call 211", href: "tel:211", icon: "phone" }
            ]
        },

        groceries: {
            title: "Groceries for your household",
            text: "Food pantries and grocery programs can help stock your kitchen. Some ask for an appointment or identification, so check before you go. SNAP may also help eligible households buy groceries each month.",
            links: [
                { label: "Find groceries & pantries", href: "find.html?type=grocery", icon: "shopping-basket", primary: true },
                { label: "Find your local food bank", href: "https://www.feedingamerica.org/find-your-local-foodbank", icon: "arrow-up-right", external: true },
                { label: "About SNAP", href: "#program-snap", icon: "credit-card" }
            ]
        },

        "no-kitchen": {
            title: "Food that doesn't need a kitchen",
            text: "Community meal programs serve ready-to-eat food, so no cooking is needed. When visiting a pantry, you can ask whether ready-to-eat or no-cook items are available.",
            links: [
                { label: "Find prepared meals", href: "find.html?type=meal", icon: "soup", primary: true },
                { label: "Call 211", href: "tel:211", icon: "phone" }
            ]
        },

        ongoing: {
            title: "Longer-term food support",
            text: "Programs like SNAP provide monthly benefits for eligible households, and local food banks can connect you with regular pantry visits. Planning your week can also make regular visits easier to manage.",
            links: [
                { label: "Explore assistance programs", href: "#programs", icon: "book-open", primary: true },
                { label: "Plan your week", href: "planner.html", icon: "calendar-days" },
                { label: "Connect with 211", href: "#program-211", icon: "phone-call" }
            ]
        },

        family: {
            title: "Food support for your family",
            text: "WIC supports eligible pregnant and postpartum people, infants and young children. SNAP can help eligible households with groceries, and local pantries often serve families.",
            links: [
                { label: "About WIC", href: "#program-wic", icon: "baby", primary: true },
                { label: "About SNAP", href: "#program-snap", icon: "credit-card" },
                { label: "Find groceries & pantries", href: "find.html?type=grocery", icon: "shopping-basket" }
            ]
        }
    };

    const result = $("guide-result");

    $("support-guide").addEventListener("change", event => {

        const guide = guides[event.target.value];

        if (!guide) {
            return;
        }

        result.hidden = false;

        result.innerHTML = `
            <h3>${guide.title}</h3>
            <p>${guide.text}</p>
            <div class="guide-links">
                ${guide.links.map(link => `
                    <a class="button ${link.primary ? "" : "button-outline"}"
                       href="${link.href}"
                       ${link.external ? 'target="_blank" rel="noopener"' : ""}>
                        <i data-lucide="${link.icon}"></i>
                        ${link.label}
                    </a>
                `).join("")}
            </div>
            <p class="guide-disclaimer">
                <i data-lucide="info"></i>
                <span>
                    These suggestions are a starting point, not an
                    eligibility decision. Only each program can decide
                    who qualifies.
                </span>
            </p>
        `;

        refreshIcons();
    });
}
