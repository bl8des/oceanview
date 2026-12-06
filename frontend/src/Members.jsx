import { useEffect, useState } from 'react';
import './Members.css';
import DataTable from './DataTable';

export default function Members() {
    const [total, setTotal] = useState(null);

    useEffect(() => {
        let cancelled = false;
        fetch('/api/members/count')
            .then(r => (r.ok ? r.json() : Promise.reject()))
            .then(d => { if (!cancelled) setTotal(d.total); })
            .catch(() => { if (!cancelled) setTotal(null); });
        return () => { cancelled = true; };
    }, []);

    return (
        <div className="members-grid">
            <div className="members-card">
                <div className="members-header">
                    <p className="members-title">Участники</p>
                    <span className="members-count">
                        Всего: {total === null ? '—' : total.toLocaleString('ru-RU')}
                    </span>
                </div>
                <div className="members-line" />
                <DataTable
                    endpoint="/api/table/members"
                    title=""
                    idKey="u_id"
                    hiddenColumns={['u_id']}
                />
            </div>
        </div>
    );
}