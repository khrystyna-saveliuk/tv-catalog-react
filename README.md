# Каталог серіалів (React)

Веб-застосунок для пошуку серіалів і перегляду інформації про них. Можна шукати серіали за назвою, фільтрувати за жанром і десятиліттям, відкривати сторінку серіалу (опис, рейтинг, акторський склад, епізоди за сезонами) і сторінку актора (дані та серіали з його участю). Особисті списки «Улюблене», «Хочу подивитись» і «Переглянуто» зберігаються в браузері. Є світла й темна теми.

- **Застосунок на Vercel:** https://tv-catalog-react.vercel.app/
- **Дані:** [TVmaze API](https://www.tvmaze.com/api) (публічний, без ключа)
- **Рівень:** D

Тема, API та стилі взяті з мого індивідуального завдання з курсу «Сучасна веброзробка», а код на React написано заново.

## Технології

React 19, TypeScript (strict), Vite, React Router, ESLint, Prettier.

## Як запустити

```bash
npm install
npm run dev            # http://localhost:5173
npm run build          # перевірка типів і збірка
npm run lint
npm run format:check
```

Адреса API задається змінною `VITE_API_URL` у файлі `.env` (за замовчуванням `https://api.tvmaze.com`). Секретних ключів у застосунку немає.

## Маршрути

| Адреса        | Сторінка                                       |
| ------------- | ---------------------------------------------- |
| `/`           | Пошук, фільтри, сортування, список серіалів    |
| `/show/:id`   | Деталі серіалу, акторський склад, епізоди      |
| `/person/:id` | Сторінка актора: дані та серіали з його участю |
| `/library`    | Особиста бібліотека                            |
| будь-яка інша | Сторінка 404                                   |

Щоб прямі посилання на внутрішні сторінки працювали на Vercel, у `vercel.json` налаштовано rewrite усіх адрес на `index.html`.

## Дерево компонентів

```mermaid
flowchart TD
    App --> Layout
    Layout --> Header
    Layout --> Outlet["Outlet (поточна сторінка)"]

    Outlet --> HomePage
    Outlet --> ShowPage
    Outlet --> PersonPage
    Outlet --> LibraryPage
    Outlet --> NotFoundPage

    HomePage --> SearchForm
    HomePage --> Filters
    Filters --> CheckboxGroup["CheckboxGroup × 2"]
    HomePage --> ShowGrid
    ShowGrid --> ShowCard["ShowCard × N"]
    ShowCard --> Icon
    HomePage --> Status["Status.tsx: Loading, ErrorMessage"]
    Status --> Icon

    ShowPage --> ShowLoader
    ShowPage --> Status
    ShowLoader --> Status
    ShowLoader --> ShowDetails
    ShowDetails --> ShowMeta
    ShowDetails --> LibraryActions
    LibraryActions --> Icon
    ShowDetails --> CastSection
    CastSection --> Status
    CastSection --> CastList
    CastList --> CastItem["CastItem × N"]
    ShowDetails --> EpisodesSection
    EpisodesSection --> Status
    EpisodesSection --> SeasonList
    SeasonList --> EpisodeItem["EpisodeItem × N"]

    PersonPage --> PersonLoader
    PersonPage --> Status
    PersonLoader --> Status
    PersonLoader --> PersonDetailsView
    PersonDetailsView --> PersonShows
    PersonShows --> Status
    PersonShows --> ShowGrid

    LibraryPage --> LibrarySection["LibrarySection × 3"]
    LibrarySection --> ShowGrid
```

## Основні рішення

- **Модуль API** (`src/api/tvmaze.ts`): усі запити зібрано в одному місці. Помилки мережі, 404 і 429 перетворюються на `ApiError` зі зрозумілим текстом.
- **Хук `useAsync`** (`src/hooks/useAsync.ts`): виконує запит у `useEffect` і скасовує його через `AbortController` у функції очищення. Результат зберігається разом із запитом, для якого його отримано, тому застарілі дані не з'являються під час швидкої навігації чи нового пошуку. Повертає стан `loading`, `success` або `error` і функцію повтору.
- **Стани завантаження, помилки та порожнього результату** є для списку, деталей, акторів, епізодів і сторінки актора. Блоки завантажуються окремо, тож збій одного не ламає сторінку. Для помилки є кнопка «Спробувати ще раз», а для 404 її немає.
- **Пошуковий запит в адресі** (`/?q=...`) через `useSearchParams`: посиланням можна поділитися, а кнопка «Назад» працює.
- **Керована форма:** значення поля пошуку зберігається в стані (`useState`), а порожнє поле автоматично повертає повний каталог.
- **`useEffect`:** запити, заголовок вкладки (`useDocumentTitle`), застосування теми (`useTheme`), прокрутка вгору при зміні маршруту.
- **Бібліотека** зберігається в `localStorage`; дані при читанні перевіряються функцією-захисником типу.
- **Безпека:** вміст API виводиться як текст (React екранує його), HTML-опис серіалу перетворюється на абзаци без `dangerouslySetInnerHTML`.
- **Доступність:** семантична розмітка, посилання «Перейти до основного вмісту», `aria-current` у навігації, `role="status"` для повідомлень, видимий фокус, підтримка `prefers-reduced-motion`.
- **Дизайн:** змінні CSS (токени), світла та темна теми (`prefers-color-scheme` і ручне перемикання).

## Обмеження

- Головна показує першу сторінку каталогу TVmaze: фільтри й сортування працюють із завантаженими серіалами, а пошук іде по всій базі TVmaze.
- Бібліотека зберігається лише в цьому браузері й не синхронізується між пристроями.

## Що зроблено на кожному рівні

- **Рівень E:** компоненти з пропсами, `useState` і `useEffect`, обробники подій, списки з ключами, керована форма пошуку, дерево компонентів у Mermaid, `lint` і `format:check` без помилок, публікація на Vercel.
- **Рівень D:** React Router (маршрути `/`, `/show/:id`, `/person/:id`, `/library` і сторінка 404), `vercel.json`, публічний REST API (список і сторінки деталей), модуль API, стани завантаження, помилки та порожнього результату, скасування запитів в `useEffect` через `AbortController`, публічна змінна оточення `VITE_API_URL`.

## Використання AI

Для планування структури, написання та пояснення коду й пошуку помилок я використовувала Claude (Anthropic). Усі зміни запускалися й перевірялися мною вручну.