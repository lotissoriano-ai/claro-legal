export function readQuery(value: string | string[] | undefined, max = 80) {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, max);
}