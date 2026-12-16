import type { ShowCardData } from '../types/tvmaze';
import { ShowCard } from './ShowCard';

interface ShowGridProps {
    shows: ShowCardData[];
    eagerCount: number;
}

export function ShowGrid({ shows, eagerCount }: ShowGridProps) {
    return (
        <ul className="show-grid">
            {shows.map((show, index) => (
                <ShowCard
                    key={show.id}
                    show={show}
                    eager={index < eagerCount}
                />
            ))}
        </ul>
    );
}
