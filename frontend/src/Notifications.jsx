import './Dashboard.css'
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import DataTable from './DataTable';

function Notifications() {
    const navigate = useNavigate();
    const { auth, role } = useAuth();
    const [reloadKey, setReloadKey] = useState(0);
    const [error, setError] = useState(null);
    const [busy, setBusy] = useState(false);

    const canModerate = ['admin', 'moderator'].includes(role);

    useEffect(() => {
        if (!auth) navigate('/');
    }, [auth, navigate]);

    const act = async (kind, row) => {
        if (busy) return;
        setBusy(true);
        setError(null);
        try {
            const res = await fetch(`/api/notifications/${kind}`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ n_id: Number(row.n_id) }),
            });
            if (res.ok) {
                setReloadKey(k => k + 1);
            } else {
                const data = await res.json().catch(() => ({}));
                setError(data.error || 'Не удалось выполнить действие');
            }
        } catch (err) {
            console.error(err);
            setError('Ошибка соединения');
        } finally {
            setBusy(false);
        }
    };

    if (!auth) return null;

    if (!canModerate) {
        return (
            <div className="dashboard-grid">
                <div className="grid-item">
                    <p className="p-header-dashboard">Нет доступа</p>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-grid">
            <div className="grid-item grid-item--active">
                <div className="div-header-dashboard">
                    <div className="div-header-dashboard__left">
                        <p className="p-header-dashboard">Уведомления</p>
                        <Link to="/dashboard" className="dashboard-btn">Назад</Link>
                    </div>
                </div>
                <div className="div-line-dashboard" />
                {error && <p className="p-error">{error}</p>}
                <DataTable
                    key={reloadKey}
                    endpoint="/api/table/notifications"
                    title=""
                    idKey="n_id"
                    hiddenColumns={['n_id']}
                    actions={[
                        { label: 'Принять',   className: 'dataTable-act-btn--accept', onClick: (r) => act('accept', r) },
                        { label: 'Отклонить', className: 'dataTable-act-btn--reject', onClick: (r) => act('reject', r) },
                    ]}
                />
            </div>
        </div>
    );
}

export default Notifications;