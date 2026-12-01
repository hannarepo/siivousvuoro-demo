// Imaginary data of employees, sites and shifts.

export const DAY = "2026-12-04";

export const employees = [
    { id: "e1", name: "Aino Virtanen", skills: ["perus", "ikkunapesu"] },
    { id: "e2", name: "Matti Laine", skills: ["perus"] },
    { id: "e3", name: "Essi Karjalainen", skills: ["perus", "lattiapesu"] },
    { id: "e4", name: "Sonja Koskela", skills: ["perus", "ikkunapesu", "lattiapesu"] },
    { id: "e5", name: "Jussi Nieminen", skills: ["perus", "lattiapesu"] },
    { id: "e6", name: "Sumu Vuorela", skills: ["perus"] },
];

export const sites = [
    { id: "s1", name: "Toimisto Kallio", requiredSkills: ["perus"] },
    {id: "s2", name: "Liikehuoneisto Rantatie", requiredSkills: ["perus", "ikkunapesu"] },
    { id: "s3", name: "Teollisuushalli Rusko", requiredSkills: ["perus", "lattiapesu"] },
];

export const shifts = [
    { id: "v0", siteId: "s3", employeeId: "e3", start: "2026-12-03T17:00",
        end: "2026-12-03T22:00", status: "assigned" },
    { id: "v1", siteId: "s1", employeeId: "e2", start: "2026-12-04T07:00",
        end: "2026-12-04T15:00", status: "assigned" },
    { id: "v2", siteId: "s2", employeeId: "e1", start: "2026-12-04T06:00",
        end: "2026-12-04T14:00", status: "assigned" },
    { id: "v3", siteId: "s3", employeeId: "e5", start: "2026-12-04T17:00",
        end: "2026-12-04T22:00", status: "assigned" },
    { id: "v4", siteId: "s1", employeeId: "e6", start: "2026-12-04T17:00",
        end: "2026-12-04T22:00", status: "assigned" },
    { id: "v5", siteId: "s3", employeeId: "e4", start: "2026-12-04T06:00",
        end: "2026-12-04T14:00", status: "assigned" },
];