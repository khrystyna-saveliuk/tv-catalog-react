import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { getCast, getErrorMessage } from '../api/tvmaze';
import { useAsync } from '../hooks/useAsync';
import type { CastMember } from '../types/tvmaze';
import { ErrorMessage, Loading } from './Status';

const CAST_PREVIEW = 8;

function CastItem({ member }: { member: CastMember }) {
    return (
        <li className="cast-item">
            <Link
                to={`/person/${member.person.id}`}
                className="cast-item__link"
            >
                {member.person.image ? (
                    <img
                        src={member.person.image.medium}
                        alt=""
                        width={210}
                        height={295}
                        loading="lazy"
                    />
                ) : (
                    <div className="poster-placeholder" aria-hidden="true" />
                )}
                <p className="cast-item__name">{member.person.name}</p>
            </Link>
            <p className="cast-item__character">{member.character.name}</p>
        </li>
    );
}

function CastList({ cast }: { cast: CastMember[] }) {
    const [expanded, setExpanded] = useState(false);
    const visible = expanded ? cast : cast.slice(0, CAST_PREVIEW);

    return (
        <>
            <ul className="cast-grid">
                {visible.map((member) => (
                    <CastItem
                        key={`${member.person.id}-${member.character.id}`}
                        member={member}
                    />
                ))}
            </ul>
            {cast.length > CAST_PREVIEW && (
                <button type="button" onClick={() => setExpanded(!expanded)}>
                    {expanded ? 'Сховати' : `Показати всіх (${cast.length})`}
                </button>
            )}
        </>
    );
}

export function CastSection({ showId }: { showId: number }) {
    const load = useCallback(
        (signal: AbortSignal) => getCast(showId, signal),
        [showId],
    );
    const { state, retry } = useAsync(load);

    return (
        <section aria-labelledby="cast-title">
            <h2 id="cast-title">Акторський склад</h2>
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
                    'Інформація про акторський склад відсутня.'}
            </div>
            {state.status === 'success' && state.data.length > 0 && (
                <CastList cast={state.data} />
            )}
        </section>
    );
}
