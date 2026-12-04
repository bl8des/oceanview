import { useForm } from 'react-hook-form';
import './AddLakeForm.css';   // переиспользуем стили

export default function EditLakeForm({ initial, onSuccess, onCancel }) {
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm({
        shouldUnregister: true,
        defaultValues: {
            p_id: initial?.p_id ?? '',
            l_name:       initial?.l_name       ?? '',
            area:         initial?.area         ?? '',
            height:       initial?.height       ?? '',
            water_volume: initial?.water_volume ?? '',
            latitude:     initial?.latitude     ?? '',
            longitude:    initial?.longitude    ?? '',
        },
    });

    async function onSubmit(data) {
        const payload = {
            p_id: data.p_id === '' ? null : Number(data.p_id),
            l_id:         Number(initial.l_id),
            l_name:       data.l_name.trim(),
            area:         data.area         === '' ? null : Number(data.area),
            height:       data.height       === '' ? null : Number(data.height),
            water_volume: data.water_volume === '' ? null : Number(data.water_volume),
            latitude:     data.latitude     === '' ? null : Number(data.latitude),
            longitude:    data.longitude    === '' ? null : Number(data.longitude),
            // p_id намеренно не отправляем — в SELECT его нет
        };

        try {
            const res = await fetch('/api/lake/edit', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const errBody = await res.json().catch(() => ({}));
                setError('root', {
                    message: errBody.error || 'Не удалось сохранить изменения',
                });
                return;
            }

            onSuccess?.();
        } catch {
            setError('root', { message: 'Ошибка сети' });
        }
    }

    return (
        <form className="addLakeForm" onSubmit={handleSubmit(onSubmit)} noValidate>
            <p className="p-formText">Редактирование озера #{initial.l_id}</p>
            <input
                className="inputLogin"
                type="number" step="1" min="1"
                {...register('p_id')}
                placeholder="ID измерения (p_id)"
            />
            <input
                className="inputLogin"
                {...register('l_name', {
                    required: 'Введите название',
                    maxLength: { value: 40, message: 'Максимум 40 символов' },
                })}
                placeholder="Название *"
            />
            {errors.l_name && <p className="p-error">{errors.l_name.message}</p>}

            <input
                className="inputLogin"
                type="number" step="any"
                {...register('area', {
                    min: { value: 0, message: 'Площадь не может быть отрицательной' },
                })}
                placeholder="Площадь (км²)"
            />
            {errors.area && <p className="p-error">{errors.area.message}</p>}

            <input
                className="inputLogin"
                type="number" step="any"
                {...register('height')}
                placeholder="Высота (м)"
            />

            <input
                className="inputLogin"
                type="number" step="any"
                {...register('water_volume', {
                    min: { value: 0, message: 'Объём не может быть отрицательным' },
                })}
                placeholder="Объём воды (км³)"
            />
            {errors.water_volume && <p className="p-error">{errors.water_volume.message}</p>}

            <input
                className="inputLogin"
                type="number" step="any"
                {...register('latitude', {
                    min: { value: -90, message: 'Широта от -90 до 90' },
                    max: { value: 90,  message: 'Широта от -90 до 90' },
                })}
                placeholder="Широта (-90…90)"
            />
            {errors.latitude && <p className="p-error">{errors.latitude.message}</p>}

            <input
                className="inputLogin"
                type="number" step="any"
                {...register('longitude', {
                    min: { value: -180, message: 'Долгота от -180 до 180' },
                    max: { value: 180,  message: 'Долгота от -180 до 180' },
                })}
                placeholder="Долгота (-180…180)"
            />
            {errors.longitude && <p className="p-error">{errors.longitude.message}</p>}

            {errors.root && <p className="p-error">{errors.root.message}</p>}

            <div className="form-btn-container">
                <button type="button" className="loginpage-btn" onClick={onCancel}>
                    Назад
                </button>
                <button type="submit" className="loginpage-btn" disabled={isSubmitting}>
                    {isSubmitting ? 'Сохранение…' : 'Сохранить'}
                </button>
            </div>
        </form>
    );
}