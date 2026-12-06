import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import './DataTable.css';
import { translateColumns, translateRole } from './ColumnTranslations';

const PAGE_SIZE = 20;

function DataTable({
    endpoint,
    title = 'Таблица',
    pageSize = PAGE_SIZE,
    editMode = false,
    onEditRow = null,
    deleteMode = false,
    onDeleteRow = null,
    idKey = 'l_id',
    columnGroups = [],
    hiddenColumns = [],
    hideRow = null,
    actions = [],
    renderCell = null,
}) {
    const groupedKeys = useMemo(
        () => new Set(columnGroups.flatMap(g => g.keys)),
        [columnGroups]
    );

    const hasGroups = columnGroups.length > 0;

    const ROLE_KEYS = ['job_position', 'from_role', 'to_role'];

    const [rows, setRows] = useState([]);
    const [columns, setColumns] = useState([]);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const sentinelRef = useRef(null);
    const isLoadingRef = useRef(false);
    const hasMoreRef = useRef(true);
    const offsetRef = useRef(0);

    const headers = useMemo(
            () => translateColumns(columns).filter(h => !hiddenColumns.includes(h.key)),
            [columns, hiddenColumns]
    );

    const visibleRows = useMemo(
    () => (hideRow ? rows.filter(r => !hideRow(r)) : rows),
    [rows, hideRow]
    );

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

        loadPage();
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
                {/* 1-й ряд: либо группа (colSpan), либо одиночная колонка (rowSpan=2) */}
                <tr>
                    {editMode && (
                        <th className="dataTable-edit-col" rowSpan={hasGroups ? 2 : 1} />
                    )}
                    {actions.length > 0 && (
                        <th className="dataTable-edit-col" rowSpan={hasGroups ? 2 : 1} />
                    )}
                    {deleteMode && (
                        <th className="dataTable-edit-col" rowSpan={hasGroups ? 2 : 1} />
                    )}
                    {headers.map(({ key, label }) => {
                        const group = columnGroups.find(g => g.keys.includes(key));
                        if (group) {
                            // групповой заголовок рисуем только на первой колонке группы
                            if (group.keys[0] !== key) return null;
                            return (
                                <th key={group.label} colSpan={group.keys.length}>
                                    {group.label}
                                </th>
                            );
                        }
                        // колонка вне группы — rowSpan=2 (занимает оба ряда)
                        return (
                            <th key={key} rowSpan={hasGroups ? 2 : 1}>
                                {label}
                            </th>
                        );
                    })}
                </tr>

                {/* 2-й ряд: подписи колонок внутри групп */}
                {hasGroups && (
                    <tr>
                        {headers.map(({ key, label }) => {
                            const inGroup = groupedKeys.has(key);
                            if (!inGroup) return null;   // уже покрыто rowSpan'ом
                            return <th key={key}>{label}</th>;
                        })}
                    </tr>
                )}
            </thead>
                    <tbody>
                        {visibleRows.map((row, i) => (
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
                                {actions.length > 0 && (
                                    <td className="dataTable-edit-col">
                                        <div className="dataTable-actions">
                                            {actions.map(a => (
                                                <button
                                                    key={a.label}
                                                    type="button"
                                                    className={`dataTable-act-btn ${a.className || ''}`}
                                                    onClick={() => a.onClick?.(row)}
                                                >
                                                    {a.label}
                                                </button>
                                            ))}
                                        </div>
                                    </td>
                                )}
                                {deleteMode && (
                                    <td className="dataTable-edit-col">
                                        <button
                                            type="button"
                                            className="dataTable-delete-btn"
                                            onClick={() => onDeleteRow?.(row)}
                                            title="Удалить"
                                            aria-label="Удалить"
                                        />
                                    </td>
                                )}
                                {headers.map(({ key }) => {
                                    const custom = renderCell?.(key, row[key], row);
                                    return <td key={key}>{custom ?? (row[key] ?? '')}</td>;
                                })}
                            </tr>
                        ))}
                        {visibleRows.length === 0 && !isLoading && (
                            <tr>
                                <td
                                    colSpan={headers.length + (editMode ? 1 : 0) + (deleteMode ? 1 : 0) + (actions.length ? 1 : 0)}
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
                {!hasMore && visibleRows.length > 0 && (
                    <p className="dataTable-status">— Конец —</p>
                )}
            </div>
        </div>
    );
}

export default DataTable;