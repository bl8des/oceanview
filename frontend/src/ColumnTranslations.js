// columnTranslations.js

/**
 * Словарь: ключ колонки с бэкенда → русская подпись.
 * Если колонки нет в словаре — показываем её как есть.
 */
export const COLUMN_LABELS = {
    // lake
    l_id:         'ID',
    l_name:       'Название',
    area:         'Площадь',
    height:       'Высота',
    water_volume: 'Объём воды',
    latitude:     'Широта',
    longitude:    'Долгота',

    // user
    u_id:         'ID',
    u_name:       'ФИО',
    login:        'Логин',
    job_position: 'Роль',
    email:        'Почта',
    addr:         'Адрес',
    phone:        'Телефон',

    // measurement
    m_id:         'ID',
    value:        'Значение',
    measured_at:  'Дата измерения',
    lake_id:      'Озеро',
    // ... добавляйте по мере надобности
};

/** Перевод одного ключа. */
export function translateColumn(key) {
    return COLUMN_LABELS[key] ?? key;
}

/**
 * Перевод массива колонок.
 * Принимает ['l_id','l_name',...] → возвращает [{ key, label }, ...].
 */
export function translateColumns(columns) {
    return columns.map((key) => ({ key, label: translateColumn(key) }));
}