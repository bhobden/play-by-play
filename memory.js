import fs from "fs";

const FILE = "./data/gameMemory.json";

export function loadMemory() {
  if (!fs.existsSync(FILE)) return [];
  return JSON.parse(fs.readFileSync(FILE, "utf8")) || [];
}

export function saveMemory(memory) {
  fs.writeFileSync(FILE, JSON.stringify(memory, null, 2));
}

export function updateMemory(newPlay) {
  const memory = loadMemory();
  memory.push(newPlay);
  saveMemory(memory);
  return memory;
}
