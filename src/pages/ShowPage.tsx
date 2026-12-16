import { useCallback, useMemo } from 'react';
import { useParams } from 'react-router';
import { ApiError, getErrorMessage, getShow } from '../api/tvmaze';
import { ShowMeta } from '../components/ShowMeta';
import { ErrorMessage, Loading } from '../components/Status';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { Show } from '../types/tvmaze';
import { htmlToParagraphs } from '../utils/text';
import { parseShowId } from '../utils/url';
import { CastSection } from '../components/CastSection.tsx';
import { EpisodesSection } from '../components/EpisodesSection.tsx';
import { LibraryActions } from '../components/LibraryActions.tsx';

function ShowDetails({ show }: { show: Show }) {
    useDocumentTitle(`${show.name} — Серіали`);

    const paragraphs = useMemo(
        () => htmlToParagraphs(show.summary),
        [show.summary],
    );

    return (
        <article className="show-details" aria-labelledby="show-title">
            <div className="show-hero">
                <img
                    className="show-hero__poster"
                    src={show.image?.medium}
                    alt={`Постер серіалу ${show.name}`}
                    width={210}
                    height={295}
                    hidden={!show.image}
                />
                <div className="show-hero__info">
                    <h1 id="show-title">{show.name}</h1>
                    <ShowMeta show={show} />
                    <LibraryActions show={show} />
                    <div className="show-summary">
                        {paragraphs.length > 0 ? (
                            paragraphs.map((text, index) => (
                                <p key={index}>{text}</p>
                            ))
                        ) : (
                            <p>Опис відсутній.</p>
                        )}
                    </div>
                </div>
            </div>
            <CastSection showId={show.id} />
            <EpisodesSection showId={show.id} />
        </article>
    );
}

function ShowLoader({ showId }: { showId: number }) {
    const load = useCallback(
        (signal: AbortSignal) => getShow(showId, signal),
        [showId],
    );
    const { state, retry } = useAsync(load);

    if (state.status === 'success') {
        return <ShowDetails key={state.data.id} show={state.data} />;
    }

    const isNotFound =
        state.status === 'error' &&
        state.error instanceof ApiError &&
        state.error.status === 404;

    return (
        <div id="status" role="status" aria-live="polite">
            {state.status === 'loading' && <Loading />}
            {state.status === 'error' && (
                <ErrorMessage
                    message={getErrorMessage(state.error)}
                    onRetry={isNotFound ? undefined : retry}
                />
            )}
        </div>
    );
}

export function ShowPage() {
    const { id } = useParams();
    const showId = parseShowId(id);

    if (showId === null) {
        return (
            <div id="status" role="status" aria-live="polite">
                <ErrorMessage message="Некоректне посилання на серіал. Поверніться на головну й оберіть серіал зі списку." />
            </div>
        );
    }

    return <ShowLoader showId={showId} />;
}
