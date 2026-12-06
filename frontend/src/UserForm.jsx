import { useForm } from 'react-hook-form';
import './AddLakeForm.css';   // переиспользуем стили
import { useAuth } from './AuthProvider';

export default function UserForm({ mode = 'add', initial = null, onSuccess, onCancel }) {
    const isEdit = mode === 'edit';

    const { role: myRole } = useAuth();
    const isModerator = myRole === 'moderator';
    const currentRole = initial?.job_position ?? 'norole';
    // модератор не может редактировать админов и модераторов
    const forbiddenTarget = isEdit && isModerator && ['admin', 'moderator'].includes(currentRole);

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm({
        shouldUnregister: true,
        defaultValues: {
            login:        initial?.login        ?? '',
            password:     '',                       // при edit — пусто = «не менять»
            job_position: initial?.job_position ?? 'norole',
            u_name:       initial?.u_name       ?? '',
            tel:          initial?.tel          ?? '',
            addr:         initial?.addr         ?? '',
            email:        initial?.email        ?? '',
        },
    });

        async function onSubmit(data) {
        let url;
        let body;

        if (isEdit) {
            const editPayload = {
                u_id:         Number(initial.u_id),
                job_position: data.job_position,
                u_name:       data.u_name?.trim() || null,
                tel:          data.tel?.trim()    || null,
                addr:         data.addr?.trim()   || null,
                email:        data.email?.trim()  || null,
            };
            if (data.login?.trim()) editPayload.login    = data.login.trim();
            if (data.password)      editPayload.password = data.password;

            url  = '/api/user/edit';
            body = editPayload;
        } else {
            url  = '/api/register';
            body = {
                loginReg:     data.login.trim(),
                passwordReg:  data.password,
                job_position: data.job_position,
                username:     data.u_name?.trim() || '',
                phone:        data.tel?.trim()    || '',
                address:      data.addr?.trim()   || '',
                passport:     '',
                email:        data.email?.trim()  || '',
            };
        }

        try {
            const res = await fetch(url, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const bodyJson = await res.json().catch(() => ({}));
                const msg =
                    bodyJson.error ||
                    (bodyJson.isRegistered === false
                        ? 'Не удалось добавить пользователя (логин занят или неверные данные)'
                        : null) ||
                    'Не удалось сохранить';
                setError('root', { message: msg });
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
                {isEdit ? `Редактирование пользователя #${initial.u_id}` : 'Новый пользователь'}
            </p>

            {/* --- учётные данные --- */}
            <input
                className="inputLogin"
                {...register('login', {
                    required: isEdit ? false : 'Введите логин',
                    pattern: {
                        value: /^[A-Za-z0-9_]{3,}$/,
                        message: 'Только буквы, цифры, _, минимум 3 символа',
                    },
                })}
                placeholder={isEdit ? 'Логин (пусто — не менять)' : 'Логин *'}
                autoComplete="username"
            />
            {errors.login && <p className="p-error">{errors.login.message}</p>}

            <input
                className="inputLogin"
                type="password"
                {...register('password', {
                    required: isEdit ? false : 'Введите пароль',
                    minLength: { value: 6, message: 'Минимум 6 символов' },
                })}
                placeholder={isEdit ? 'Новый пароль (пусто — не менять)' : 'Пароль *'}
                autoComplete={isEdit ? 'new-password' : 'new-password'}
            />
            {errors.password && <p className="p-error">{errors.password.message}</p>}

            {/* --- роль --- */}
            <select className="selectLogin" {...register('job_position')}>
                {(!isModerator || currentRole === 'norole') && (
                    <option value="norole">Нет роли</option>
                )}
                <option value="observer">Наблюдатель</option>
                <option value="researcher">Исследователь</option>
                {!isModerator && <option value="moderator">Модератор</option>}
                {!isModerator && <option value="admin">Администратор</option>}
            </select>
            {errors.job_position && <p className="p-error">Выберите роль</p>}

            {/* --- ФИО --- */}
            <input
                className="inputLogin"
                {...register('u_name', {
                    pattern: {
                        value: /^[А-Яа-яЁё]{2,30}( [А-Яа-яЁё]{0,30}){0,2}$/,
                        message: 'Только кириллица, 2–3 слова',
                    },
                })}
                placeholder="ФИО"
            />
            {errors.u_name && <p className="p-error">{errors.u_name.message}</p>}

            {/* --- телефон: по CHECK в БД ^\+?[0-9]{10,15}$ --- */}
            <input
                className="inputLogin"
                type="tel"
                {...register('tel', {
                    pattern: {
                        value: /^\+?[0-9]{10,15}$/,
                        message: '10–15 цифр, можно с +',
                    },
                })}
                placeholder="Телефон"
            />
            {errors.tel && <p className="p-error">{errors.tel.message}</p>}

            <input
                className="inputLogin"
                {...register('addr', {
                    maxLength: { value: 80, message: 'Максимум 80 символов' },
                })}
                placeholder="Адрес"
            />
            {errors.addr && <p className="p-error">{errors.addr.message}</p>}

            <input
                className="inputLogin"
                type="email"
                {...register('email', {
                    pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Неверный формат почты',
                    },
                    maxLength: { value: 30, message: 'Максимум 30 символов' },
                })}
                placeholder="Почта"
            />
            {errors.email && <p className="p-error">{errors.email.message}</p>}

            {forbiddenTarget && (
                <p className="p-error">Модератор не может редактировать администраторов и модераторов</p>
            )}

            {errors.root && <p className="p-error">{errors.root.message}</p>}

            <div className="form-btn-container">
                <button type="button" className="loginpage-btn" onClick={onCancel}>
                    Назад
                </button>
                <button type="submit" className="loginpage-btn" disabled={isSubmitting || forbiddenTarget}>
                    {isSubmitting ? 'Сохранение…' : (isEdit ? 'Сохранить' : 'Добавить')}
                </button>
            </div>
        </form>
    );
}