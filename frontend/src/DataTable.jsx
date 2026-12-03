import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import './DataTable.css';
import { translateColumns } from './ColumnTranslations';

const PAGE_SIZE = 20;

function DataTable({
    endpoint,
    title = 'Таблица',
    pageSize = PAGE_SIZE,
    editMode = false,
    onEditRow = null,
    idKey = 'l_id',
}) {
    const [rows, setRows] = useState([]);
    const [columns, setColumns] = useState([]);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // перевод заголовков — один раз на изменение columns
    const headers = useMemo(() => translateColumns(columns), [columns]);

    const sentinelRef = useRef(null);
    const isLoadingRef = useRef(false);
    const hasMoreRef = useRef(true);
    const offsetRef = useRef(0);

    useEffect(() => { isLoadingRef.current = isLoading; }, [isLoading]);
    useEffect(() => { hasMoreRef.current = hasMore; }, [hasMore]);
    useEffect(() => { offsetRef.current = offset; }, [offset]);

    const loadPage = useCallback(async () => {
        if (isLoadingRef.current || !hasMoreRef.current) return;
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    limit: String(pageSize),
                    offset: String(offsetRef.current),
                }),
            });

            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();

            let newRows = [];
            let cols = [];
            if (Array.isArray(data)) {
                newRows = data;
            } else if (data && Array.isArray(data.rows)) {
                newRows = data.rows;
                cols = Array.isArray(data.columns) ? data.columns : [];
            }

            if (cols.length === 0 && newRows.length > 0) {
                cols = Object.keys(newRows[0]);
            }

            setColumns(prev => (prev.length ? prev : cols));
            setRows(prev => [...prev, ...newRows]);

            const next = offsetRef.current + newRows.length;
            setOffset(next);
            setHasMore(newRows.length === pageSize);
        } catch (err) {
            console.error(err);
            setError('Не удалось загрузить данные');
        } finally {
            setIsLoading(false);
        }
    }, [endpoint, pageSize]);

    useEffect(() => {
        setRows([]);
        setColumns([]);
        setOffset(0);
        setHasMore(true);
        isLoadingRef.current = false;
        hasMoreRef.current = true;
        offsetRef.current = 0;

        const t = setTimeout(loadPage, 0);
        return () => clearTimeout(t);
    }, [endpoint, loadPage]);

    useEffect(() => {
        const node = sentinelRef.current;
        if (!node) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                if (entry.isIntersecting) loadPage();
            },
            { root: null, rootMargin: '200px', threshold: 0.01 }
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, [loadPage]);

    return (
        <div className="dataTable-wrapper">
            <p className="dataTable-title">{title}</p>
            <div className="dataTable-scroll">
                <table className="dataTable">
                    <thead>
                        <tr>
                            {editMode && <th className="dataTable-edit-col" />}
                            {headers.map(({ key, label }) => (
                                <th key={key}>{label}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, i) => (
                            <tr key={row[idKey] ?? i}>
                                {editMode && (
                                    <td className="dataTable-edit-col">
                                        <button
                                            type="button"
                                            className="dataTable-edit-btn"
                                            onClick={() => onEditRow?.(row)}
                                            title="Редактировать"
                                            aria-label="Редактировать"
                                        />
                                    </td>
                                )}
                                {headers.map(({ key }) => (
                                    <td key={key}>{row[key] ?? ''}</td>
                                ))}
                            </tr>
                        ))}
                        {rows.length === 0 && !isLoading && (
                            <tr>
                                <td
                                    colSpan={headers.length + (editMode ? 1 : 0)}
                                    className="dataTable-empty"
                                >
                                    Нет данных
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                <div ref={sentinelRef} className="dataTable-sentinel" />
                {isLoading && <p className="dataTable-status">Загрузка…</p>}
                {error && <p className="dataTable-status dataTable-error">{error}</p>}
                {!hasMore && rows.length > 0 && (
                    <p className="dataTable-status">— Конец —</p>
                )}
            </div>
        </div>
    );
}

export default DataTable;