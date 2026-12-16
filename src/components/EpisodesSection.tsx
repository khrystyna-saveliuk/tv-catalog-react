import { useCallback, useMemo, useState } from 'react';
import { getEpisodes, getErrorMessage } from '../api/tvmaze';
import { useAsync } from '../hooks/useAsync';
import type { Episode } from '../types/tvmaze';
import { groupBySeason } from '../utils/episodes';
import { ErrorMessage, Loading } from './Status';

function formatDate(airdate: string): string {
    return new Date(`${airdate}T00:00:00Z`).toLocaleDateString('uk-UA', {
        dateStyle: 'long',
        timeZone: 'UTC',
    });
}

function EpisodeItem({ episode }: { episode: Episode }) {
    return (
        <li className="episode">
            <p className="episode__title">
                {episode.number !== null
                    ? `${episode.number}. ${episode.name}`
                    : episode.name}
            </p>
            {(episode.airdate || episode.runtime) && (
                <p className="episode__meta">
                    {episode.airdate && (
                        <time dateTime={episode.airdate}>
                            {formatDate(episode.airdate)}
                        </time>
                    )}
                    {episode.runtime && <span>{episode.runtime} хв</span>}
                </p>
            )}
        </li>
    );
}

function SeasonList({ episodes }: { episodes: Episode[] }) {
    const seasons = useMemo(() => groupBySeason(episodes), [episodes]);
    const [chosen, setChosen] = useState<number | null>(null);

    const seasonNumbers = [...seasons.keys()];
    const season = chosen ?? seasonNumbers[0];
    const items = seasons.get(season) ?? [];

    return (
        <>
            <div className="season-controls">
                <label htmlFor="season-select">Сезон</label>
                <select
                    id="season-select"
                    value={season}
                    onChange={(event) => setChosen(Number(event.target.value))}
                >
                    {seasonNumbers.map((number) => (
                        <option key={number} value={number}>
                            Сезон {number}
                        </option>
                    ))}
                </select>
            </div>
            <p role="status" aria-live="polite">
                Сезон {season}, епізодів: {items.length}
            </p>
            <ol className="episode-list">
                {items.map((episode) => (
                    <EpisodeItem key={episode.id} episode={episode} />
                ))}
            </ol>
        </>
    );
}

export function EpisodesSection({ showId }: { showId: number }) {
    const load = useCallback(
        (signal: AbortSignal) => getEpisodes(showId, signal),
        [showId],
    );
    const { state, retry } = useAsync(load);

    return (
        <section aria-labelledby="episodes-title">
            <h2 id="episodes-title">Епізоди</h2>
            <div role="status" aria-live="polite">
                {state.status === 'loading' && <Loading />}
                {state.status === 'error' && (
                    <ErrorMessage
                        message={getErrorMessage(state.error)}
                        onRetry={retry}
                    />
                )}
                {state.status === 'success' &&
                    state.data.length === 0 &&
                    'Інформація про епізоди відсутня.'}
            </div>
            {state.status === 'success' && state.data.length > 0 && (
                <SeasonList episodes={state.data} />
            )}
        </section>
    );
}
