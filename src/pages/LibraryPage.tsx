import { useState } from 'react';
import { ShowGrid } from '../components/ShowGrid';
import { LIBRARY_EAGER_IMAGES, LIBRARY_PAGE_SIZE } from '../config';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { SavedShow } from '../types/library';
import { listBy, listFavorites, loadLibrary } from '../utils/library';

interface LibrarySectionProps {
    id: string;
    title: string;
    items: SavedShow[];
    emptyText: string;
    eagerCount: number;
}

function LibrarySection({
    id,
    title,
    items,
    emptyText,
    eagerCount,
}: LibrarySectionProps) {
    const [visibleCount, setVisibleCount] = useState(LIBRARY_PAGE_SIZE);
    const visible = items.slice(0, visibleCount);

    return (
        <section aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>{title}</h2>
            {items.length === 0 ? (
                <p className="empty-state">{emptyText}</p>
            ) : (
                <>
                    <ShowGrid shows={visible} eagerCount={eagerCount} />
                    {visible.length < items.length && (
                        <button
                            type="button"
                            onClick={() =>
                                setVisibleCount(
                                    (count) => count + LIBRARY_PAGE_SIZE,
                                )
                            }
                        >
                            Показати ще
                        </button>
                    )}
                </>
            )}
        </section>
    );
}

export function LibraryPage() {
    useDocumentTitle('Моя бібліотека');

    const [library] = useState(loadLibrary);

    const sections = [
        {
            id: 'favorites',
            title: 'Улюблене',
            items: listFavorites(library),
            emptyText:
                'Улюблених поки немає. Додайте до улюбленого серіал, який ви вже переглянули.',
        },
        {
            id: 'want',
            title: 'Хочу подивитись',
            items: listBy(library, 'want'),
            emptyText:
                'Поки порожньо. Знайдіть серіал на головній і додайте його сюди.',
        },
        {
            id: 'watched',
            title: 'Переглянуто',
            items: listBy(library, 'watched'),
            emptyText:
                'Поки порожньо. Позначте серіали, які ви вже подивились.',
        },
    ];
    const firstFilled = sections.findIndex(
        (section) => section.items.length > 0,
    );

    return (
        <div className="library-page">
            <h1>Моя бібліотека</h1>
            <p className="library-intro">
                Тут зібрані серіали, які ви додали зі сторінки серіалу. Списки
                зберігаються лише в цьому браузері.
            </p>
            {sections.map((section, index) => (
                <LibrarySection
                    key={section.id}
                    {...section}
                    eagerCount={
                        index === firstFilled ? LIBRARY_EAGER_IMAGES : 0
                    }
                />
            ))}
        </div>
    );
}
