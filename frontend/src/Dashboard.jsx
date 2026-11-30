import './Dashboard.css'
import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react'
import { useAuth } from './AuthProvider';
import Loader from './LoginForms/Loader';
import Popup from './Popup.jsx';
import {useForm} from 'react-hook-form';

function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();
    const { auth, setAuth, login, setLogin, isLoading, setIsLoading, role, setRole, setEmail, setAddress, setName,
            name, address, email, } = useAuth();
    const [isEditMode, setEditMode] = useState(false);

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
                        {editType === 'job_position' &&
                        <>
                            <select className='selectDashboard' {...editData("job_position")}>
                                <option value="" disabled>Выберите роль...</option>
                                <option value="norole">Нет роли</option>
                                <option value="researcher">Исследователь</option>
                                <option value="observer">Наблюдатель</option>
                            </select>
                            {editDataErrors.job_position && <p className='p-error'>Выберите должность</p>}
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
                        {isEditingRole ? editForm('job_position') :
                        <p className="p-userdata-1">Роль: {role !== 'norole' ? role : 'Пусто'}</p>}
                    </div>
                    <div className="grid-item-userdata-1">
                        {isEditMode && editButton('job_position')}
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

    if(auth){
        return (
        <>
            <div className="dashboard-grid">
                <div className="grid-item">
                    <div className='div-header-dashboard'>
                        <p className='p-header-dashboard'>Данные аккаунта</p>
                        <button className='dashboard-btn-edit' onClick={handleEdit}>Редактировать</button>
                        <button className='dashboard-btn' onClick={handleLogout}>Выйти из аккаунта</button>
                    </div>
                    <div className="div-line-dashboard" />
                    {dataEdited && <>
                        <div className='div-header-dashboard'>
                            <p style={{color: 'lime'}}>Данные обновлены</p>
                        </div>
                        <div className="div-line-dashboard" />
                    </>}
                    {printUserData()}
                </div>
                <div className="grid-item">
                    <p className='p-header-dashboard'>2</p>
                    <div className="div-line-dashboard" />
                </div>
                <div className="grid-item">
                    <p className='p-header-dashboard'>3</p>
                    <div className="div-line-dashboard" />
                </div>
                <div className="grid-item">
                    <p className='p-header-dashboard'>4</p>
                    <div className="div-line-dashboard" />
                </div>
            </div>
        </>
    )
    }
    else {
        return (<Loader/>);
    }
}

export default Dashboard