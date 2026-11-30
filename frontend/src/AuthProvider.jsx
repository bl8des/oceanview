import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const debug = false;

    const [isLoading, setIsLoading] = useState(false);

    const [auth, setAuthState] = useState(() => {
        if(debug){
            return true;
        } else {
            return localStorage.getItem('isAuth') === 'true';
        }
    });
    
    const setAuth = (value) => {
        setAuthState(value);
        if (value) {
        localStorage.setItem('isAuth', 'true');
        } else {
        localStorage.removeItem('isAuth');
        }
    };

    const [role, setRoleState] = useState(() => {
        return localStorage.getItem('role') || 'norole';
    })

    const setRole = (valueRole) => {
        setRoleState(valueRole);
        if (!valueRole || valueRole === 'norole') {
            localStorage.removeItem('role');
        } else {
            localStorage.setItem('role', valueRole);
        }
    }

    const [login, setLoginState] = useState(() => {
        return localStorage.getItem('login') || 'nologin';
    })

    const setLogin = (valueRole) => {
        setLoginState(valueRole);
        if (!valueRole || valueRole === 'nologin') {
            localStorage.removeItem('login');
        } else {
            localStorage.setItem('login', valueRole);
        }
    }

    const [name, setNameState] = useState(() => {
        return localStorage.getItem('name') || 'noname';
    })
    const setName = (valueRole) => {
        setNameState(valueRole);
        if (!valueRole || valueRole === 'noname') {
            localStorage.removeItem('name');
        } else {
            localStorage.setItem('name', valueRole);
        }
    }

    const [address, setAddressState] = useState(() => {
        return localStorage.getItem('address') || 'noaddress';
    })
    const setAddress = (valueRole) => {
        setAddressState(valueRole);
        if (!valueRole || valueRole === 'noaddress') {
            localStorage.removeItem('address');
        } else {
            localStorage.setItem('address', valueRole);
        }
    }

    const [email, setEmailState] = useState(() => {
        return localStorage.getItem('email') || 'noemail';
    })
    const setEmail = (valueRole) => {
        setEmailState(valueRole);
        if (!valueRole || valueRole === 'noemail') {
            localStorage.removeItem('email');
        } else {
            localStorage.setItem('email', valueRole);
        }
    }

    // синхронизация
    useEffect(() => {
        if(localStorage.getItem('isAuth') !== 'true') {
            return;
        }
        
        const syncAuth = async () => {
            // логика выхода: очистка токена, редирект на /login и т.п.
            try {
                const res = await fetch('/api/login', {
                    method: 'GET',
                    credentials: 'include'
                });

                const data = await res.json();
                if(data.auth == false) {
                    setAuth(false);
                    setLogin('nologin');
                    setRole('norole');
                    setName('noname');
                    setEmail('noemail');
                    setAddress('noaddress');
                }
            } catch (err) {
                console.error(err);
            }
        };

        syncAuth();
    }, []);

    return (
        <AuthContext.Provider value={{ login, setLogin, auth, setAuth, isLoading, setIsLoading, role, setRole,
            name, setName, address, setAddress, email, setEmail
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}