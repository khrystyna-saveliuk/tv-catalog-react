import { useState } from 'react';
import type { ListKey, SavedShow } from '../types/library';
import type { ShowCardData } from '../types/tvmaze';
import {
    findShow,
    loadLibrary,
    saveLibrary,
    toggleFavorite,
    toggleList,
} from '../utils/library';
import { Icon } from './Icon';

const LIST_NAMES: Record<ListKey, string> = {
    want: 'Хочу подивитись',
    watched: 'Переглянуто',
};

const SAVE_ERROR =
    'Не вдалося зберегти зміни: сховище браузера недоступне. Вони діють лише поки відкрита ця сторінка.';

export function LibraryActions({ show }: { show: ShowCardData }) {
    const [library, setLibrary] = useState<SavedShow[]>(loadLibrary);
    const [message, setMessage] = useState('');

    const saved = findShow(library, show.id);
    const isWant = saved?.want === true;
    const isWatched = saved?.watched === true;
    const isFavorite = saved?.favorite === true;

    function apply(next: SavedShow[], text: string): void {
        setLibrary(next);
        setMessage(saveLibrary(next) ? text : SAVE_ERROR);
    }

    function changeList(list: ListKey): void {
        const wasIn = saved?.[list] === true;
        const losesFavorite =
            list === 'watched' && wasIn && saved?.favorite === true;

        let text = `${wasIn ? 'Прибрано з' : 'Додано до'} «${LIST_NAMES[list]}».`;
        if (losesFavorite) text += ' Серіал також прибрано з улюбленого.';

        apply(toggleList(library, show, list), text);
    }

    function changeFavorite(): void {
        apply(
            toggleFavorite(library, show.id),
            isFavorite ? 'Прибрано з улюбленого.' : 'Додано до улюбленого.',
        );
    }

    const favoriteLabel = isFavorite
        ? 'Прибрати з улюбленого'
        : 'Додати до улюбленого';

    return (
        <>
            <div
                className="library-actions"
                role="group"
                aria-label="Моя бібліотека"
            >
                <button
                    type="button"
                    className="pill"
                    data-active={isWant}
                    onClick={() => changeList('want')}
                >
                    <Icon name={isWant ? 'check' : 'plus'} />
                    {isWant
                        ? `Прибрати з «${LIST_NAMES.want}»`
                        : `Додати до «${LIST_NAMES.want}»`}
                </button>
                <button
                    type="button"
                    className="pill"
                    data-active={isWatched}
                    onClick={() => changeList('watched')}
                >
                    <Icon name={isWatched ? 'check' : 'plus'} />
                    {isWatched
                        ? `Прибрати з «${LIST_NAMES.watched}»`
                        : `Додати до «${LIST_NAMES.watched}»`}
                </button>
                <button
                    type="button"
                    className="icon-button"
                    data-active={isFavorite}
                    disabled={!isWatched}
                    aria-describedby="favorite-hint"
                    aria-label={favoriteLabel}
                    title={favoriteLabel}
                    onClick={changeFavorite}
                >
                    <Icon name="heart" filled={isFavorite} />
                </button>
            </div>
            <p id="favorite-hint" className="library-hint" hidden={isWatched}>
                Щоб додати до улюбленого, спочатку позначте серіал переглянутим.
            </p>
            <p id="library-message" role="status">
                {message}
            </p>
        </>
    );
}
