import { useEffect, useState } from 'react';
import { isAbortError } from '../api/tvmaze';

type Result<T> = { ok: true; data: T } | { ok: false; error: unknown };

interface Settled<T> {
    load: unknown;
    attempt: number;
    result: Result<T>;
}

export type AsyncState<T> =
    | { status: 'loading' }
    | { status: 'success'; data: T }
    | { status: 'error'; error: unknown };

export function useAsync<T>(load: (signal: AbortSignal) => Promise<T>): {
    state: AsyncState<T>;
    retry: () => void;
} {
    const [attempt, setAttempt] = useState(0);
    const [settled, setSettled] = useState<Settled<T> | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        load(controller.signal).then(
            (data) => {
                setSettled({ load, attempt, result: { ok: true, data } });
            },
            (error: unknown) => {
                if (isAbortError(error)) return;
                setSettled({ load, attempt, result: { ok: false, error } });
            },
        );

        return () => controller.abort();
    }, [load, attempt]);

    const isCurrent =
        settled !== null &&
        settled.load === load &&
        settled.attempt === attempt;

    let state: AsyncState<T> = { status: 'loading' };
    if (isCurrent) {
        state = settled.result.ok
            ? { status: 'success', data: settled.result.data }
            : { status: 'error', error: settled.result.error };
    }

    return { state, retry: () => setAttempt((value) => value + 1) };
}
