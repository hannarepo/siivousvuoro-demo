import { DAY, employees, sites, shifts as initialShifts } from "./data.js";
import { evaluateCandidate } from "./rules.js";


let state;
/**
 * Resets the application state to its initial values, including shifts, absent employee IDs,
 * selected shift ID, and message. It then calls the render function to update the UI.
 */
function resetState() {
    state = {
    shifts: structuredClone(initialShifts),
    absentIds: [],
    selectedShiftId: null,
    message: "",
    };
    render();
}

const $ = id => document.getElementById(id);
/**
 * Creates a new HTML-element without adding it the page.
 * Text is set with textContent to remove XSS risk.
 * @param {string} tag - Name of the element (e.g. "p" for paragraph).
 * @param {string} [className] - Name of CSS class.
 * @param {string} text - Text content of the element.
 * @returns {HTMLElement} A new element not yet attached to the page.
 * @example 
 * element("button", "secondary", "Nollaa") // <button class="secondary">Nollaa</button>
 */
function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

// Helper functions for rendering.
const employeeName = (id) => employees.find((e) => e.id === id)?.name ?? "";
const timeRange = (s) => `${s.start.slice(11)}-${s.end.slice(11)}`;

/**
 * Marks an employee as sick and pushes their id to the list of absent employees.
 * @param {string} employeeId - The id of the employee to be marked as sick.
 */
function markSick(employeeId) {
    state.absentIds.push(employeeId);
    let freedShifts = 0;
    for (const s of state.shifts) {
        if (s.employeeId === employeeId && s.start.startsWith(DAY)) {
            s.employeeId = null;
            s.status = "open";
            freedShifts++;
        }
    }
    state.message = `${employeeName(employeeId)} merkittiin sairaaksi, ${freedShifts} vuoro(a) vapautui.`;
    render();
}

/**
 * Assigns an employee to a shift and updates the shift's status to "assigned".
 * @param {Shift} shift - The shift object to which the employee will be assigned.
 * @param {string} employeeId - The id of the employee to be assigned to the shift.
 */
function assign(shift, employeeId) {
    shift.employeeId = employeeId;
    shift.status = "assigned";
    state.selectedShiftId = null;
    state.message = `${employeeName(employeeId)} otettiin sijaiseksi vuoroon ${timeRange(shift)}.`;
    render();
}

/**
 * Marks a shift as critical.
 * @param {Shift} shift - The shift object to be marked as critical.
 */
function markCritical(shift) {
    shift.status = "critical";
    state.selectedShiftId = null;
    state.message = `Vuoro merkittiin kriittiseksi. Soita päivystäjälle tai siirrä työ.`;
    render();
}

/**
 * Renders the list of shifts for the current day, grouped by site.
 * Each shift displays its time, assigned employee (if any), and buttons for marking
 * an employee as sick or finding a substitute.
 */
function renderShifts() {
    const list = $("shift-list");
    list.replaceChildren();
    const todaysShifts = state.shifts.filter((s) => s.start.startsWith(DAY));

    for (const site of sites) {
        const group = element("section", "site");
        group.append(element("h3", "", site.name), element("p", "site-skill",
            `Vaatii: ${site.requiredSkills.join(", ")}`));

        for (const shift of todaysShifts.filter((s) => s.siteId === site.id)) {
            const row = element("div", `shift ${shift.status}`);
            row.append(element("span", "time", timeRange(shift)));

            if (shift.status === "assigned") {
                row.append(element("span", "who", employeeName(shift.employeeId)));
                const button = element("button", "secondary", "Merkitse sairaaksi");
                button.addEventListener("click", () => markSick(shift.employeeId));
                row.append(button);
            }
            else {
                const label = shift.status === "critical" ? "KRIITTINEN: ei tekijää" : "Tyhjä vuoro";

                row.append(element("span", "who", label));
                if (shift.status === "open") {
                    const button = element("button", "", "Etsi sijainen");
                    button.addEventListener("click", () => {state.selectedShiftId = shift.id;
                        render(); });
                    row.append(button);
                }
            }

            group.append(row);
        }
        list.append(group);
    }
}

 /**
  * Renders the substitute panel based on the selected shift and available employees.
  */
function renderPanel() {
    const panel = $("substitute-panel");
    panel.replaceChildren();
    const shift = state.shifts.find((s) => s.id === state.selectedShiftId);
    if (!shift) {
        panel.append(element("p", "empty", "Merkitse työntekijä sairaaksi tai valitse tyhjälle vuorolle Etsi sijainen"));
        return;
    }

    const site = sites.find((s) => s.id === shift.siteId);
    panel.append(element("h2", "", "Sijaisehdotukset"), 
                element("p", "", `${site.name}, ${timeRange(shift)}`));

    const context = {employees, sites, shifts: state.shifts};
    const results = employees
                    .filter((e) => !state.absentIds.includes(e.id))
                    .map((e) => evaluateCandidate(e, shift, context))
                    .sort((a, b) => b.eligible - a.eligible || a.issues.length - b.issues.length);

    if (!results.some((r) => r.eligible)) {
        const box = element("div", "alert");
        box.append(element("strong", "", "Sopivaa sijaista ei löydy."));
        box.append(element("p", "", "Alla syyt jokaisen kohdalla. Vaihtoehto: merkitse vuoro kriittiseksi"));
        const button = element("button", "", "Merkitse kriittiseksi");
        button.addEventListener("click", () => markCritical(shift));
        box.append(button);
        panel.append(box);
    }

    for (const r of results) {
        const card = element("div", `candidate ${r.eligible ? "ok" : "blocked"}`);
        card.append(element("strong", "", r.employee.name));
        if (r.eligible) {
            const button = element("button", "", "Valitse sijaiseksi");
            button.addEventListener("click", () => assign(shift, r.employee.id));
            card.append(button);
        }
        else {
            const ul = element("ul");
            for (const issue of r.issues) {
                ul.append(element("li", "", issue.reason));
            }
            card.append(ul);
        }
        panel.append(card);
    }
}

/**
 * Renders the entire application state, including the message, shifts, and substitute panel.
 */
function render() {
    $("message").textContent = state.message;
    renderShifts();
    renderPanel();
}

// Set up the event listener for the reset button and initialize the state.
$("reset").addEventListener("click", resetState);
resetState();
