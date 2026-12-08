export function parseDurationToMinutes(duration) {
  if (!duration) return 0;
  if (typeof duration === "number") return Math.round(duration / 60);

  const str = String(duration).trim();
  if (/^\d+$/.test(str)) return Math.round(Number(str) / 60);

  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/i.exec(str);
  if (!match) return 0;

  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  return Math.round(hours * 60 + minutes + seconds / 60);
}

export function formatRuntime(minutes) {
  const mins = Number(minutes) || 0;
  if (mins <= 0) return "";
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hrs === 0) return `${rem}m`;
  if (rem === 0) return `${hrs}h`;
  return `${hrs}h ${rem}m`;
}
