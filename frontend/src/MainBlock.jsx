import { useEffect, useState } from 'react';
import './MainBlock.css'

const fmt = (v, digits = 0) =>
    v === null || v === undefined
        ? '—'
        : Number(v).toLocaleString('ru-RU', {
            minimumFractionDigits: digits,
            maximumFractionDigits: digits,
        });

const WASTE = [
    { key: 'other_count',   label: 'Другое' },
    { key: 'toxic_count',   label: 'Токсичные' },
    { key: 'organic_count', label: 'Органические' },
    { key: 'mineral_count', label: 'Минеральные' },
];

export default function MainBlock() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        let cancelled = false;
        fetch('/api/stats')
            .then(r => (r.ok ? r.json() : Promise.reject()))
            .then(d => { if (!cancelled) setStats(d); })
            .catch(() => { if (!cancelled) setError(true); });
        return () => { cancelled = true; };
    }, []);

    const tiles = stats && [
        { label: 'Озёр в базе',            value: fmt(stats.lakes) },
        { label: 'Измерений',              value: fmt(stats.measurements) },
        { label: 'Озёр с измерениями',     value: `${fmt(stats.lakes_measured)} из ${fmt(stats.lakes)}` },
        { label: 'Суммарная площадь, км²', value: fmt(stats.total_area, 1) },
        { label: 'Средний pH',             value: fmt(stats.avg_ph, 2) },
        { label: 'Средняя прозрачность',   value: fmt(stats.avg_transparency, 1) },
        { label: 'Средняя температура, °C', value: fmt(stats.avg_temperature, 1) },
        { label: 'Участников',             value: fmt(stats.users) },
    ];

    const wasteMax = stats ? Math.max(1, ...WASTE.map(w => stats[w.key])) : 1;

    return (
        <div className="main-grid">
            <div className="main-card">
                <p className="main-title">О сайте</p>
                <div className="main-line" />
                <p className="main-text">
                    OceanView — веб-сервис для просмотра информации о загрязнениях озёр.
                    Здесь собраны данные об озёрах и результаты измерений: прозрачность,
                    температура, pH и количество отходов разных типов.
                </p>
                <p className="main-text">
                    Исследователи добавляют озёра и измерения, а в упрощённом виде
                    в таблице "Измерения" показатели отображаются цветными индикаторами.
                </p>

                <p className="main-title">Статистика</p>
                <div className="main-line" />
                {error && <p className="main-text">Не удалось загрузить статистику</p>}
                {!stats && !error && <p className="main-text">Загрузка…</p>}
                {stats && (
                    <>
                        <div className="stat-grid">
                            {tiles.map(t => (
                                <div className="stat-tile" key={t.label}>
                                    <span className="stat-value">{t.value}</span>
                                    <span className="stat-label">{t.label}</span>
                                </div>
                            ))}
                        </div>

                        <p className="main-subtitle">Отходы по типам (всего)</p>
                        <div className="waste-list">
                            {WASTE.map(w => (
                                <div className="waste-row" key={w.key}>
                                    <span className="waste-label">{w.label}</span>
                                    <div className="waste-bar">
                                        <div
                                            className="waste-fill"
                                            style={{ width: `${(stats[w.key] / wasteMax) * 100}%` }}
                                        />
                                    </div>
                                    <span className="waste-num">{fmt(stats[w.key])}</span>
                                </div>
                            ))}
                        </div>

                        <p className="main-title">Недавно добавленные озёра</p>
                        <div className="main-line" />
                        {stats.recent.length === 0 ? (
                            <p className="main-text">Пока нет озёр</p>
                        ) : (
                            <ul className="recent-list">
                                {stats.recent.map((l, i) => (
                                    <li key={i}>
                                        <span>{l.l_name}</span>
                                        <span className="recent-area">
                                            {l.area !== null ? `${fmt(l.area, 1)} км²` : ''}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}