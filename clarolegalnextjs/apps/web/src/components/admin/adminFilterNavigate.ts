export function urlFromAdminFilterForm(path: string, form: HTMLFormElement): string {
  const data = new FormData(form);
  const params = new URLSearchParams();
  for (const [key, value] of data.entries()) {
    const v = String(value).trim();
    if (v) {
      params.set(key, v);
    }
  }
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}