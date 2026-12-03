import { useForm } from 'react-hook-form';
import './AddLakeForm.css';

/**
 * Форма добавления озера.
 * Поля соответствуют таблице lake (кроме l_id — он генерируется).
 *
 * Пропсы:
 *   onSuccess()  — вызывается после успешного POST /api/lake/add
 *   onCancel()   — вызывается по кнопке «Назад»
 */
export default function AddLakeForm({ onSuccess, onCancel }) {
    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({ shouldUnregister: true });

    async function onSubmit(data) {
        // Приводим пустые строки к null, числа — к number
        const payload = {
            l_name: data.l_name.trim(),
            area:         data.area         === '' ? null : Number(data.area),
            height:       data.height       === '' ? null : Number(data.height),
            water_volume: data.water_volume === '' ? null : Number(data.water_volume),
            latitude:     data.latitude     === '' ? null : Number(data.latitude),
            longitude:    data.longitude    === '' ? null : Number(data.longitude),
            p_id:         data.p_id         === '' ? null : Number(data.p_id),
        };

        try {
            const res = await fetch('/api/lake/add', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const errBody = await res.json().catch(() => ({}));
                setError('root', {
                    message: errBody.error || 'Не удалось добавить озеро',
                });
                return;
            }

            reset();
            onSuccess?.();
        } catch (err) {
            setError('root', { message: 'Ошибка сети' });
        }
    }

    return (
        <form className="addLakeForm" onSubmit={handleSubmit(onSubmit)} noValidate>
            <p className="p-formText">Новое озеро</p>

            {/* l_name — обязательное, varchar(40) */}
            <input
                className="inputLogin"
                {...register('l_name', {
                    required: 'Введите название',
                    maxLength: { value: 40, message: 'Максимум 40 символов' },
                })}
                placeholder="Название *"
            />
            {errors.l_name && <p className="p-error">{errors.l_name.message}</p>}

            {/* area, height, water_volume — real (могут быть пустыми) */}
            <input
                className="inputLogin"
                type="number"
                step="any"
                {...register('area', {
                    min: { value: 0, message: 'Площадь не может быть отрицательной' },
                })}
                placeholder="Площадь (км²)"
            />
            {errors.area && <p className="p-error">{errors.area.message}</p>}

            <input
                className="inputLogin"
                type="number"
                step="any"
                {...register('height')}
                placeholder="Высота (м)"
            />
            {errors.height && <p className="p-error">{errors.height.message}</p>}

            <input
                className="inputLogin"
                type="number"
                step="any"
                {...register('water_volume', {
                    min: { value: 0, message: 'Объём не может быть отрицательным' },
                })}
                placeholder="Объём воды (км³)"
            />
            {errors.water_volume && <p className="p-error">{errors.water_volume.message}</p>}

            {/* latitude — CHECK (-90..90) */}
            <input
                className="inputLogin"
                type="number"
                step="any"
                {...register('latitude', {
                    min: { value: -90, message: 'Широта от -90 до 90' },
                    max: { value: 90,  message: 'Широта от -90 до 90' },
                })}
                placeholder="Широта (-90…90)"
            />
            {errors.latitude && <p className="p-error">{errors.latitude.message}</p>}

            {/* longitude — CHECK (-180..180) */}
            <input
                className="inputLogin"
                type="number"
                step="any"
                {...register('longitude', {
                    min: { value: -180, message: 'Долгота от -180 до 180' },
                    max: { value: 180,  message: 'Долгота от -180 до 180' },
                })}
                placeholder="Долгота (-180…180)"
            />
            {errors.longitude && <p className="p-error">{errors.longitude.message}</p>}

            {/* p_id — FK на pollution, уникален. Обычно подставляется на бэке,
                но раз поле в таблице nullable и уникальное — оставим ввод. */}
            <input
                className="inputLogin"
                type="number"
                step="1"
                {...register('p_id', {
                    min: { value: 1, message: 'ID должен быть положительным' },
                })}
                placeholder="ID загрязнения (p_id)"
            />
            {errors.p_id && <p className="p-error">{errors.p_id.message}</p>}

            {errors.root && <p className="p-error">{errors.root.message}</p>}

            <div className="form-btn-container">
                <button type="button" className="loginpage-btn" onClick={onCancel}>
                    Назад
                </button>
                <button type="submit" className="loginpage-btn" disabled={isSubmitting}>
                    {isSubmitting ? 'Отправка…' : 'Добавить'}
                </button>
            </div>
        </form>
    );
}