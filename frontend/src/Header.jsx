import './Header.css'
import { Link } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { useEffect, useState } from 'react';

function Header() {
  const { auth, setAuth, isLoading, setIsLoading, role } = useAuth();
  const canModerate = ['admin', 'moderator'].includes(role);

  const[showAccountBtn, setShowAccountBtn] = useState(false);
  useEffect(() => {
    if(auth) {
        setShowAccountBtn(true);
    }
    else {
        setShowAccountBtn(false);
    }
  }, [auth]);

  if(showAccountBtn){
    return (
        <>
            <div className="div-header-bg">
                <header>
                    <Link to="/" className="logo-btn">
                        OceanView
                    </Link>
                    <Link to="/members" className="before-logo-btn">
                        Список участников
                    </Link>
                    {canModerate && (
                        <Link to="/notifications" className="notify-link" title="Уведомления" aria-label="Уведомления">
                            <img src="/notify.svg" alt="" width={22} height={22} />
                        </Link>
                    )}
                    <Link to="/dashboard" className="login-btn">Аккаунт</Link>
                </header>
            </div>
        </>
    );
  }
  else {
    return (
        <>
        <div className="div-header-bg">
            <header>
                <Link to="/" className="logo-btn">
                    OceanView
                </Link>
                <Link to="/members" className="before-logo-btn">
                    Список участников
                </Link>
                <Link to="/login" className="login-btn">Вход</Link>
            </header>
        </div>
        </>
    );
  }
}

export default Header