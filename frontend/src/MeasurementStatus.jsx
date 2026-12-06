const RULES = {
    ph:            { good: [6.5, 7.5],     warn: [5, 10] },
    transparency:  { good: [70, Infinity], warn: [40, Infinity] },
    temperature:   { good: [10, 25],       warn: [5, 30] },
    other_count:   { good: [0, 10],        warn: [0, 30] },
    toxic_count:   { good: [0, 0],         warn: [0, 5] },
    organic_count: { good: [0, 20],        warn: [0, 50] },
    mineral_count: { good: [0, 20],        warn: [0, 50] },
};

const inRange = (v, [min, max]) => v >= min && v <= max;

function getStatus(key, value) {
    const rule = RULES[key];
    if (!rule) return null;
    if (value === null || value === undefined || value === '') return null;
    const n = Number(value);
    if (Number.isNaN(n)) return null;
    if (inRange(n, rule.good)) return 'green';
    if (inRange(n, rule.warn)) return 'yellow';
    return 'red';
}

/** Для DataTable: вернуть узел для ячейки или undefined (тогда ячейка рисуется как обычно). */
export function renderMeasurementCell(key, value) {
    const status = getStatus(key, value);
    if (!status) return undefined;
    return (
        <span className="statusDot" title={String(value)} aria-label={String(value)}>
            <img src={`/status-${status}.svg`} alt="" draggable={false} />
        </span>
    );
}