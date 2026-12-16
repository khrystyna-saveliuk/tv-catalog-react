export function parseShowId(raw: string | undefined): number | null {
    if (raw === undefined || !/^\d+$/.test(raw)) return null;
    const id = Number(raw);
    return id > 0 ? id : null;
}
