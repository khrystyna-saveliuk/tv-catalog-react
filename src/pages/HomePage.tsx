import { useCallback, useState } from 'react';
import { getErrorMessage, getShowsPage } from '../api/tvmaze';
import { ShowGrid } from '../components/ShowGrid';
import { ErrorMessage, Loading } from '../components/Status';
import { EAGER_IMAGES, HOME_PAGE_SIZE } from '../config';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { Show } from '../types/tvmaze';

const NO_SHOWS: Show[] = [];

export function HomePage() {
    useDocumentTitle('Серіали: каталог');

    const load = useCallback(
        (signal: AbortSignal) => getShowsPage(0, signal),
        [],
    );
    const { state, retry } = useAsync(load);
    const [visibleCount, setVisibleCount] = useState(HOME_PAGE_SIZE);

    const shows = state.status === 'success' ? state.data : NO_SHOWS;
    const visible = shows.slice(0, visibleCount);

    return (
        <>
            <h1>Знайдіть свій наступний серіал</h1>

            <section aria-labelledby="results-title">
                <h2 id="results-title" className="visually-hidden">
                    Серіали
                </h2>
                <div id="status" role="status" aria-live="polite">
                    {state.status === 'loading' && <Loading />}
                    {state.status === 'error' && (
                        <ErrorMessage
                            message={getErrorMessage(state.error)}
                            onRetry={retry}
                        />
                    )}
                    {state.status === 'success' &&
                        `Показано ${visible.length} з ${shows.length}`}
                </div>
                {visible.length > 0 && (
                    <>
                        <ShowGrid shows={visible} eagerCount={EAGER_IMAGES} />
                        {visible.length < shows.length && (
                            <button
                                type="button"
                                onClick={() =>
                                    setVisibleCount(
                                        (count) => count + HOME_PAGE_SIZE,
                                    )
                                }
                            >
                                Показати ще
                            </button>
                        )}
                    </>
                )}
            </section>
        </>
    );
}
