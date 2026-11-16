export function readStoredInteger(key: string): number {
  try {
    const saved = Number(localStorage.getItem(key));
    return Number.isSafeInteger(saved) && saved >= 0 ? saved : 0;
  } catch {
    return 0;
  }
}

export function writeStoredInteger(key: string, value: number): void {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Если хранилище недоступно, вызывающий код держит значение в памяти.
  }
}
