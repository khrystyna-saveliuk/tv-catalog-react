import { useEffect, useState } from 'react';
import {
    isTheme,
    loadStoredTheme,
    resolveTheme,
    saveTheme,
    toggleTheme,
    type Theme,
} from '../utils/theme';

function getInitialTheme(): Theme {
    const applied = document.documentElement.dataset.theme;
    if (isTheme(applied)) return applied;
    return resolveTheme(
        loadStoredTheme(),
        window.matchMedia('(prefers-color-scheme: dark)').matches,
    );
}

export function useTheme(): [Theme, () => void] {
    const [theme, setTheme] = useState<Theme>(getInitialTheme);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    function toggle(): void {
        const next = toggleTheme(theme);
        setTheme(next);
        saveTheme(next);
    }

    return [theme, toggle];
}
