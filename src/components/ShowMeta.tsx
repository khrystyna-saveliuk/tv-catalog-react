import type { Show } from '../types/tvmaze';

const STATUS_LABELS: Record<string, string> = {
    Running: 'Виходить',
    Ended: 'Завершено',
    'To Be Determined': 'Ще не визначено',
    'In Development': 'У розробці',
};

export function ShowMeta({ show }: { show: Show }) {
    const items: [string, string][] = [
        [
            'Рейтинг',
            show.rating.average !== null
                ? String(show.rating.average)
                : 'Без рейтингу',
        ],
        ['Статус', STATUS_LABELS[show.status] ?? show.status],
    ];

    if (show.premiered) items.push(['Прем’єра', show.premiered.slice(0, 4)]);
    if (show.genres.length > 0) items.push(['Жанри', show.genres.join(', ')]);
    if (show.language) items.push(['Мова', show.language]);

    return (
        <dl className="show-meta">
            {items.map(([term, value]) => (
                <div key={term}>
                    <dt>{term}</dt>
                    <dd>{value}</dd>
                </div>
            ))}
        </dl>
    );
}
