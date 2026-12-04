// columnTranslations.js

/**
 * Словарь: ключ колонки с бэкенда → русская подпись.
 * Если колонки нет в словаре — показываем её как есть.
 */
export const COLUMN_LABELS = {
    // lake
    p_id: 'ID',         // ID измерения
    l_id: 'ID озера',   // ID озера (если есть)
    l_name:       'Название',
    area:         'Площадь',
    height:       'Высота',
    water_volume: 'Объём воды',
    latitude:     'Широта',
    longitude:    'Долгота',

    // user
    u_id:         'Номер',
    u_name:       'ФИО',
    login:        'Логин',
    job_position: 'Роль',
    email:        'Почта',
    addr:         'Адрес',
    tel:        'Телефон',

    // pollution / measurements
    transparency:  'Прозрачность',
    temperature:   'Температура',
    other_count:   'Другое',
    toxic_count:   'Токсичные',
    organic_count: 'Органические',
    mineral_count: 'Минеральные',
    ph:            'pH',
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