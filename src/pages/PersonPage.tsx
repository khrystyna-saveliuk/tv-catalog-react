import { useCallback, useMemo } from 'react';
import { useParams } from 'react-router';
import {
    ApiError,
    getErrorMessage,
    getPerson,
    getPersonShows,
} from '../api/tvmaze';
import { ShowGrid } from '../components/ShowGrid';
import { ErrorMessage, Loading } from '../components/Status';
import { useAsync, type AsyncState } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { PersonDetails, Show } from '../types/tvmaze';
import { formatDate, getAge } from '../utils/date';
import { sortShows } from '../utils/filters';
import { parseId } from '../utils/url';

function getSummary(shows: Show[]): [string, string][] {
    const items: [string, string][] = [['Серіалів', String(shows.length)]];

    const years = shows
        .map((show) => Number(show.premiered?.slice(0, 4)))
        .filter((year) => year > 0);
    if (years.length > 0) {
        const first = Math.min(...years);
        const last = Math.max(...years);
        items.push([
            'Роки роботи',
            first === last ? String(first) : `${first}–${last}`,
        ]);
    }

    const rated = shows.filter((show) => show.rating.average !== null);
    if (rated.length > 0) {
        const best = rated.reduce((a, b) =>
            (b.rating.average ?? 0) > (a.rating.average ?? 0) ? b : a,
        );
        items.push([
            'Найвище оцінений',
            `${best.name} (${best.rating.average})`,
        ]);
    }

    return items;
}

interface PersonShowsProps {
    state: AsyncState<Show[]>;
    shows: Show[];
    onRetry: () => void;
}

function PersonShows({ state, shows, onRetry }: PersonShowsProps) {
    return (
        <section aria-labelledby="person-shows-title">
            <h2 id="person-shows-title">Серіали з участю</h2>
            <div role="status" aria-live="polite">
                {state.status === 'loading' && <Loading />}
                {state.status === 'error' && (
                    <ErrorMessage
                        message={getErrorMessage(state.error)}
                        onRetry={onRetry}
                    />
                )}
                {state.status === 'success' &&
                    shows.length === 0 &&
                    'Інформація про ролі відсутня.'}
            </div>
            {shows.length > 0 && <ShowGrid shows={shows} eagerCount={4} />}
        </section>
    );
}

function PersonDetailsView({ person }: { person: PersonDetails }) {
    useDocumentTitle(`${person.name} — Серіали`);

    const load = useCallback(
        (signal: AbortSignal) => getPersonShows(person.id, signal),
        [person.id],
    );
    const { state, retry } = useAsync(load);
    const shows = useMemo(
        () =>
            state.status === 'success' ? sortShows(state.data, 'newest') : [],
        [state],
    );

    const items: [string, string][] = [];
    if (person.birthday) {
        items.push(['Дата народження', formatDate(person.birthday)]);
    }
    if (person.deathday) {
        items.push(['Дата смерті', formatDate(person.deathday)]);
    }
    if (person.birthday) {
        items.push([
            person.deathday ? 'Вік на момент смерті' : 'Вік',
            String(getAge(person.birthday, person.deathday)),
        ]);
    }
    if (person.country) items.push(['Країна', person.country.name]);
    if (shows.length > 0) items.push(...getSummary(shows));

    return (
        <article className="show-details" aria-labelledby="person-title">
            <div className="show-hero">
                <img
                    className="show-hero__poster"
                    src={person.image?.medium}
                    alt={`Фото: ${person.name}`}
                    width={210}
                    height={295}
                    hidden={!person.image}
                />
                <div className="show-hero__info">
                    <h1 id="person-title">{person.name}</h1>
                    {items.length > 0 ? (
                        <dl className="show-meta show-meta--list">
                            {items.map(([term, value]) => (
                                <div key={term}>
                                    <dt>{term}</dt>
                                    <dd>{value}</dd>
                                </div>
                            ))}
                        </dl>
                    ) : (
                        state.status !== 'loading' && (
                            <p>Додаткової інформації немає.</p>
                        )
                    )}
                </div>
            </div>
            <PersonShows state={state} shows={shows} onRetry={retry} />
        </article>
    );
}

function PersonLoader({ personId }: { personId: number }) {
    const load = useCallback(
        (signal: AbortSignal) => getPerson(personId, signal),
        [personId],
    );
    const { state, retry } = useAsync(load);

    if (state.status === 'success') {
        return <PersonDetailsView key={state.data.id} person={state.data} />;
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

export function PersonPage() {
    const { id } = useParams();
    const personId = parseId(id);

    if (personId === null) {
        return (
            <div id="status" role="status" aria-live="polite">
                <ErrorMessage message="Некоректне посилання на актора. Поверніться на головну й оберіть серіал зі списку." />
            </div>
        );
    }

    return <PersonLoader personId={personId} />;
}
