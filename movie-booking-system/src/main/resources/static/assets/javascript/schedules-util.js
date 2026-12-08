export function isBookableSchedule(s, now = new Date()) {
  if (!s || s.active === false) return false;
  const t = new Date(s.startTime).getTime();
  return Number.isFinite(t) && t > now.getTime();
}

export function filterBookableSchedules(list, now = new Date()) {
  return (Array.isArray(list) ? list : []).filter((s) =>
    isBookableSchedule(s, now),
  );
}
