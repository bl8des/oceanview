import { useForm } from 'react-hook-form';
import './AddLakeForm.css';   // переиспользуем стили

export default function MeasurementForm({ mode = 'add', initial = null, onSuccess, onCancel }) {
    const isEdit = mode === 'edit';

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm({
        shouldUnregister: true,
        defaultValues: {
            lake_id:       initial?.lake_id       ?? '',  // ← ID озера (l_id), только при add
            transparency:  initial?.transparency  ?? '',
            temperature:   initial?.temperature   ?? '',
            other_count:   initial?.other_count   ?? '',
            toxic_count:   initial?.toxic_count   ?? '',
            organic_count: initial?.organic_count ?? '',
            mineral_count: initial?.mineral_count ?? '',
            ph:            initial?.ph            ?? '',
        },
    });

    async function onSubmit(data) {
        const payload = {
            transparency:  data.transparency  === '' ? null : Number(data.transparency),
            temperature:   data.temperature   === '' ? null : Number(data.temperature),
            other_count:   data.other_count   === '' ? null : Number(data.other_count),
            toxic_count:   data.toxic_count   === '' ? null : Number(data.toxic_count),
            organic_count: data.organic_count === '' ? null : Number(data.organic_count),
            mineral_count: data.mineral_count === '' ? null : Number(data.mineral_count),
            ph:            data.ph            === '' ? null : Number(data.ph),
        };

        if (isEdit) {
            payload.p_id = Number(initial.p_id);
        } else {
            // при добавлении можно сразу привязать к озеру
            if (data.lake_id) payload.lake_id = Number(data.lake_id);
        }

        const url = isEdit ? '/api/measurement/edit' : '/api/measurement/add';

        try {
            const res = await fetch(url, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                setError('root', { message: body.error || 'Не удалось сохранить' });
                return;
            }

            onSuccess?.();
        } catch {
            setError('root', { message: 'Ошибка сети' });
        }
    }

    return (
        <form className="addLakeForm" onSubmit={handleSubmit(onSubmit)} noValidate>
            <p className="p-formText">
                {isEdit ? `Редактирование измерения #${initial.p_id}` : 'Новое измерение'}
            </p>

            {!isEdit && (
                <>
                    <input
                        className="inputLogin"
                        type="number"
                        step="1"
                        min="1"
                        {...register('lake_id', {
                            min: { value: 1, message: 'ID озера > 0' },
                        })}
                        placeholder="ID озера (необязательно)"
                    />
                    {errors.lake_id && <p className="p-error">{errors.lake_id.message}</p>}
                </>
            )}

            <input
                className="inputLogin"
                type="number" step="any" min="0" max="100"
                {...register('transparency', {
                    min: { value: 0,   message: 'Прозрачность ≥ 0' },
                    max: { value: 100, message: 'Прозрачность ≤ 100' },
                })}
                placeholder="Прозрачность (0–100)"
            />
            {errors.transparency && <p className="p-error">{errors.transparency.message}</p>}

            <input
                className="inputLogin"
                type="number" step="any"
                {...register('temperature')}
                placeholder="Температура (°C)"
            />

            <input
                className="inputLogin"
                type="number" step="1" min="0"
                {...register('other_count', {
                    min: { value: 0, message: 'Другое ≥ 0' },
                })}
                placeholder="Другое (кол-во)"
            />
            {errors.other_count && <p className="p-error">{errors.other_count.message}</p>}

            <input
                className="inputLogin"
                type="number" step="1" min="0"
                {...register('toxic_count', {
                    min: { value: 0, message: 'Токсичные ≥ 0' },
                })}
                placeholder="Токсичные (кол-во)"
            />
            {errors.toxic_count && <p className="p-error">{errors.toxic_count.message}</p>}

            <input
                className="inputLogin"
                type="number" step="1" min="0"
                {...register('organic_count', {
                    min: { value: 0, message: 'Органические ≥ 0' },
                })}
                placeholder="Органические (кол-во)"
            />
            {errors.organic_count && <p className="p-error">{errors.organic_count.message}</p>}

            <input
                className="inputLogin"
                type="number" step="1" min="0"
                {...register('mineral_count', {
                    min: { value: 0, message: 'Минеральные ≥ 0' },
                })}
                placeholder="Минеральные (кол-во)"
            />
            {errors.mineral_count && <p className="p-error">{errors.mineral_count.message}</p>}

            <input
                className="inputLogin"
                type="number" step="any" min="0" max="14"
                {...register('ph', {
                    min: { value: 0,  message: 'pH ≥ 0' },
                    max: { value: 14, message: 'pH ≤ 14' },
                })}
                placeholder="pH (0–14)"
            />
            {errors.ph && <p className="p-error">{errors.ph.message}</p>}

            {errors.root && <p className="p-error">{errors.root.message}</p>}

            <div className="form-btn-container">
                <button type="button" className="loginpage-btn" onClick={onCancel}>
                    Назад
                </button>
                <button type="submit" className="loginpage-btn" disabled={isSubmitting}>
                    {isSubmitting ? 'Сохранение…' : (isEdit ? 'Сохранить' : 'Добавить')}
                </button>
            </div>
        </form>
    );
}