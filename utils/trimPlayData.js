/**
 * Trims and normalizes a raw play object from the feed to a simpler structure.
 * @param {Object} rawPlay - The raw play object from the data feed.
 * @returns {Object|null} The trimmed play object or null if input is falsy.
 */
export function trimPlayData(rawPlay) {
  if (!rawPlay) return null;

  return {
    id: rawPlay.id,
    sequenceNumber: rawPlay.sequenceNumber,
    text: rawPlay.text,
    shortText: rawPlay.shortText,
    team: rawPlay.team?.displayName,
    period: rawPlay.period?.number,
    clock: rawPlay.clock?.displayValue,
    down: rawPlay.start?.down,
    distance: rawPlay.start?.distance,
    yardsToEndzone: rawPlay.end?.yardsToEndzone,
    scoringPlay: rawPlay.scoringPlay
  };
}
