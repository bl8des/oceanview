import './Dashboard.css'
import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react'
import { useAuth } from './AuthProvider';
import Loader from './LoginForms/Loader';
import Popup from './Popup.jsx';
import {useForm} from 'react-hook-form';
import DataTable from './DataTable';
import ExpandButton from './ExpandButton.jsx';
import AddLakeForm from './AddLakeForm.jsx';
import EditLakeForm from './EditLakeForm.jsx';
import UserForm from './UserForm.jsx';
import MeasurementForm from './MeasurementForm.jsx';
import { translateRole } from './ColumnTranslations';
import { renderMeasurementCell } from './MeasurementStatus.jsx';

function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();
    const { auth, setAuth, login, setLogin, isLoading, setIsLoading, role, setRole, setEmail, setAddress, setName,
            name, address, email, } = useAuth();
    const [isEditMode, setEditMode] = useState(false);
    const [activeCard, setActiveCard] = useState(null); // 0..3 | null

    const toggleCard = (index) => {
        setActiveCard(prev => (prev === index ? null : index));
    };

    // упрощённый вид для таблицы "Измерения"
    const [isSimpleMeasurements, setIsSimpleMeasurements] = useState(false);

    const [isAddLakeOpen, setIsAddLakeOpen] = useState(false);

    const [isEditTableMode, setIsEditTableMode] = useState(false);
    const [editingLake, setEditingLake] = useState(null);   // строка, которую редактируем
    
    const toggleEditTable = () => {
        setIsEditTableMode(v => !v);
        setEditingLake(null);   // при выключении режима — сбрасываем
    };

    const openEditLake = (row) => setEditingLake(row);
    const closeEditLake = () => setEditingLake(null);

    // role приходит из useAuth() — он уже есть в деструктуризации
    const canAddLake =
        role === 'admin' ||
        role === 'moderator' ||
        role === 'researcher';

    const openAddLake = () => setIsAddLakeOpen(true);
    const closeAddLake = () => setIsAddLakeOpen(false);

    // delete mode
    const [isDeleteTableMode, setIsDeleteTableMode] = useState(false);
    const [deletingLake, setDeletingLake] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState(null);

    // delete users
    const [isDeleteTableUsers, setIsDeleteTableUsers] = useState(false);
    const [deletingUser, setDeletingUser] = useState(null);
    const [isDeletingUser, setIsDeletingUser] = useState(false);
    const [deleteUserError, setDeleteUserError] = useState(null);

    const toggleDeleteUsersTable = () => {
        setIsDeleteTableUsers(v => !v);
        setIsEditTableUsers(false);
        setEditingUser(null);
    };

    const openDeleteUser = (row) => { setDeleteUserError(null); setDeletingUser(row); };
    const closeDeleteUser = () => { if (!isDeletingUser) setDeletingUser(null); };

    const confirmDeleteUser = async () => {
        if (!deletingUser) return;
        setIsDeletingUser(true);
        setDeleteUserError(null);
        try {
            const res = await fetch('/api/user/delete', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ u_id: Number(deletingUser.u_id) }),
            });
            if (res.ok) {
                setDeletingUser(null);
                setUsersReloadKey(k => k + 1);
            } else {
                const data = await res.json().catch(() => ({}));
                setDeleteUserError(data.error || 'Не удалось удалить запись');
            }
        } catch (err) {
            console.error(err);
            setDeleteUserError('Ошибка соединения');
        } finally {
            setIsDeletingUser(false);
        }
    };
    // свой u_id
    const [selfId, setSelfId] = useState(null);

    useEffect(() => {
        if (!auth) return;
        fetch('/api/user/self', { credentials: 'include' })
            .then(r => (r.ok ? r.json() : null))
            .then(d => setSelfId(d?.u_id ?? null))
            .catch(() => {});
    }, [auth]);

    // режимы редактирования и удаления взаимоисключающие
    const toggleDeleteTable = () => {
        setIsDeleteTableMode(v => !v);
        setIsEditTableMode(false);
        setEditingLake(null);
    };

    const openDeleteLake = (row) => { setDeleteError(null); setDeletingLake(row); };
    const closeDeleteLake = () => { if (!isDeleting) setDeletingLake(null); };

    const confirmDeleteLake = async () => {
        if (!deletingLake) return;
        setIsDeleting(true);
        setDeleteError(null);
        try {
            const res = await fetch('/api/lake/delete', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ l_id: Number(deletingLake.l_id) }),
            });
            if (res.ok) {
                setDeletingLake(null);
                setTableReloadKey(k => k + 1);   // перезагрузка таблицы
            } else {
                const data = await res.json().catch(() => ({}));
                setDeleteError(data.error || 'Не удалось удалить запись');
            }
        } catch (err) {
            console.error(err);
            setDeleteError('Ошибка соединения');
        } finally {
            setIsDeleting(false);
        }
    };

    const [tableReloadKey, setTableReloadKey] = useState(0);

    // UserForm
    const canEditUsers = ['admin', 'moderator'].includes(role);

    const [isAddUserOpen, setIsAddUserOpen]     = useState(false);
    const [isEditTableUsers, setIsEditTableUsers] = useState(false);
    const [editingUser, setEditingUser]         = useState(null);
    const [usersReloadKey, setUsersReloadKey]   = useState(0);

    const openAddUser  = () => setIsAddUserOpen(true);
    const closeAddUser = () => setIsAddUserOpen(false);

    const toggleEditUsersTable = () => {
        setIsEditTableUsers(v => !v);
        setIsDeleteTableUsers(false);
        setEditingUser(null);
    };

    const openEditUser  = (row) => setEditingUser(row);
    const closeEditUser = () => setEditingUser(null);

    // MeasurementForm

    const canEditMeasurements = ['admin', 'moderator', 'researcher'].includes(role);

    const [isAddMeasurementOpen, setIsAddMeasurementOpen]     = useState(false);
    const [isEditTableMeasurements, setIsEditTableMeasurements] = useState(false);
    const [editingMeasurement, setEditingMeasurement]         = useState(null);
    const [measurementsReloadKey, setMeasurementsReloadKey]   = useState(0);

    const openAddMeasurement  = () => setIsAddMeasurementOpen(true);
    const closeAddMeasurement = () => setIsAddMeasurementOpen(false);

    const toggleEditMeasurementsTable = () => {
        setIsEditTableMeasurements(v => !v);
        setIsDeleteTableMeasurements(false);
        setEditingMeasurement(null);
    };

    const toggleDeleteMeasurementsTable = () => {
        setIsDeleteTableMeasurements(v => !v);
        setIsEditTableMeasurements(false);
        setEditingMeasurement(null);
    };

    const openDeleteMeasurement = (row) => {
        setDeleteMeasurementError(null);
        setDeletingMeasurement(row);
    };
    const closeDeleteMeasurement = () => {
        if (!isDeletingMeasurement) setDeletingMeasurement(null);
    };

    const confirmDeleteMeasurement = async () => {
        if (!deletingMeasurement) return;
        setIsDeletingMeasurement(true);
        setDeleteMeasurementError(null);
        try {
            const res = await fetch('/api/measurement/delete', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ p_id: Number(deletingMeasurement.p_id) }),
            });
            if (res.ok) {
                setDeletingMeasurement(null);
                setMeasurementsReloadKey(k => k + 1);
                setTableReloadKey(k => k + 1);   // таблица озёр тоже меняется (p_id -> NULL)
            } else {
                const data = await res.json().catch(() => ({}));
                setDeleteMeasurementError(data.error || 'Не удалось удалить запись');
            }
        } catch (err) {
            console.error(err);
            setDeleteMeasurementError('Ошибка соединения');
        } finally {
            setIsDeletingMeasurement(false);
        }
    };

    // delete measurement
    const [isDeleteTableMeasurements, setIsDeleteTableMeasurements] = useState(false);
    const [deletingMeasurement, setDeletingMeasurement] = useState(null);
    const [isDeletingMeasurement, setIsDeletingMeasurement] = useState(false);
    const [deleteMeasurementError, setDeleteMeasurementError] = useState(null);

    const openEditMeasurement  = (row) => setEditingMeasurement(row);
    const closeEditMeasurement = () => setEditingMeasurement(null);

    useEffect(() => {
        if(auth) {
            console.log("Данные корректны");
        } else {
            console.log("Неправильные данные");
            navigate('/');
        }
    }, [location.key]);
    
    const handleLogout = async () => {
        // логика выхода: очистка токена, редирект на /login и т.п.
        try {
            const res = await fetch('/api/logout', {
                method: 'POST',
                credentials: 'include'
            });
            console.log("POST /api/logout status:", res.status);
            const data = await res.json();
            if(res.ok && data.may_logout == true) {
                setAuth(false);
                setRole('norole');
                setLogin('nologin');
                setName('noname');
                setEmail('noemail');
                setAddress('noaddress');
                navigate('/');
            } else {
                console.log("may_logout = false");
            }
        } catch (err) {
            console.error(err);
        }
    };

    // потом надо выделить шаблон editForm в отдельный jsx, пока так
    const [isEditingName, setEditingName] = useState(false);
    const [isEditingLogin, setEditingLogin] = useState(false);
    const [isEditingRole, setEditingRole] = useState(false);
    const [isEditingEmail, setEditingEmail] = useState(false);
    const [isEditingAddress, setEditingAddress] = useState(false);

    const handleEdit = () => setEditMode(v => !v);

    const handlePropEdit = (type) => {
        switch(type){
            case 'u_name':       setEditingName(v => !v); break;
            case 'login':        setEditingLogin(v => !v); break;
            case 'job_position': setEditingRole(v => !v); break;
            case 'email':        setEditingEmail(v => !v); break;
            case 'addr':         setEditingAddress(v => !v); break;
        }
    }

    // notification
    const [isNotifyOpen, setIsNotifyOpen] = useState(false);
    const [notifyLeft, setNotifyLeft] = useState(5);
    const [isSendingNotify, setIsSendingNotify] = useState(false);
    const [notifyError, setNotifyError] = useState(null);
    const [notifyMsg, setNotifyMsg] = useState(null);

    useEffect(() => {
        if (!isNotifyOpen) return;
        setNotifyLeft(5);
        const t = setInterval(() => setNotifyLeft(s => (s > 0 ? s - 1 : 0)), 1000);
        return () => clearInterval(t);
    }, [isNotifyOpen]);

    useEffect(() => {
        if (!notifyMsg) return;
        const t = setTimeout(() => setNotifyMsg(null), 3000);
        return () => clearTimeout(t);
    }, [notifyMsg]);

    const openNotify = () => { setNotifyError(null); setIsNotifyOpen(true); };
    const closeNotify = () => { if (!isSendingNotify) setIsNotifyOpen(false); };

    const sendNotify = async () => {
        setIsSendingNotify(true);
        setNotifyError(null);
        try {
            const res = await fetch('/api/notifications', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({}),
            });
            if (res.ok) {
                setIsNotifyOpen(false);
                setNotifyMsg('Уведомление отправлено');
            } else {
                const data = await res.json().catch(() => ({}));
                setNotifyError(data.error || 'Не удалось отправить уведомление');
            }
        } catch (err) {
            console.error(err);
            setNotifyError('Ошибка соединения');
        } finally {
            setIsSendingNotify(false);
        }
    };

    // смена пароля
    const [isPwdOpen, setIsPwdOpen] = useState(false);
    const {
        register: pwdReg,
        handleSubmit: pwdHandleSubmit,
        setError: pwdSetError,
        reset: pwdReset,
        getValues: pwdGetValues,
        formState: { errors: pwdErrors, isSubmitting: isPwdSubmitting },
    } = useForm();

    const openPwd = () => { pwdReset(); setIsPwdOpen(true); };
    const closePwd = () => { if (!isPwdSubmitting) setIsPwdOpen(false); };

    async function onPwdSubmit(data) {
        try {
            const res = await fetch('/api/password/change', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    oldPassword: data.oldPassword,
                    newPassword: data.newPassword,
                }),
            });
            if (res.ok) {
                setIsPwdOpen(false);
                pwdReset();
                setDataEdited(true);
            } else {
                const body = await res.json().catch(() => ({}));
                pwdSetError('root', { message: body.error || 'Не удалось сменить пароль' });
            }
        } catch {
            pwdSetError('root', { message: 'Ошибка сети' });
        }
    }

    // форма для редактирования данных
    const {
        register : editData,
        handleSubmit : handleEditData,
        setError : editDataSetError,
        reset: resetEditForm,
        formState: { errors : editDataErrors },
    } = useForm({ shouldUnregister: true });

    const [dataEdited, setDataEdited] = useState(false);
    useEffect(() => {
        if(!dataEdited) return;
        const timer = setTimeout(() => setDataEdited(false), 1000);
        return () => clearTimeout(timer);
    }, [dataEdited]);

    async function onSubmit (data, editType, closeForm) {
        const value = data[editType];
        console.log(data);
        console.log(editType);
        try {
            const res = await fetch('/api/edit_data', {
                method: 'POST',
                credentials: 'include',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({editType, value}),
            });

            if(res.ok) {
                console.log("Данные обновлены");
                switch(editType){
                    case 'u_name':
                        setName(value);
                        break;
                    case 'login':
                        setLogin(value);
                        break;
                    case 'job_position':
                        setRole(value);
                        break;
                    case 'email':
                        setEmail(value);
                        break;
                    case 'addr':
                        setAddress(value);
                        break;
                    default:
                        break;
                    }
                setDataEdited(true);
                resetEditForm();
                closeForm();
            } else {
                editDataSetError('root', {message: 'Неправильные данные'})
            }
        } catch(err) {
            editDataSetError('root', {message: 'Ошибка'});
        }
    };

    const editForm = (editType) => {
        //console.log(editType);
        return(
            <form onSubmit={handleEditData((data) =>
                onSubmit(data, editType, () => handlePropEdit(editType))
                )} noValidate>
                    <div className='dashboard-grid-submit-btns'>
                        <div className='div-flex-col'>
                                                    {editType === 'u_name' &&
                        <>
                            <input className='inputDashboard'
                            {...editData("u_name", {pattern: {value: /^[A-я]{2,30}[ ]{0,1}[A-я]{0,30}[ ]{0,1}[A-я]{0,30}$/i}})}
                            placeholder="ФИО" />
                            {editDataErrors.u_name && <p className='p-error'>Неправильный формат ФИО</p>}
                        </>}
                        {editType === 'login' &&
                        <>
                            <input className='inputDashboard'
                            {...editData("login", { required: "Введите логин" })}
                            placeholder="Логин" />  
                            {editDataErrors.login && <p className='p-error'>{editDataErrors.login.message}</p>}
                        </>}
                        {editType === 'email' &&
                        <>
                        <input className='inputDashboard'
                            type="email"
                            {...editData("email", {pattern: {value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: "Неверный почтовый адрес"}})}
                            placeholder="Почта" />
                            {editDataErrors.email && <p className='p-error'>Неверный формат почты</p>}
                        </>}
                        {editType === 'addr' && 
                        <input className='inputDashboard'
                        {...editData("addr")}
                        placeholder="Адрес" />}
                        </div>
                        <button type="submit" className="prop-submit-btn"></button>
                        <button type="button" className="prop-cancel-btn" onClick={() => handlePropEdit(editType)}></button>
                    </div>
            </form>
        )
    }

    const editButton = (type) => {
        return(
            <>
                {<button className="prop-edit-btn" onClick={() => handlePropEdit(type)}></button>}
            </>
        )
    }

    const printUserData = () => {
        return (
            <>
            <div className='dashboard-grid-3'>
                <div className="dashboard-grid-userdata">
                    <div className="grid-item-userdata">
                        {isEditingName ? editForm('u_name') : <p className="p-userdata-1">Имя: {name !== 'noname' ? name : 'Пусто'}</p>}
                    </div>
                    <div className="grid-item-userdata-1">
                        {isEditMode && editButton('u_name')}
                    </div>
                    <div className="grid-item-userdata">
                        {isEditingLogin ? editForm('login') :
                        <p className="p-userdata-1">Логин: {login !== 'nologin' ? login : 'Пусто'}</p>}
                    </div>
                    <div className="grid-item-userdata-1">
                        {isEditMode && editButton('login')}
                    </div>
                    <div className="grid-item-userdata">
                        <p className="p-userdata-1">Пароль: ••••••••</p>
                    </div>
                    <div className="grid-item-userdata-1">
                        {isEditMode && (
                            <button
                                type="button"
                                className="prop-edit-btn"
                                onClick={openPwd}
                                title="Изменить пароль"
                                aria-label="Изменить пароль"
                            />
                        )}
                    </div>
                    <div className="grid-item-userdata">
                        <p className="p-userdata-1">Роль: {translateRole(role)}</p>
                    </div>
                    <div className="grid-item-userdata-1">
                        {isEditMode && (role === 'observer' || role === 'moderator') && (
                            <button
                                type="button"
                                className="prop-notify-btn"
                                onClick={openNotify}
                                title="Запросить повышение должности"
                                aria-label="Запросить повышение должности"
                            />
                        )}
                    </div>
                    <div className="grid-item-userdata">
                        {isEditingEmail ? editForm('email') :
                        <p className="p-userdata-1">Почта: {email !== 'noemail' ? email : 'Пусто'}</p>}
                    </div>
                    <div className="grid-item-userdata-1">
                        {isEditMode && editButton('email')}
                    </div>
                    <div className="grid-item-userdata">
                        {isEditingAddress ? editForm('addr') :
                        <p className="p-userdata-1">Адрес: {address !== 'noaddress' ? address : 'Пусто'}</p>}
                    </div>
                    <div className="grid-item-userdata-1">
                        {isEditMode && editButton('addr')}
                    </div>
                </div>
            </div>
            </>
        )
    }

    if (auth) {
        return (
            <>
                <div className="dashboard-grid">
                    {/* 0 — данные аккаунта */}
                    <div
                        className={`grid-item ${!canEditUsers ? 'grid-item--tall' : ''} ${activeCard === 0 ? 'grid-item--active' : ''} ${activeCard !== null && activeCard !== 0 ? 'grid-item--hidden' : ''}`}
                    >
                        <div className='div-header-dashboard'>
                            <div className="div-header-dashboard__left">
                                <p className='p-header-dashboard'>Данные аккаунта</p>
                                <button className='dashboard-btn-edit' onClick={handleEdit}>Редактировать</button>
                                <button className='dashboard-btn' onClick={handleLogout}>Выйти из аккаунта</button>
                            </div>
                            <ExpandButton isActive={activeCard === 0} onClick={() => toggleCard(0)} />
                        </div>
                        <div className="div-line-dashboard" />
                        {dataEdited && <>
                            <div className='div-header-dashboard'>
                                <p style={{ color: 'lime' }}>Данные обновлены</p>
                            </div>
                            <div className="div-line-dashboard" />
                        </>}
                        {notifyMsg && <>
                            <div className='div-header-dashboard'>
                                <p style={{ color: 'lime' }}>{notifyMsg}</p>
                            </div>
                            <div className="div-line-dashboard" />
                        </>}
                        {printUserData()}
                    </div>

                    {/* 1..3 — таблицы */}
                    <div
                    className={`grid-item ${activeCard === 1 ? 'grid-item--active' : ''} ${activeCard !== null && activeCard !== 1 ? 'grid-item--hidden' : ''}`}
                    >
                    {/* --- шапка: только заголовок и кнопки --- */}
                    <div className='div-header-dashboard'>
                        <div className="div-header-dashboard__left">
                            <p className='p-header-dashboard'>Озёра</p>

                            {canAddLake && !isAddLakeOpen && !editingLake && (
                                <>
                                    <button className='dashboard-btn-add' onClick={openAddLake}>Добавить</button>
                                    <button className='dashboard-btn-edit' onClick={toggleEditTable}>
                                        {isEditTableMode ? 'Готово' : 'Редактировать'}
                                    </button>
                                    <button className='dashboard-btn-delete' onClick={toggleDeleteTable}>
                                        {isDeleteTableMode ? 'Готово' : 'Удалить'}
                                    </button>
                                </>
                            )}

                            {(isAddLakeOpen || editingLake) && (
                                <button
                                    className='dashboard-btn'
                                    onClick={() => {
                                        if (isAddLakeOpen) closeAddLake();
                                        if (editingLake) closeEditLake();
                                    }}
                                >Назад</button>
                            )}
                        </div>
                        <ExpandButton
                            isActive={activeCard === 1}
                            onClick={() => toggleCard(1)}
                        />
                    </div>

                    <div className="div-line-dashboard" />

                    {/* --- тело: форма добавления / форма редактирования / таблица --- */}
                    {isAddLakeOpen ? (
                        <AddLakeForm
                            onSuccess={() => {
                                setIsAddLakeOpen(false);
                                setTableReloadKey(k => k + 1);
                            }}
                            onCancel={closeAddLake}
                        />
                    ) : editingLake ? (
                        <EditLakeForm
                            initial={editingLake}
                            onSuccess={() => {
                                setEditingLake(null);
                                setTableReloadKey(k => k + 1);
                            }}
                            onCancel={closeEditLake}
                        />
                    ) : (
                        <DataTable
                            key={tableReloadKey}
                            endpoint="/api/table/lakes"
                            title=""
                            editMode={isEditTableMode}
                            onEditRow={openEditLake}
                            deleteMode={isDeleteTableMode}
                            onDeleteRow={openDeleteLake}
                            idKey="l_id"
                            hiddenColumns={['p_id']}
                        />
                    )}
                </div>
                {canEditUsers && ( 
                            <div
                className={`grid-item ${activeCard === 2 ? 'grid-item--active' : ''} ${activeCard !== null && activeCard !== 2 ? 'grid-item--hidden' : ''}`}
            >
                <div className='div-header-dashboard'>
                    <div className="div-header-dashboard__left">
                        <p className='p-header-dashboard'>Пользователи</p>

                        {canEditUsers && !isAddUserOpen && !editingUser && (
                            <>
                                <button className='dashboard-btn-add' onClick={openAddUser}>
                                    Добавить
                                </button>
                                <button
                                    className='dashboard-btn-edit'
                                    onClick={toggleEditUsersTable}
                                >
                                    {isEditTableUsers ? 'Готово' : 'Редактировать'}
                                </button>
                                <button className='dashboard-btn-delete' onClick={toggleDeleteUsersTable}>
                                    {isDeleteTableUsers ? 'Готово' : 'Удаление'}
                                </button>
                            </>
                        )}

                        {(isAddUserOpen || editingUser) && (
                            <button
                                className='dashboard-btn'
                                onClick={() => {
                                    if (isAddUserOpen) closeAddUser();
                                    if (editingUser)   closeEditUser();
                                }}
                            >Назад</button>
                        )}
                    </div>
                    <ExpandButton
                        isActive={activeCard === 2}
                        onClick={() => toggleCard(2)}
                    />
                </div>
                <div className="div-line-dashboard" />

                {isAddUserOpen ? (
                    <UserForm
                        mode="add"
                        onSuccess={() => {
                            setIsAddUserOpen(false);
                            setUsersReloadKey(k => k + 1);
                        }}
                        onCancel={closeAddUser}
                    />
                ) : editingUser ? (
                    <UserForm
                        mode="edit"
                        initial={editingUser}
                        onSuccess={() => {
                            setEditingUser(null);
                            setUsersReloadKey(k => k + 1);
                        }}
                        onCancel={closeEditUser}
                    />
                ) : (
                    <DataTable
                        key={usersReloadKey}
                        endpoint="/api/table/users"
                        title=""
                        editMode={isEditTableUsers}
                        onEditRow={openEditUser}
                        deleteMode={isDeleteTableUsers}
                        onDeleteRow={openDeleteUser}
                        idKey="u_id"
                        hideRow={(row) => selfId !== null && Number(row.u_id) === Number(selfId)}
                    />
                )}
            </div> )}
                        <div
                className={`grid-item ${activeCard === 3 ? 'grid-item--active' : ''} ${activeCard !== null && activeCard !== 3 ? 'grid-item--hidden' : ''}`}
            >
                <div className='div-header-dashboard'>
                    <div className="div-header-dashboard__left">
                        <p className='p-header-dashboard'>Измерения</p>

                        {canEditMeasurements && !isAddMeasurementOpen && !editingMeasurement && (
                            <>
                                <button className='dashboard-btn-add' onClick={openAddMeasurement}>
                                    Добавить
                                </button>
                                <button
                                    className='dashboard-btn-edit'
                                    onClick={toggleEditMeasurementsTable}
                                >
                                    {isEditTableMeasurements ? 'Готово' : 'Редактировать'}
                                </button>
                                <button className='dashboard-btn-delete' onClick={toggleDeleteMeasurementsTable}>
                                {isDeleteTableMeasurements ? 'Готово' : 'Удаление'}
                                </button>
                            </>
                        )}

                        {(isAddMeasurementOpen || editingMeasurement) && (
                            <button
                                className='dashboard-btn'
                                onClick={() => {
                                    if (isAddMeasurementOpen) closeAddMeasurement();
                                    if (editingMeasurement)   closeEditMeasurement();
                                }}
                            >Назад</button>
                        )}

                        {!isAddMeasurementOpen && !editingMeasurement && (
                            <button
                                className='dashboard-btn-view'
                                onClick={() => setIsSimpleMeasurements(v => !v)}
                            >
                                {isSimpleMeasurements ? 'Подробный вид' : 'Упрощённый вид'}
                            </button>
                        )}
                    </div>
                    <ExpandButton
                        isActive={activeCard === 3}
                        onClick={() => toggleCard(3)}
                    />
                </div>
                <div className="div-line-dashboard" />

                {isAddMeasurementOpen ? (
                    <MeasurementForm
                        mode="add"
                        onSuccess={() => {
                            setIsAddMeasurementOpen(false);
                            setMeasurementsReloadKey(k => k + 1);
                        }}
                        onCancel={closeAddMeasurement}
                    />
                ) : editingMeasurement ? (
                    <MeasurementForm
                        mode="edit"
                        initial={editingMeasurement}
                        onSuccess={() => {
                            setEditingMeasurement(null);
                            setMeasurementsReloadKey(k => k + 1);
                        }}
                        onCancel={closeEditMeasurement}
                    />
                ) : (
                                    <DataTable
                    key={measurementsReloadKey}
                    endpoint="/api/table/measurements"
                    title=""
                    idKey="p_id"
                    editMode={isEditTableMeasurements}
                    onEditRow={openEditMeasurement}
                    deleteMode={isDeleteTableMeasurements}
                    onDeleteRow={openDeleteMeasurement}
                    columnGroups={[
                                            {
                                                label: 'Отходы',
                                                keys: ['other_count', 'toxic_count', 'organic_count', 'mineral_count'],
                                            },
                                        ]}
                    renderCell={isSimpleMeasurements ? renderMeasurementCell : null}
                />
                )}
            </div>
            </div>
            {deletingMeasurement && (
                <div className="modal-overlay" onClick={closeDeleteMeasurement}>
                    <div className="modal-window" onClick={(e) => e.stopPropagation()}>
                        <p className="modal-title">Подтверждение удаления</p>
                        <p className="modal-text">
                            Вы действительно хотите удалить измерение #{deletingMeasurement.p_id}?
                            Озёра, привязанные к нему, останутся, но потеряют связь с измерением.
                            Это действие нельзя отменить.
                        </p>
                        {deleteMeasurementError && <p className="p-error">{deleteMeasurementError}</p>}
                        <div className="modal-actions">
                            <button type="button" className="modal-btn modal-btn--danger"
                                    onClick={confirmDeleteMeasurement} disabled={isDeletingMeasurement}>
                                {isDeletingMeasurement ? 'Удаление…' : 'Удалить'}
                            </button>
                            <button type="button" className="modal-btn"
                                    onClick={closeDeleteMeasurement} disabled={isDeletingMeasurement}>
                                Отмена
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {deletingLake && (
                <div className="modal-overlay" onClick={closeDeleteLake}>
                    <div className="modal-window" onClick={(e) => e.stopPropagation()}>
                        <p className="modal-title">Подтверждение удаления</p>
                        <p className="modal-text">
                            Вы действительно хотите удалить озеро
                            {deletingLake.l_name ? ` «${deletingLake.l_name}»` : ''}?
                            Это действие нельзя отменить.
                        </p>
                        {deleteError && <p className="p-error">{deleteError}</p>}
                        <div className="modal-actions">
                            <button
                                type="button"
                                className="modal-btn modal-btn--danger"
                                onClick={confirmDeleteLake}
                                disabled={isDeleting}
                            >
                                {isDeleting ? 'Удалить…' : 'Удалить'}
                            </button>
                            <button
                                type="button"
                                className="modal-btn"
                                onClick={closeDeleteLake}
                                disabled={isDeleting}
                            >
                                Отмена
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {deletingUser && (
                <div className="modal-overlay" onClick={closeDeleteUser}>
                    <div className="modal-window" onClick={(e) => e.stopPropagation()}>
                        <p className="modal-title">Подтверждение удаления</p>
                        <p className="modal-text">
                            Вы действительно хотите удалить пользователя
                            {deletingUser.u_name ? ` «${deletingUser.u_name}»` : ` #${deletingUser.u_id}`}?
                            Будут удалены его учётная запись, логин и пароль, активные сессии и
                            привязки к озёрам. Это действие нельзя отменить.
                        </p>
                        {deleteUserError && <p className="p-error">{deleteUserError}</p>}
                        <div className="modal-actions">
                            <button type="button" className="modal-btn modal-btn--danger"
                                    onClick={confirmDeleteUser} disabled={isDeletingUser}>
                                {isDeletingUser ? 'Удаление…' : 'Удалить'}
                            </button>
                            <button type="button" className="modal-btn"
                                    onClick={closeDeleteUser} disabled={isDeletingUser}>
                                Отмена
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {isNotifyOpen && (
                <div className="modal-overlay" onClick={closeNotify}>
                    <div className="modal-window" onClick={(e) => e.stopPropagation()}>
                        <p className="modal-title">Повышение должности</p>
                        <p className="modal-text">
                            {role === 'moderator'
                                ? 'Отправить уведомление администратору для повышения должности до администратора?'
                                : 'Отправить уведомление модерации для повышения должности?'}
                        </p>
                        {notifyError && <p className="p-error">{notifyError}</p>}
                        <div className="modal-actions">
                            <button type="button" className="modal-btn"
                                    onClick={sendNotify}
                                    disabled={notifyLeft > 0 || isSendingNotify}>
                                {isSendingNotify ? 'Отправка…' : notifyLeft > 0 ? `ОК (${notifyLeft})` : 'ОК'}
                            </button>
                            <button type="button" className="modal-btn"
                                    onClick={closeNotify} disabled={isSendingNotify}>
                                Отмена
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {isPwdOpen && (
                <div className="modal-overlay" onClick={closePwd}>
                    <div className="modal-window" onClick={(e) => e.stopPropagation()}>
                        <p className="modal-title">Смена пароля</p>
                        <form className="modal-form" onSubmit={pwdHandleSubmit(onPwdSubmit)} noValidate>
                            <input
                                className="inputDashboard"
                                type="password"
                                autoComplete="current-password"
                                {...pwdReg('oldPassword', { required: 'Введите текущий пароль' })}
                                placeholder="Текущий пароль"
                            />
                            {pwdErrors.oldPassword && <p className="p-error">{pwdErrors.oldPassword.message}</p>}

                            <input
                                className="inputDashboard"
                                type="password"
                                autoComplete="new-password"
                                {...pwdReg('newPassword', {
                                    required: 'Введите новый пароль',
                                    minLength: { value: 6, message: 'Минимум 6 символов' },
                                })}
                                placeholder="Новый пароль"
                            />
                            {pwdErrors.newPassword && <p className="p-error">{pwdErrors.newPassword.message}</p>}

                            <input
                                className="inputDashboard"
                                type="password"
                                autoComplete="new-password"
                                {...pwdReg('repeatPassword', {
                                    required: 'Повторите новый пароль',
                                    validate: (v) => v === pwdGetValues('newPassword') || 'Пароли не совпадают',
                                })}
                                placeholder="Повторите новый пароль"
                            />
                            {pwdErrors.repeatPassword && <p className="p-error">{pwdErrors.repeatPassword.message}</p>}

                            {pwdErrors.root && <p className="p-error">{pwdErrors.root.message}</p>}

                            <div className="modal-actions">
                                <button type="submit" className="modal-btn" disabled={isPwdSubmitting}>
                                    {isPwdSubmitting ? 'Сохранение…' : 'Сохранить'}
                                </button>
                                <button type="button" className="modal-btn" onClick={closePwd} disabled={isPwdSubmitting}>
                                    Отмена
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            </>
        );
    }
    else {
        return (<Loader/>);
    }
}

export default Dashboard