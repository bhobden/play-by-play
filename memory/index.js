/**
 * Memory management module for play-by-play commentary system.
 * Handles in-memory cache, deduplication, sorting, and async file I/O.
 * @module memory/index
 */
import { promises as fs } from "fs";
import path from "path";

const MEMORY_FILE = path.resolve("./data/gameMemory.json");

let memoryCache = [];
let memoryIdSet = new Set();

/**
 * Loads memory from disk into in-memory cache and set, sorted by sequenceNumber.
 * @async
 * @returns {Promise<void>}
 */
export async function load() {
  try {
    const data = await fs.readFile(MEMORY_FILE, "utf-8");
    memoryCache = JSON.parse(data);
  } catch (e) {
    memoryCache = [];
  }
  memoryCache.sort((a, b) => (b.sequenceNumber || 0) - (a.sequenceNumber || 0));
  memoryIdSet = new Set(memoryCache.map(p => p.id));
}

/**
 * Writes the current memory cache to disk asynchronously.
 * @private
 * @async
 * @param {Object} newEntry - The new play entry (not used, but kept for compatibility).
 * @returns {Promise<void>}
 */
async function updateMemoryFile(newEntry) {
  // Only write the full cache for simplicity
  await fs.writeFile(MEMORY_FILE, JSON.stringify(memoryCache, null, 2), "utf-8");
}

/**
 * Adds a play to memory (sorted, deduped, updates file).
 * @async
 * @param {Object} newEntry - The play object to add.
 * @returns {Promise<void>}
 */
export async function add(newEntry) {
  if (memoryIdSet.has(newEntry.id)) return;
  let inserted = false;
  for (let i = 0; i < memoryCache.length; i++) {
    if ((newEntry.sequenceNumber || 0) > (memoryCache[i].sequenceNumber || 0)) {
      memoryCache.splice(i, 0, newEntry);
      inserted = true;
      break;
    }
  }
  if (!inserted) memoryCache.push(newEntry);
  memoryIdSet.add(newEntry.id);
  await updateMemoryFile(newEntry);
}

/**
 * Returns the latest n plays from memory (sorted by sequenceNumber descending).
 * @param {number} [n=100] - Number of plays to return.
 * @returns {Object[]} Array of play objects.
 */
export function getLatest(n = 100) {
  return memoryCache.slice(0, n);
}

/**
 * Checks if a play with the given id exists in memory.
 * @param {string|number} id - The play id to check.
 * @returns {boolean} True if the play exists, false otherwise.
 */
export function exists(id) {
  return memoryIdSet.has(id);
}
