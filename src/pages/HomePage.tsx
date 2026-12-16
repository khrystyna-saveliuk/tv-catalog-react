import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { getErrorMessage, getShowsPage, searchShows } from '../api/tvmaze';
import { Filters } from '../components/Filters';
import { SearchForm } from '../components/SearchForm';
import { ShowGrid } from '../components/ShowGrid';
import { ErrorMessage, Loading } from '../components/Status';
import { EAGER_IMAGES, HOME_PAGE_SIZE } from '../config';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { Show } from '../types/tvmaze';
import {
    filterByDecades,
    filterByGenres,
    getDecades,
    getGenres,
    sortShows,
    toggleItem,
    type SortKey,
} from '../utils/filters';

const NO_SHOWS: Show[] = [];

export function HomePage() {
    useDocumentTitle('Серіали: пошук і фільтри');

    const [searchParams, setSearchParams] = useSearchParams();
    const query = searchParams.get('q')?.trim() ?? '';

    const load = useCallback(
        (signal: AbortSignal) =>
            query ? searchShows(query, signal) : getShowsPage(0, signal),
        [query],
    );
    const { state, retry } = useAsync(load);

    const [genres, setGenres] = useState<string[]>([]);
    const [decades, setDecades] = useState<number[]>([]);
    const [sort, setSort] = useState<SortKey>('rating');
    const [visibleCount, setVisibleCount] = useState(HOME_PAGE_SIZE);

    const shows = state.status === 'success' ? state.data : NO_SHOWS;
    const genreOptions = useMemo(() => getGenres(shows), [shows]);
    const decadeOptions = useMemo(() => getDecades(shows), [shows]);
    const sorted = useMemo(
        () =>
            sortShows(
                filterByDecades(filterByGenres(shows, genres), decades),
                sort,
            ),
        [shows, genres, decades, sort],
    );
    const visible = sorted.slice(0, visibleCount);

    function resetFilters(): void {
        setGenres([]);
        setDecades([]);
        setSort('rating');
        setVisibleCount(HOME_PAGE_SIZE);
    }

    function handleSearch(next: string): void {
        setSearchParams(next ? { q: next } : {});
        resetFilters();
    }

    function handleToggleGenre(genre: string): void {
        setGenres(toggleItem(genres, genre));
        setVisibleCount(HOME_PAGE_SIZE);
    }

    function handleToggleDecade(decade: number): void {
        setDecades(toggleItem(decades, decade));
        setVisibleCount(HOME_PAGE_SIZE);
    }

    function handleSortChange(next: SortKey): void {
        setSort(next);
        setVisibleCount(HOME_PAGE_SIZE);
    }

    return (
        <>
            <h1>Знайдіть свій наступний серіал</h1>

            <SearchForm initialQuery={query} onSearch={handleSearch} />

            <Filters
                genres={genreOptions}
                decades={decadeOptions}
                selectedGenres={genres}
                selectedDecades={decades}
                sort={sort}
                onToggleGenre={handleToggleGenre}
                onToggleDecade={handleToggleDecade}
                onSortChange={handleSortChange}
                onReset={resetFilters}
            />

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
                        (sorted.length === 0
                            ? 'Нічого не знайдено. Спробуйте інший запит або зніміть фільтри.'
                            : `Показано ${visible.length} з ${sorted.length}`)}
                </div>
                {visible.length > 0 && (
                    <>
                        <ShowGrid shows={visible} eagerCount={EAGER_IMAGES} />
                        {visible.length < sorted.length && (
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
