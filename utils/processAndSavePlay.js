/**
 * Processes a play: checks for existence, generates commentary, and saves to memory if new.
 * @param {Object} play - The play object to process.
 * @param {Function} [getContext] - Optional function to get context array for commentary.
 * @returns {Promise<boolean>} True if processed and saved, false if skipped.
 */
import { trimPlayData } from "./trimPlayData.js";
import { add, getLatest, exists } from "../memory/index.js";
import { generateCommentary } from "../commentary/index.js";

export async function processAndSavePlay(play, getContext = () => getLatest(1000)) {
  const trimmed = trimPlayData(play);
  if (await exists(trimmed.id)) return false;
  const context = getContext();
  const commentary = await generateCommentary(trimmed, context);
  commentary.id = trimmed.id;
  commentary.sort = trimmed.sequenceNumber || 10000000;
  commentary.text = trimmed.text || trimmed.shortText;
  commentary.team = trimmed.team || (trimmed.teams ? trimmed.teams.away : null);
  commentary.opponent = trimmed.opponent || (trimmed.teams ? trimmed.teams.home : null);
  commentary.period = trimmed.period;
  commentary.clock = trimmed.clock;
  const newEntry = { ...trimmed, commentary };
  await add(newEntry);
  return true;
}
