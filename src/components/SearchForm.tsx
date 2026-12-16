import { useState, type ChangeEvent, type FormEvent } from 'react';

interface SearchFormProps {
    initialQuery: string;
    onSearch: (query: string) => void;
}

export function SearchForm({ initialQuery, onSearch }: SearchFormProps) {
    const [value, setValue] = useState(initialQuery);
    const [prevQuery, setPrevQuery] = useState(initialQuery);

    if (initialQuery !== prevQuery) {
        setPrevQuery(initialQuery);
        setValue(initialQuery);
    }

    function handleChange(event: ChangeEvent<HTMLInputElement>): void {
        const next = event.target.value;
        setValue(next);
        if (next.trim() === '' && initialQuery !== '') {
            onSearch('');
        }
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        onSearch(value.trim());
    }

    return (
        <form className="search-form" role="search" onSubmit={handleSubmit}>
            <label htmlFor="search-input" className="visually-hidden">
                Назва серіалу
            </label>
            <input
                type="search"
                id="search-input"
                name="q"
                placeholder="Назва серіалу, наприклад Breaking Bad"
                autoComplete="off"
                value={value}
                onChange={handleChange}
            />
            <button type="submit" className="button-primary">
                Шукати
            </button>
        </form>
    );
}
