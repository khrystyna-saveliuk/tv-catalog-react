import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Header } from './Header';

export function Layout() {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <>
            <a className="skip-link" href="#main">
                Перейти до основного вмісту
            </a>
            <Header />
            <main id="main">
                <Outlet />
            </main>
            <footer className="site-footer">
                <p>
                    Дані надає{' '}
                    <a href="https://www.tvmaze.com/api">TVmaze API</a>.
                </p>
            </footer>
        </>
    );
}
