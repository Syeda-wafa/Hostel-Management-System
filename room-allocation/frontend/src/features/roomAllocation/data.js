

// ---------------------------------------------------------------------------
// Seed data + helpers for the Room Allocation feature.
// Extracted so any page (Dashboard, Rooms, Students...) can read the same
// shape of data instead of each one inventing its own mock data.
// ---------------------------------------------------------------------------

export const initialRooms = [
  { id: "R101", floor: 1, block: "A", capacity: 2, type: "Double" },
  { id: "R102", floor: 1, block: "A", capacity: 2, type: "Double" },
  { id: "R103", floor: 1, block: "A", capacity: 3, type: "Triple" },
  { id: "R104", floor: 1, block: "A", capacity: 1, type: "Single" },
  { id: "R201", floor: 2, block: "B", capacity: 2, type: "Double" },
  { id: "R202", floor: 2, block: "B", capacity: 2, type: "Double" },
  { id: "R203", floor: 2, block: "B", capacity: 3, type: "Triple" },
  { id: "R204", floor: 2, block: "B", capacity: 2, type: "Double", maintenance: true },
  { id: "R301", floor: 3, block: "C", capacity: 1, type: "Single" },
  { id: "R302", floor: 3, block: "C", capacity: 2, type: "Double" },
  { id: "R303", floor: 3, block: "C", capacity: 3, type: "Triple" },
  { id: "R304", floor: 3, block: "C", capacity: 2, type: "Double" },
];

const firstNames = ["Ali", "Bilal", "Hamza", "Usman", "Ahmed", "Zara", "Ayesha", "Sana", "Fatima", "Noman"];
const lastNames = ["Raza", "Khan", "Tariq", "Malik", "Iqbal", "Shah", "Farooq", "Aslam", "Nawaz", "Hussain"];

export function makeEmail(name) {
  return name.toLowerCase().replace(/\s+/g, ".") + "@safex.edu.pk";
}

export function seedStudents() {
  const names = firstNames.map((f, i) => `${f} ${lastNames[i]}`);
  return names.map((name, i) => ({
    id: `S${100 + i}`,
    name,
    email: makeEmail(name),
    roomId: null,
    status: "unassigned", // unassigned | pending | allocated
    preferredType: ["Single", "Double", "Triple"][i % 3],
    requestedOn: null,
  }));
}

const seedAssignments = [
  ["S100", "R101"], ["S101", "R101"], ["S102", "R102"], ["S103", "R103"],
  ["S104", "R103"], ["S105", "R201"], ["S106", "R202"],
];

export function buildInitialState() {
  const students = seedStudents();
  const rooms = initialRooms.map(r => ({ ...r, occupants: [] }));

  seedAssignments.forEach(([sid, rid]) => {
    const student = students.find(s => s.id === sid);
    const room = rooms.find(r => r.id === rid);
    if (student && room && room.occupants.length < room.capacity) {
      student.roomId = rid;
      student.status = "allocated";
      room.occupants.push(sid);
    }
  });

  students[7].status = "pending";
  students[7].requestedOn = "2026-07-14";
  students[8].status = "pending";
  students[8].requestedOn = "2026-07-15";

  return { students, rooms };
}