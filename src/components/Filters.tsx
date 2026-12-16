import { useState } from 'react';
import { isSortKey, type SortKey } from '../utils/filters';

interface CheckboxGroupProps<T extends string | number> {
    name: string;
    legend: string;
    options: { value: T; label: string }[];
    selected: T[];
    onToggle: (value: T) => void;
}

function CheckboxGroup<T extends string | number>({
    name,
    legend,
    options,
    selected,
    onToggle,
}: CheckboxGroupProps<T>) {
    return (
        <fieldset>
            <legend className="visually-hidden">{legend}</legend>
            <div className="checkbox-list">
                {options.map((option) => (
                    <label key={option.value} className="checkbox">
                        <input
                            type="checkbox"
                            name={name}
                            value={option.value}
                            checked={selected.includes(option.value)}
                            onChange={() => onToggle(option.value)}
                        />
                        <span>{option.label}</span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

interface FiltersProps {
    genres: string[];
    decades: number[];
    selectedGenres: string[];
    selectedDecades: number[];
    sort: SortKey;
    onToggleGenre: (genre: string) => void;
    onToggleDecade: (decade: number) => void;
    onSortChange: (sort: SortKey) => void;
    onReset: () => void;
}

export function Filters({
    genres,
    decades,
    selectedGenres,
    selectedDecades,
    sort,
    onToggleGenre,
    onToggleDecade,
    onSortChange,
    onReset,
}: FiltersProps) {
    const [genresOpen, setGenresOpen] = useState(false);
    const [decadesOpen, setDecadesOpen] = useState(false);

    function handleReset(): void {
        setGenresOpen(false);
        setDecadesOpen(false);
        onReset();
    }
    return (
        <section className="filters" aria-labelledby="filters-title">
            <h2 id="filters-title" className="visually-hidden">
                Фільтри та сортування
            </h2>

            <div className="filters__bar">
                <details
                    className="filter-group"
                    open={genresOpen}
                    onToggle={(event) =>
                        setGenresOpen(event.currentTarget.open)
                    }
                >
                    <summary>
                        Жанри
                        <span className="filter-count">
                            {selectedGenres.length > 0
                                ? `(${selectedGenres.length})`
                                : ''}
                        </span>
                    </summary>
                    <CheckboxGroup
                        name="genre"
                        legend="Жанри"
                        options={genres.map((genre) => ({
                            value: genre,
                            label: genre,
                        }))}
                        selected={selectedGenres}
                        onToggle={onToggleGenre}
                    />
                </details>

                <details
                    className="filter-group"
                    open={decadesOpen}
                    onToggle={(event) =>
                        setDecadesOpen(event.currentTarget.open)
                    }
                >
                    <summary>
                        Десятиліття
                        <span className="filter-count">
                            {selectedDecades.length > 0
                                ? `(${selectedDecades.length})`
                                : ''}
                        </span>
                    </summary>
                    <CheckboxGroup
                        name="decade"
                        legend="Десятиліття виходу"
                        options={decades.map((decade) => ({
                            value: decade,
                            label: `${decade}-ті`,
                        }))}
                        selected={selectedDecades}
                        onToggle={onToggleDecade}
                    />
                </details>

                <div className="filters__sort">
                    <label htmlFor="sort-select">Сортування</label>
                    <select
                        id="sort-select"
                        name="sort"
                        value={sort}
                        onChange={(event) => {
                            if (isSortKey(event.target.value)) {
                                onSortChange(event.target.value);
                            }
                        }}
                    >
                        <option value="rating">Спочатку найвище оцінені</option>
                        <option value="newest">Спочатку найновіші</option>
                        <option value="oldest">Спочатку найстаріші</option>
                    </select>
                </div>

                <button type="button" onClick={handleReset}>
                    Скинути фільтри
                </button>
            </div>
        </section>
    );
}
