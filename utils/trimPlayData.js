export function trimPlayData(rawPlay) {
  if (!rawPlay) return null;

  return {
    id: rawPlay.id,
    text: rawPlay.text,
    shortText: rawPlay.shortText,
    team: rawPlay.team?.displayName,
    period: rawPlay.period?.number,
    clock: rawPlay.clock?.displayValue,
    down: rawPlay.start?.down,
    distance: rawPlay.start?.distance,
    yardsToEndzone: rawPlay.end?.yardsToEndzone,
    scoringPlay: rawPlay.scoringPlay,
    participants: (rawPlay.participants || []).map(p => ({
      name: p.athlete?.displayName,
      role: p.type
    }))
  };
}
