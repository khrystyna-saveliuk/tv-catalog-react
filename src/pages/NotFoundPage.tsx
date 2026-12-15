import { Link } from 'react-router';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
    useDocumentTitle('Сторінку не знайдено — Серіали');

    return (
        <>
            <h1>Сторінку не знайдено</h1>
            <p>
                Такої адреси немає. <Link to="/">Повернутися на головну</Link>
            </p>
        </>
    );
}
