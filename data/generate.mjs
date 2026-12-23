// Writes invented student records. The generator is seeded, so every run gives the same files.
import { writeFileSync } from 'node:fs';

const PROGRAMMES = ['Computer Science', 'Software Engineering', 'Data Science', 'Cybersecurity', 'Media Technologies', 'IT Management', 'Electronics', 'Digital Journalism'];
const CODES = ['CS', 'SE', 'DS', 'CY', 'MT', 'IM', 'EL', 'DJ'];
const MALE = ['Alikhan', 'Arman', 'Askar', 'Bauyrzhan', 'Daniyar', 'Dias', 'Eldar', 'Ilyas', 'Madi', 'Nurlan', 'Olzhas', 'Rustam', 'Sanzhar', 'Temirlan', 'Timur', 'Yerlan'];
const FEMALE = ['Aida', 'Aigerim', 'Aliya', 'Aruzhan', 'Asel', 'Dana', 'Dinara', 'Gulnaz', 'Kamila', 'Laura', 'Madina', 'Saltanat', 'Sholpan', 'Togzhan', 'Zarina', 'Zhanel'];
const SURNAMES = ['Abenov', 'Akhmetov', 'Alimov', 'Baimukhanov', 'Bekov', 'Dosanov', 'Ermekov', 'Iskakov', 'Kairatov', 'Kaliyev', 'Kassymov', 'Mukhamedov', 'Nurlanov', 'Omarov', 'Ospanov', 'Rakhimov', 'Sadykov', 'Seitov', 'Suleimenov', 'Tulegenov', 'Umarov', 'Yessenov', 'Zhaksybekov', 'Zhumabayev'];
/** How far the average GPA of each programme lies from the common one. */
const GPA_SHIFT = [0.12, 0.05, 0.2, -0.08, -0.02, -0.15, -0.22, 0.1];
const GROUP_SIZE = 25;

function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generate(count) {
  const random = createRandom(2026);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  return Array.from({ length: count }, (_, i) => {
    const group = Math.floor(i / GROUP_SIZE);
    const programme = group % PROGRAMMES.length;
    const year = 1 + (Math.floor(group / PROGRAMMES.length) % 4);
    const isFemale = random() < 0.5;
    const attendance = Math.round(clamp(84 + normal() * 10, 30, 100));
    const gpa = Number(clamp(2.9 + GPA_SHIFT[programme] + (attendance - 84) * 0.03 + normal() * 0.45, 0.5, 4).toFixed(2));
    const roll = random();
    return {
      id: `S${String(100001 + i)}`,
      name: `${pick(SURNAMES)}${isFemale ? 'a' : ''} ${pick(isFemale ? FEMALE : MALE)}`,
      programme: PROGRAMMES[programme],
      group: `${CODES[programme]}-${27 - year}${String(1 + Math.floor(group / 32)).padStart(2, '0')}`,
      year,
      gpa,
      attendance,
      credits: clamp((year - 1) * 60 + Math.round(20 + random() * 10) - (gpa < 2 ? 10 : 0), 0, 240),
      enrolled: `${2027 - year}-08-${String(10 + Math.floor(random() * 16))}`,
      status: gpa < 1.6 && roll < 0.6 ? 'Probation' : roll < 0.95 ? 'Active' : 'On leave',
    };
  });
}

for (const count of [2000, 5000, 10000]) {
  writeFileSync(new URL(`../public/students-${count}.json`, import.meta.url), JSON.stringify(generate(count)));
}
