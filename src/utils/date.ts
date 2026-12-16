export function formatDate(date: string): string {
    return new Date(`${date}T00:00:00Z`).toLocaleDateString('uk-UA', {
        dateStyle: 'long',
        timeZone: 'UTC',
    });
}
export function getAge(birthday: string, deathday: string | null): number {
    const born = new Date(`${birthday}T00:00:00Z`);
    const end = deathday ? new Date(`${deathday}T00:00:00Z`) : new Date();

    let age = end.getUTCFullYear() - born.getUTCFullYear();
    const hadBirthday =
        end.getUTCMonth() > born.getUTCMonth() ||
        (end.getUTCMonth() === born.getUTCMonth() &&
            end.getUTCDate() >= born.getUTCDate());
    if (!hadBirthday) age -= 1;
    return age;
}
