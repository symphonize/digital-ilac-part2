// Workers registered with the Board before ILAC, with their BOCW numbers. Loaded with the starting data.
const names = [
  ["Annapureddy Sai Kumar", "male", "Mason", "registered", 180], ["Bandi Ramu", "male", "Helper", "registered", 25],
  ["Chinta Venkata Ramana", "male", "Electrician", "registered", 640], ["Eluri Nagamani", "female", "Helper", "registered", -20],
  ["Gorantla Suresh", "male", "Bar bender", "applied", null], ["Kakarla Padma", "female", "Painter", "registered", 300],
  ["Nandigam Prasad", "male", "Carpenter", "not_registered", null], ["Ravuri Anjaneyulu", "male", "Mason", "registered", 90],
  ["Tadikonda Satyam", "male", "Plumber", "registered", 500], ["Vemula Rajeswari", "female", "Helper", "registered", 55],
  ["Yerra Koteswara Rao", "male", "Welder", "registered", -200], ["Murali Krishna", "male", "Mason", "registered", 720],
];

export const legacyWorkers = (inDays) => names.map(([name_en, gender, occupation, bocw_status, until], i) => ({
  centre_code: "S12", name_en, gender, occupation, status: "verified", source: "walk_in",
  mobile: `97012346${String(i + 10).padStart(2, "0")}`, dob: `${1968 + (i * 3) % 24}-0${(i % 9) + 1}-1${i % 9}`,
  address: `${12 + i}-${i + 3}, ${["Mangalagiri", "Tenali", "Guntur", "Amaravati", "Narasaraopet"][i % 5]}, Guntur district`,
  bocw_status, bocw_number: bocw_status === "applied" ? `AP/GNT/BOCW/APP-${8100 + i}` : bocw_status === "not_registered" ? null : `AP/GNT/BOCW/${String(100200 + i * 37).padStart(6, "0")}`,
  bocw_valid_until: until === null ? null : inDays(until),
}));
