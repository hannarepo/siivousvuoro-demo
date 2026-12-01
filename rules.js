// The rule checks.

// Converts a date string to a Date object.
const toDate = (dateString) => new Date(dateString);

// Calculates the number of hours between two date strings.
const hoursBetween = (a, b) => (toDate(a) - toDate(b)) / 36e5;

/**
 * Checks if two shifts overlap in time.
 * @param {Object} a - The first shift.
 * @param {Object} b - The second shift.
 * @returns {boolean} - True if the shifts overlap, false otherwise.
 */
export function overlaps(a, b) {
    return toDate(a.start) < toDate(b.end) && toDate(b.start) < toDate(a.end);
}

/**
 * Checks if an employee has overlapping shifts with the candidate shift.
 * @param {Object} employee - The employee to check.
 * @param {Object} candidateShift - The candidate shift.
 * @param {Array} allShifts - All shifts.
 * @returns {Object} - An object indicating if the employee can accept the candidate shift and any reasons why not.
 */
export function checkOverlap(employee, candidateShift, allShifts) {
    const conflict = allShifts.find(
        (shift) => shift.employeeId === employee.id && shift.id !== candidateShift.id 
        && overlaps(shift, candidateShift)
    );
    return conflict ? {ok: false, severity: "block", 
        reason: `Päällekkäinen vuoro (${conflict.start.slice(11)}-${conflict.end.slice(11)}`} 
        : {ok: true};
}

/**
 * Checks if an employee has the required skills for a site.
 * @param {Object} employee - The employee to check.
 * @param {Object} site - The site to check against.
 * @returns {Object} - An object indicating if the employee can accept the shift and any missing skills.
 */
export function checkSkills(employee, site) {
    const missing = site.requiredSkills.filter((skill) => !employee.skills.includes(skill));
    if (missing.length > 0) {
        return {ok: false, severity: "block",
            reason: `Puuttuva pätevyys ${missing.join(", ")}`
        };
    }
    return {ok: true};
}

/**
 * Checks if an employee has enough rest hours between shifts.
 * @param {Object} employee - The employee to check.
 * @param {Object} shift - The shift to check.
 * @param {Array} allShifts - All shifts.
 * @param {number} minRestHours - The minimum required rest hours. Default is 11 hours.
 * @returns {Object} - An object indicating if the employee can accept the shift and the rest hours between shifts.
 */
export function checkRest(employee, shift, allShifts, minRestHours = 11) {
    const ownShifts = allShifts.filter(s => s.employeeId === employee.id && s.id !== shift.id);
    let shortestRest = Infinity;

    for (const other of ownShifts) {
        if (overlaps(shift, other)) continue;

        const rest = toDate(other.end) <= toDate(shift.start)
        ? hoursBetween(shift.start, other.end)
        : hoursBetween(other.start, shift.end);
        shortestRest = Math.min(shortestRest, rest);
    }

    return shortestRest < minRestHours ? {ok: false, severity: "block",
        reason: `Lepoaika liian lyhyt, vuorojen välissä vain ${shortestRest.toFixed(1)}h (vaaditaan vähintään ${minRestHours}h.)`}
        : {ok: true};
}

/**
 * Evaluates if an employee is a suitable candidate for a shift based on overlapping shifts, skills, and rest hours.
 * @param {Object} employee - The employee to evaluate.
 * @param {Object} shift - The shift to evaluate against.
 * @param {Object} context - The context containing all relevant data (sites, shifts).
 * @returns {Object} - An object indicating the evaluation results.
 */
export function evaluateCandidate(employee, shift, context) {
    const site = context.sites.find((site) => site.id === shift.siteId);
    const issues = [
        checkOverlap(employee, shift, context.shifts),
        checkSkills(employee, site),
        checkRest(employee, shift, context.shifts)
    ].filter((reasons) => !reasons.ok);

    return {employee, eligible: !issues.some((reason) => reason.severity === "block"), issues};
}
