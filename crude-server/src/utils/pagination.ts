export function getPagingParams(page = 1, pageSize = 20) {
  const p = Math.max(1, Math.floor(page));
  const ps = Math.min(100, Math.max(1, Math.floor(pageSize)));
  return { skip: (p - 1) * ps, take: ps };
}
