import fs from "fs";

const FILE = "./data/gameMemory.json";

export function loadMemory() {
  if (!fs.existsSync(FILE)) return [];
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

export function saveMemory(memory) {
  fs.writeFileSync(FILE, JSON.stringify(memory, null, 2));
}

export function updateMemory(newPlay, limit = 10) {
  const memory = loadMemory();
  memory.push(newPlay);
  if (memory.length > limit) memory.shift();
  saveMemory(memory);
  return memory;
}
