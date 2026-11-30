import React, { Fragment } from 'react';
import {useForm} from 'react-hook-form';
import {useNavigate, useLocation} from 'react-router-dom';
import {useState, useEffect, useRef} from 'react'
import { Link } from 'react-router-dom';
import Header from './Header.jsx'
import './Login.css'
import Popup from './Popup.jsx'
import { useAuth } from './AuthProvider.jsx';
import Loader from './LoginForms/Loader.jsx'

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { auth, setAuth, setLogin, isLoading, setIsLoading, setRole, 
        setName, setAddress, setEmail } = useAuth();

    // проверка сессии при входе
    useEffect(() => {
        if(auth){
                console.log("Данные корректны");
                navigate('/dashboard');
        } else {
                console.log("Сессия не активна");
        }
    }, [auth, isLoading, navigate, location.key]);

    // для регистрации
    const [regForm, setRegForm] = useState(false);
    function handleClick(){
        {
            setRegForm(!regForm);
        }
    }

    // дополнительные данные
    const [nextForm, setNextForm] = useState(false);
    function handleNextClick() {
        setNextForm(!nextForm);
    }

    // логин при входе на /login
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm();

    async function onSubmit (data) {
        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                credentials: 'include',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data),
            });

            if(res.ok) {
                const resData = await res.json();
                console.log("Данные корректны");
                setAuth(true);
                setLogin(resData.login != "" ? resData.login : 'nologin');
                setRole(resData.job_position != "" ? resData.job_position : 'norole');
                setName(resData.name != "" ? resData.name : 'noname');
                setAddress(resData.address != "" ? resData.address : 'noaddress');
                setEmail(resData.email != "" ? resData.email : 'noemail');
                navigate('/dashboard');
            } else {
                setError('root', {message: 'Неправильные данные'})
            }
        } catch(err) {
            setError('root', {message: 'Ошибка сети'});
        }
    };

    // возврат формы для логина
    function loginForm(){
        return(
            <>
                <form className='loginForm' onSubmit={handleSubmit(onSubmit)}>
                    <input className='inputLogin'
                        {...register("login", { required: "Введите логин" })}
                        placeholder="Логин"
                    />
                    {errors.login && <p style={{ color: "red" }}>{errors.login.message}</p>}
                    <input className='inputLogin'
                        type="password"
                        {...register("password", { minLength: 6 })}
                        placeholder="Пароль"
                    />
                    {errors.password && <p style={{ color: "red" }}>Минимум 6 символов</p>}
                    <div className="form-btn-container">
                        <button type="submit" className="loginpage-btn">Вход</button>
                    </div>
                    <div className="reg-container">
                        <p>Нет аккаунта? <a onClick={handleClick} className="reg-link">Регистрация</a></p>    
                    </div>
                </form>
            </>
        )
    }
    
    // регистрация - основные данные
    const {
        register : loginReg,
        handleSubmit : loginHandleSubmit,
        setError : loginSetError,
        formState: { errors : loginErrors }
    } = useForm();

    const mainDataRef = useRef(null);   
    async function onMainData(data_main) {
        mainDataRef.current = data_main;
        setNextForm(!nextForm);
    }

    // возврат формы для регистрации - основные данные
    function mainRegisterForm() {
        return(
            <>
                <form className='loginForm' onSubmit={loginHandleSubmit(onMainData)}>
                    <p className="p-formText">Основная информация</p>
                    <input className='inputLogin'
                        {...loginReg("loginReg", { required: "Введите логин", 
                            pattern: {value: /^[A-Za-z0-9_]{3,}$/i}
                        })}
                        placeholder="Логин"
                    />  
                    {loginErrors.loginReg && (
                        <p style={{ color: "red" }}>
                            {loginErrors.loginReg.type === "required" && "Введите логин"}
                            {loginErrors.loginReg.type === "pattern" && "Без пробелов, минимум 3 символа"}
                        </p>
                    )}
                    <input className='inputLogin'
                        type="password"
                        {...loginReg("passwordReg", { required: "Введите пароль", minLength: 6 })}
                        placeholder="Пароль"
                    />
                    {loginErrors.passwordReg && <p style={{ color: "red" }}>Минимум 6 символов</p>}
                    <div className="form-btn-container">
                        <button type="button" className="loginpage-btn" onClick={handleClick}>Назад</button>
                        <button type="submit" className="loginpage-btn">Далее</button>
                    </div>
                    <div className="reg-container">
                        <p>Есть аккаунт? <a onClick={handleClick} className="reg-link">Вход</a></p>    
                    </div>
                </form>
            </>
        )
    }

    // дополнительные данные при регистрации
    const {
        register : finalReg,
        handleSubmit : finalHandleSubmit,
        setError : finalSetError,
        formState: { errors: finalErrors }
    } = useForm();

    // регистрация - дополнительные данные
    async function onFinalData(data_final) {
        try {
            const res = await fetch('api/register', {
                method: 'POST',
                credentials: 'include',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({...mainDataRef.current, ...data_final}),
            });

            if(res.ok) {
                setRegForm(!regForm);
            } else {
                finalSetError('root', {message: 'Неправильные данные'})
            }
        }
        catch(err) {
            finalSetError('root', {message: 'Ошибка сети'});
        }
    }

    // обработка информации
    function showDialog() {
        
    }

    // возврат формы для регистрации - дополнительные данные
    function finalRegisterForm() {
        return(
            <>
                <form className='loginForm' onSubmit={(finalHandleSubmit(onFinalData))} noValidate>
                    <p className="p-formText">Дополнительная информация <Popup text="Эти поля не обязательно заполнять. Заполняется по желанию." /></p>
                    <input className='inputLogin'
                        type="email"
                        {...finalReg("email", {pattern: {value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Неверный почтовый адрес"}})}
                        placeholder="Почта"
                    />
                    {finalErrors.email && <p style={{ color: "red" }}>Неверный формат почты</p>}
                    <select className='selectLogin' {...finalReg("job_position")}>
                        <option value="" disabled>Выберите роль...</option>
                        <option value="norole">Нет роли</option>
                        <option value="researcher">Исследователь</option>
                        <option value="observer">Наблюдатель</option>
                    </select>
                    {finalErrors.job_position && <p style={{ color: "red" }}>Выберите должность</p>}
                    <input className='inputLogin'
                        {...finalReg("username", {pattern: {value: /^[A-я]{2,30}[ ]{0,1}[A-я]{0,30}[ ]{0,1}[A-я]{0,30}$/i}})}
                        placeholder="ФИО"
                    />
                    {finalErrors.username && <p style={{ color: "red" }}>Неправильный формат ФИО</p>}
                    <input className='inputLogin'
                        {...finalReg("phone",
                            {pattern: {value: /^[0-9]{10,15}$/i,
                            message: "Неверный формат телефона"}}
                        )}
                        placeholder="Телефон"
                    />
                    {finalErrors.phone && <p style={{color: "red"}}>{finalErrors.phone.message}</p>}
                    <input className='inputLogin'
                        {...finalReg("address")}
                        placeholder="Адрес"
                    />
                    <div className="form-btn-container">
                        <button type="button" className="loginpage-btn" onClick={handleNextClick}>Назад</button>
                        <button type="submit" className="loginpage-btn">Завершить</button>
                    </div>
                </form>
            </>
        );
    }

    /*
                        <input
                        {...finalReg("passport",
                            {pattern: {value: /^[0-9]{4} [0-9]{6}$/i,
                                message: "Неверный формат паспорта"
                            }}
                        )}
                        placeholder="Паспорт"
                    />
    */


    if(!auth){
        if(!regForm){
            return (
                <>{loginForm()}</>
            );
        }
        else if(nextForm) {
            return (
                <><Fragment key="final-form">{finalRegisterForm()}</Fragment></>
            )
        }
        else {
            return (
                <><Fragment key="main-form">{mainRegisterForm()}</Fragment></>
            )
        }
    }
    else {
        return <Loader/>
    }
}
export default Login;