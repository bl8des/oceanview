/** Роли: значение из БД → русская подпись. */
export const ROLE_LABELS = {
    admin:      'Администратор',
    moderator:  'Модератор',
    researcher: 'Исследователь',
    observer:   'Наблюдатель',
    norole:     'Нет роли',
};

export function translateRole(role) {
    return ROLE_LABELS[role] ?? role;
}

/**
 * Словарь: ключ колонки с бэкенда → русская подпись.
 * Если колонки нет в словаре — показываем её как есть.
 */
export const COLUMN_LABELS = {
    // lake
    p_id: 'Номер',         // ID измерения
    l_id: 'Номер озера',   // ID озера (если есть)
    l_name:       'Название',
    area:         'Площадь, км²',
    height:       'Высота, м',
    water_volume: 'Объём воды, км³',
    latitude:     'Широта, °',
    longitude:    'Долгота, °',

    // user
    u_id:         'Номер',
    u_name:       'ФИО',
    login:        'Логин',
    job_position: 'Роль',
    email:        'Почта',
    addr:         'Адрес',
    tel:        'Телефон',

    // pollution / measurements
    transparency:  'Прозрачность, %',
    temperature:   'Температура, ℃',
    other_count:   'Другое, кг',
    toxic_count:   'Токсичные, кг',
    organic_count: 'Органические, кг',
    mineral_count: 'Минеральные, кг',
    ph:            'pH',

    // notifications
    n_id:       'Номер уведомления',
    created_at: 'Дата',
    from_role:  'Текущая роль',
    to_role:    'Запрашиваемая роль',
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