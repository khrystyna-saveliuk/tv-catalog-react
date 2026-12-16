import { Link } from 'react-router';
import type { ShowCardData } from '../types/tvmaze';
import { Icon } from './Icon';

interface ShowCardProps {
    show: ShowCardData;
    eager?: boolean;
}

export function ShowCard({ show, eager = false }: ShowCardProps) {
    const year = show.premiered?.slice(0, 4);
    const genres = show.genres.slice(0, 2).join(', ');
    const rating = show.rating.average;

    return (
        <li className="show-card">
            <Link to={`/show/${show.id}`}>
                {show.image ? (
                    <img
                        src={show.image.medium}
                        alt=""
                        width={210}
                        height={295}
                        loading={eager ? 'eager' : 'lazy'}
                        fetchPriority={eager ? 'high' : undefined}
                    />
                ) : (
                    <div className="poster-placeholder" aria-hidden="true" />
                )}
                <h3>{show.name}</h3>
            </Link>
            <div className="show-card__meta">
                <p className="show-card__stats">
                    <span className="show-card__rating">
                        {rating !== null ? (
                            <>
                                <Icon name="star" />
                                <span className="visually-hidden">
                                    Рейтинг:{' '}
                                </span>
                                {rating.toFixed(1)}
                            </>
                        ) : (
                            'Без рейтингу'
                        )}
                    </span>
                    {year && <span>{year}</span>}
                </p>
                {genres && <p className="show-card__genres">{genres}</p>}
            </div>
        </li>
    );
}
