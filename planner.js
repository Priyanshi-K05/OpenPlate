
"use strict";

/* =========================================
   OPENPLATE — WEEKLY FOOD PLANNER
   Relies on shared helpers in app.js
   (MealPlan, SavedResources, openPlanDialog,
   confirmAction, showToast and date helpers).
========================================= */

if ($("planner")) {
    initializePlanner();
}

function initializePlanner() {

    const grid = $("planner");

    const currentWeekStart = () => startOfWeek(new Date());

    // Start on the week from the URL (e.g. after adding from the finder).
    const requestedWeek = parseISODate(
        new URLSearchParams(window.location.search).get("week")
    );

    let weekStart = requestedWeek ? startOfWeek(requestedWeek) : currentWeekStart();


    /* =====================================
       HELPERS
    ===================================== */

    const isVisit = entry =>
        entry.source === "provider" || entry.slot === "grocery";

    const compareEntries = (a, b) =>
        a.date.localeCompare(b.date) ||
        (a.time || "99:99").localeCompare(b.time || "99:99") ||
        a.createdAt.localeCompare(b.createdAt);

    function weekDates() {
        return DAYS.map((_, index) => addDays(weekStart, index));
    }

    function weekRange(entries) {
        const first = toISODate(weekStart);
        const last = toISODate(addDays(weekStart, 6));
        return entries.filter(entry => entry.date >= first && entry.date <= last);
    }

    function weekLabel() {

        const end = addDays(weekStart, 6);
        const sameMonth = weekStart.getMonth() === end.getMonth();

        const month = date => date.toLocaleDateString("en-US", { month: "long" });

        const startText = `${month(weekStart)} ${weekStart.getDate()}`;

        const endText = sameMonth
            ? `${end.getDate()}, ${end.getFullYear()}`
            : `${month(end)} ${end.getDate()}, ${end.getFullYear()}`;

        return `${startText} – ${endText}`;
    }

    function weekRelation() {

        const difference = Math.round(
            (weekStart - currentWeekStart()) / (7 * 24 * 60 * 60 * 1000)
        );

        if (difference === 0) return "THIS WEEK";
        if (difference === 1) return "NEXT WEEK";
        if (difference === -1) return "LAST WEEK";

        return difference > 0
            ? `${difference} WEEKS AHEAD`
            : `${Math.abs(difference)} WEEKS AGO`;
    }

    function plural(count, word) {
        return `${count} ${word}${count === 1 ? "" : "s"}`;
    }


    /* =====================================
       WEEKLY OVERVIEW
    ===================================== */

    function renderSummary(weekEntries) {

        const today = todayISO();

        const meals = weekEntries.filter(entry => slotById(entry.slot).meal);
        const completed = weekEntries.filter(entry => entry.completed);
        const visits = weekEntries.filter(entry =>
            isVisit(entry) && !entry.completed && entry.date >= today);

        // Open meal times from today onward (past days aren't counted).
        let openSlots = 0;

        weekDates().forEach(date => {

            const iso = toISODate(date);

            if (iso < today) {
                return;
            }

            SLOTS.filter(slot => slot.meal).forEach(slot => {
                if (!weekEntries.some(entry => entry.date === iso && entry.slot === slot.id)) {
                    openSlots++;
                }
            });
        });

        const tiles = [
            { icon: "utensils", value: meals.length, label: "Meals planned" },
            { icon: "circle-check", value: completed.length, label: "Completed" },
            { icon: "hand-heart", value: visits.length, label: "Upcoming food visits" },
            { icon: "calendar-days", value: openSlots, label: "Open meal times ahead" }
        ];

        $("planner-summary").innerHTML = tiles.map(tile => `
            <div class="summary-tile">
                <i data-lucide="${tile.icon}"></i>
                <span class="summary-value">${tile.value}</span>
                <span class="summary-label">${tile.label}</span>
            </div>
        `).join("");

        let message;

        if (!weekEntries.length) {
            message = "Nothing planned for this week yet. Start with whatever you already know — even one meal or visit helps.";
        } else {
            message = `You've planned ${plural(meals.length, "meal")} and ${plural(weekEntries.length - meals.length, "grocery or pantry visit")} this week. Plans can change, and that's okay.`;
        }

        if (openSlots > 0 && weekEntries.length) {
            message += " Open meal times can stay flexible — use “Find a meal” if you'd like ideas.";
        }

        $("planner-message").textContent = message;
    }


    /* =====================================
       PLAN ENTRY CARD
    ===================================== */

    function renderEntry(entry) {

        const slot = slotById(entry.slot);
        const resource = findResource(entry.resourceId);
        const provider = entry.source === "provider";
        const title = entry.title || (slot.meal ? `${slot.label} planned` : "Grocery / pantry visit");

        const warning = resource
            ? scheduleWarnings(resource, entry.date, entry.time).length > 0
            : false;

        return `
            <article class="plan-entry ${provider ? "is-provider" : "is-home"} ${entry.completed ? "is-completed" : ""}">

                <div class="plan-entry-head">
                    <span class="entry-source">
                        <i data-lucide="${provider ? "hand-heart" : "house"}"></i>
                        ${provider ? "Food provider" : "At home"}
                    </span>
                    ${entry.time ? `<span class="entry-time">${formatTime(entry.time)}</span>` : ""}
                </div>

                <p class="entry-title">${escapeHTML(title)}</p>

                ${entry.location
                    ? `<p class="entry-detail"><i data-lucide="map-pin"></i><span>${escapeHTML(entry.location)}</span></p>`
                    : ""}

                ${entry.notes
                    ? `<p class="entry-detail"><i data-lucide="sticky-note"></i><span>${escapeHTML(entry.notes)}</span></p>`
                    : ""}

                ${resource
                    ? `<span class="demo-badge"><i data-lucide="info"></i>Demo resource · not a reservation</span>`
                    : ""}

                ${warning
                    ? `<p class="entry-warning"><i data-lucide="triangle-alert"></i><span>Outside listed hours</span></p>`
                    : ""}

                ${entry.completed
                    ? `<p class="entry-done"><i data-lucide="circle-check"></i><span>Completed</span></p>`
                    : ""}

                <div class="entry-actions">

                    <button type="button"
                            class="entry-button ${entry.completed ? "is-on" : ""}"
                            data-action="toggle"
                            data-id="${entry.id}"
                            aria-pressed="${entry.completed}"
                            aria-label="Completed: ${escapeHTML(title)}"
                            title="${entry.completed ? "Mark as not completed" : "Mark as completed"}">
                        <i data-lucide="check"></i>
                    </button>

                    <button type="button"
                            class="entry-button"
                            data-action="edit"
                            data-id="${entry.id}"
                            aria-label="Edit ${escapeHTML(title)}"
                            title="Edit">
                        <i data-lucide="pencil"></i>
                    </button>

                    <button type="button"
                            class="entry-button"
                            data-action="delete"
                            data-id="${entry.id}"
                            aria-label="Delete ${escapeHTML(title)}"
                            title="Delete">
                        <i data-lucide="trash-2"></i>
                    </button>

                </div>

            </article>
        `;
    }


    /* =====================================
       WEEKLY TIMETABLE
    ===================================== */

    function renderGrid(weekEntries) {

        const today = todayISO();

        grid.innerHTML = weekDates().map(date => {

            const iso = toISODate(date);
            const dayName = weekdayName(date);
            const longDate = formatDateLong(date);
            const isPast = iso < today;

            const slots = SLOTS.map(slot => {

                const entries = weekEntries
                    .filter(entry => entry.date === iso && entry.slot === slot.id)
                    .sort(compareEntries);

                const slotName = slot.meal ? slot.label.toLowerCase() : "grocery or pantry visit";

                const findLink = slot.meal && !entries.length && !isPast
                    ? `<a class="slot-find"
                          href="find.html?type=meal&day=${dayName}&planDate=${iso}&planSlot=${slot.id}"
                          aria-label="Find a meal for ${slotName} on ${longDate}">
                           <i data-lucide="search"></i>
                           Find a meal
                       </a>`
                    : "";

                return `
                    <div class="slot slot-${slot.id}">

                        <h4 class="slot-label">
                            <i data-lucide="${slot.icon}"></i>
                            ${slot.label}
                        </h4>

                        <div class="slot-entries">
                            ${entries.length
                                ? entries.map(renderEntry).join("")
                                : `<p class="slot-empty">Not planned</p>`}
                        </div>

                        <div class="slot-actions">
                            <button type="button"
                                    class="slot-add"
                                    data-action="add"
                                    data-id="${iso}-${slot.id}"
                                    data-date="${iso}"
                                    data-slot="${slot.id}"
                                    aria-label="Add ${slotName} for ${longDate}">
                                <i data-lucide="plus"></i>
                                Add
                            </button>
                            ${findLink}
                        </div>

                    </div>
                `;
            }).join("");

            return `
                <section class="day-card ${iso === today ? "is-today" : ""} ${isPast ? "is-past" : ""}"
                         aria-labelledby="day-${iso}">

                    <header class="day-header">
                        <h3 id="day-${iso}">
                            <span class="day-name">${dayName}</span>
                            <span class="day-date">
                                ${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                            </span>
                        </h3>
                        ${iso === today ? `<span class="today-badge">Today</span>` : ""}
                    </header>

                    ${slots}

                </section>
            `;
        }).join("");
    }


    /* =====================================
       UPCOMING VISITS AND SAVED RESOURCES
    ===================================== */

    function renderUpcoming(entries) {

        const today = todayISO();

        const upcoming = entries
            .filter(entry => isVisit(entry) && !entry.completed && entry.date >= today)
            .sort(compareEntries)
            .slice(0, 6);

        const container = $("upcoming-visits");

        if (!upcoming.length) {
            container.innerHTML = `
                <p class="panel-empty">
                    No upcoming food visits planned. Add a pantry visit or
                    community meal from the
                    <a href="find.html">food finder</a>.
                </p>
            `;
            return;
        }

        container.innerHTML = `
            <ul class="upcoming-list">
                ${upcoming.map(entry => {

                    const date = parseISODate(entry.date);
                    const resource = findResource(entry.resourceId);
                    const title = entry.title || slotById(entry.slot).label;

                    return `
                        <li>
                            <span class="upcoming-date">
                                <strong>${date.toLocaleDateString("en-US", { weekday: "short" })}</strong>
                                ${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                            </span>
                            <span class="upcoming-info">
                                <strong>${escapeHTML(title)}</strong>
                                <small>
                                    ${entry.time ? formatTime(entry.time) : "No time set"}
                                    ${entry.location ? ` · ${escapeHTML(entry.location)}` : ""}
                                </small>
                                ${resource ? `<span class="demo-badge"><i data-lucide="info"></i>Demo resource</span>` : ""}
                            </span>
                            <button type="button"
                                    class="button button-outline button-small"
                                    data-action="go-week"
                                    data-id="${entry.id}"
                                    data-date="${entry.date}"
                                    aria-label="Show the week of ${formatDateLong(date)}">
                                View
                            </button>
                        </li>
                    `;
                }).join("")}
            </ul>
        `;
    }

    function renderSaved() {

        const saved = SavedResources.ids().map(findResource).filter(Boolean);
        const container = $("planner-saved");

        if (!saved.length) {
            container.innerHTML = `
                <p class="panel-empty">
                    You haven't saved any resources yet. Use the bookmark
                    icon in the <a href="find.html">food finder</a> to keep
                    places you visit often close at hand.
                </p>
            `;
            return;
        }

        container.innerHTML = `
            <ul class="saved-list">
                ${saved.map(resource => `
                    <li>
                        <span class="upcoming-info">
                            <strong>${escapeHTML(resource.name)}</strong>
                            <small>
                                ${typeLabel(resource.type)} ·
                                ${shortDays(resource)} · ${formatHours(resource)}
                            </small>
                            <span class="demo-badge"><i data-lucide="info"></i>Demo resource</span>
                        </span>
                        <button type="button"
                                class="button button-small"
                                data-action="plan-saved"
                                data-id="${resource.id}"
                                aria-label="Add ${escapeHTML(resource.name)} to your meal plan">
                            <i data-lucide="calendar-plus"></i>
                            Add
                        </button>
                    </li>
                `).join("")}
            </ul>
            <a class="card-link" href="find.html?view=saved">
                Manage saved resources
                <i data-lucide="arrow-right"></i>
            </a>
        `;
    }


    /* =====================================
       RENDER THE PLANNER
    ===================================== */

    function render(focusFallback = null) {

        const focus = captureFocus();
        const entries = MealPlan.all();
        const weekEntries = weekRange(entries);

        $("planner-load-warning").hidden = !MealPlan.loadProblem;

        $("week-label").textContent = weekLabel();
        $("week-eyebrow").textContent = weekRelation();

        $("this-week").disabled =
            toISODate(weekStart) === toISODate(currentWeekStart());

        $("clear-week").hidden = weekEntries.length === 0;

        renderSummary(weekEntries);
        renderGrid(weekEntries);
        renderUpcoming(entries);
        renderSaved();

        refreshIcons();
        restoreCapturedFocus(focus, focusFallback);

        if (!window.location.search.includes(`week=${toISODate(weekStart)}`)) {
            history.replaceState(null, "", `planner.html?week=${toISODate(weekStart)}`);
        }
    }


    /* =====================================
       ENTRY ACTIONS
    ===================================== */

    function deleteEntry(id, button) {

        const slotButtonSelector = (() => {
            const entry = MealPlan.all().find(item => item.id === id);
            return entry ? `[data-action="add"][data-id="${entry.date}-${entry.slot}"]` : null;
        })();

        const removed = MealPlan.remove(id);

        if (!removed) {
            return;
        }

        render();

        // Focus the slot's "Add" button since the entry is gone.
        const fallback = slotButtonSelector && document.querySelector(slotButtonSelector);

        if (fallback) {
            fallback.focus();
        } else if (button && !button.isConnected) {
            $("week-label").focus();
        }

        showToast(`Deleted “${removed.title || slotById(removed.slot).label}”.`, {
            action: {
                label: "Undo",
                onClick: () => {
                    MealPlan.restore([removed]);
                    render();
                    showToast("Plan entry restored.");
                }
            }
        });
    }

    function goToWeek(date, { focusHeading = true } = {}) {
        weekStart = startOfWeek(date);
        render();
        if (focusHeading) {
            $("week-label").focus();
        }
    }

    document.querySelector("main").addEventListener("click", event => {

        const button = event.target.closest("[data-action]");

        if (!button) {
            return;
        }

        const id = button.dataset.id;

        switch (button.dataset.action) {

            case "add":
                openPlanDialog({
                    defaults: {
                        date: button.dataset.date,
                        slot: button.dataset.slot
                    },
                    onSaved: () => render()
                });
                break;

            case "edit": {
                const entry = MealPlan.all().find(item => item.id === id);
                if (entry) {
                    openPlanDialog({ entry, onSaved: () => render() });
                }
                break;
            }

            case "toggle": {
                const entry = MealPlan.all().find(item => item.id === id);
                if (entry) {
                    const updated = MealPlan.update(id, { completed: !entry.completed });
                    if (updated) {
                        render();
                        showToast(updated.completed
                            ? "Marked as completed. Nice work."
                            : "Marked as not completed.");
                    }
                }
                break;
            }

            case "delete":
                deleteEntry(id, button);
                break;

            case "go-week":
                goToWeek(parseISODate(button.dataset.date));
                break;

            case "plan-saved":
                openPlanDialog({
                    resource: findResource(id),
                    onSaved: saved => goToWeek(parseISODate(saved.date), { focusHeading: false })
                });
                break;
        }
    });


    /* =====================================
       TOOLBAR CONTROLS
    ===================================== */

    $("add-entry").addEventListener("click", () => {

        // Default to today when viewing this week, otherwise the week's Monday.
        const defaultDate =
            toISODate(weekStart) === toISODate(currentWeekStart())
                ? todayISO()
                : toISODate(weekStart);

        openPlanDialog({
            defaults: { date: defaultDate },
            onSaved: saved => goToWeek(parseISODate(saved.date), { focusHeading: false })
        });
    });

    $("prev-week").addEventListener("click", () => {
        weekStart = addDays(weekStart, -7);
        render();
    });

    $("next-week").addEventListener("click", () => {
        weekStart = addDays(weekStart, 7);
        render();
    });

    $("this-week").addEventListener("click", () => {
        goToWeek(new Date());
    });

    $("print-plan").addEventListener("click", () => {
        window.print();
    });

    $("clear-week").addEventListener("click", async () => {

        const removed = weekRange(MealPlan.all());

        if (!removed.length) {
            return;
        }

        const confirmed = await confirmAction({
            title: "Clear this week's plan?",
            message: `This removes ${plural(removed.length, "entry")} planned for ${weekLabel()}. Other weeks won't be affected.`,
            confirmLabel: "Clear this week"
        });

        if (!confirmed) {
            return;
        }

        const removedIds = new Set(removed.map(entry => entry.id));

        if (MealPlan.saveAll(MealPlan.all().filter(entry => !removedIds.has(entry.id)))) {

            render();
            $("week-label").focus();

            showToast("This week's plan was cleared.", {
                action: {
                    label: "Undo",
                    onClick: () => {
                        MealPlan.restore(removed);
                        render();
                        showToast("This week's plan was restored.");
                    }
                }
            });
        }
    });

    $("delete-all-plans").addEventListener("click", async () => {

        const all = MealPlan.all();

        const confirmed = await confirmAction({
            title: "Delete all meal plans?",
            message: all.length
                ? `This permanently removes all ${plural(all.length, "entry")} from every week, stored on this device.`
                : "There are no meal plans saved on this device right now. Any stored planner data will be removed.",
            confirmLabel: "Delete all plans"
        });

        if (!confirmed) {
            return;
        }

        MealPlan.clearAll();
        render();
        showToast("All meal plans have been deleted from this device.");
    });

    $("clear-saved").addEventListener("click", async () => {

        const count = SavedResources.ids().length;

        if (!count) {
            showToast("You don't have any saved resources to remove.");
            return;
        }

        const confirmed = await confirmAction({
            title: "Remove saved resources?",
            message: `This removes ${plural(count, "saved resource")} from this device. Your meal plan won't change.`,
            confirmLabel: "Remove saved"
        });

        if (!confirmed) {
            return;
        }

        SavedResources.clear();
        render();
        showToast("Saved resources removed from this device.");
    });

    // Stay in sync if the plan changes in another tab.
    window.addEventListener("storage", event => {
        if ((event.key === MealPlan.key || event.key === SavedResources.key || event.key === null) &&
            !document.querySelector("dialog[open]")) {
            render();
        }
    });

    render();
}
