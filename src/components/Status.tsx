import { Icon } from './Icon';

interface LoadingProps {
    message?: string;
}

export function Loading({ message = 'Завантаження…' }: LoadingProps) {
    return (
        <p className="status-loading">
            <span className="spinner" aria-hidden="true" />
            {message}
        </p>
    );
}

interface ErrorMessageProps {
    message: string;
    onRetry?: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
    return (
        <div className="status-error">
            <Icon name="alert" />
            <div>
                <p>{message}</p>
                {onRetry && (
                    <button type="button" onClick={onRetry}>
                        Спробувати ще раз
                    </button>
                )}
            </div>
        </div>
    );
}
