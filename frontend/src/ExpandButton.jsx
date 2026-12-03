export default function ExpandButton({
    isActive,
    onClick,
    expandIcon   = '/expand.svg',     // картинка для состояния «развернуть»
    collapseIcon = '/collapse.svg',   // картинка для состояния «свернуть»
    size = 24,
}) {
    return (
        <button
            type="button"
            className={`card-expand-btn ${isActive ? 'card-expand-btn--active' : ''}`}
            onClick={(e) => { e.stopPropagation(); onClick(); }}
            title={isActive ? 'Свернуть' : 'Развернуть'}
            aria-label={isActive ? 'Свернуть' : 'Развернуть'}
            style={{
                // сброс стандартных стилей кнопки
                margin: 0,
                marginLeft: 'auto',          // прижимает к правому краю (если нет space-between)
                marginTop: 0,
                padding: 0,
                border: 0,
                background: 'transparent',
                cursor: 'pointer',

                // размеры
                width: size,
                height: size,
                flexShrink: 0,

                // выравнивание содержимого
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',

                // плавность
                transition: 'transform 0.3s ease, opacity 0.3s ease',
            }}
            // hover/active через onMouseEnter/Leave не нужны —
            // их можно оставить в CSS через .card-expand-btn:hover
        >
            <img
                src={isActive ? collapseIcon : expandIcon}
                alt=""
                draggable={false}
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    display: 'block',
                    pointerEvents: 'none',   // клик идёт по кнопке, а не по img

                    // ⚠️ Если ваши svg ЧЁРНЫЕ — раскомментируйте строку ниже,
                    //    чтобы сделать их белыми на синем фоне:
                    // filter: 'brightness(0) invert(1)',

                    // Если нужен поворот вместо смены картинки — раскомментируйте:
                    // transform: isActive ? 'rotate(180deg)' : 'none',
                    // transition: 'transform 0.3s ease',
                }}
            />
        </button>
    );
}