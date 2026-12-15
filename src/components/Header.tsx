import { Link, NavLink } from 'react-router';
import { useTheme } from '../hooks/useTheme';

export function Header() {
    const [theme, toggleTheme] = useTheme();

    return (
        <header className="site-header">
            <Link className="logo" to="/">
                Серіали
            </Link>
            <nav aria-label="Основна навігація">
                <ul>
                    <li>
                        <NavLink to="/" end>
                            Головна
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/library">Моя бібліотека</NavLink>
                    </li>
                </ul>
            </nav>
            <button type="button" id="theme-toggle" onClick={toggleTheme}>
                {theme === 'dark' ? 'Світла тема' : 'Темна тема'}
            </button>
        </header>
    );
}
