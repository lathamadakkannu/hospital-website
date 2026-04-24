"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HiMenu, HiX } from "react-icons/hi";
import "./Header.scss";
import { useRouter } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { selectIsAuthenticated, selectCurrentUser } from '../../redux/slices/authSlice';
import { getUserById, updateSlotActiveStatus } from '../../services/api';
import AppointmentTimer from "../AppointmentTimer/AppointmentTimer";

export default function Header() {
  const defaultAvatar = "/images/profile.png";

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);
  const userId = useSelector((state) => state.auth.user?.userId || 0);

  const router = useRouter();
  const dispatch = useDispatch();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);
  const [userData, setUserData] = useState(null);

  const [showNavConfirmation, setShowNavConfirmation] = useState({
    visible: false,
    action: null,
    message: "",
    title: ""
  });

  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    currentUser: null
  });

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Confirmation Dialog Component
  const ConfirmationDialog = ({ 
    isOpen, 
    title, 
    message, 
    onConfirm, 
    onCancel,
    confirmText = "Yes, Continue",
    cancelText = "No, Stay"
  }) => {
    if (!isOpen) return null;

    return (
      <div className="confirmation-overlay-header">
        <div className="confirmation-dialog-header">
          <h3 className="dialog-title-header">{title}</h3>
          <p className="dialog-message-header">{message}</p>
          <div className="dialog-actions-header">
            <button 
              className="dialog-btn-header dialog-btn--cancel-header"
              onClick={onCancel}
            >
              {cancelText}
            </button>
            <button 
              className="dialog-btn-header dialog-btn--confirm-header"
              onClick={onConfirm}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Handle navigation with timer check and slot release
  const handleNavigationWithTimerCheck = (href, closeMenuFn) => {
    const savedTimer = sessionStorage.getItem('appointmentTimer');
    if (savedTimer) {
      const timerData = JSON.parse(savedTimer);
      const timeLeft = timerData.endTime - Date.now();
      
      if (timeLeft > 0) {
        setShowNavConfirmation({
          visible: true,
          title: "Appointment in Progress",
          message: "You have an active appointment timer. Navigating away will release your reserved slot. Do you want to continue?",
          action: async () => {
      
            if (timerData.slotId) {
              try {
                await updateSlotActiveStatus(timerData.slotId, true, timerData.appointmentDate);
                console.log('Slot released successfully');
              } catch (error) {
                console.error('Failed to release slot:', error);
              }
            }
            
            sessionStorage.removeItem('appointmentTimer');
            setShowNavConfirmation({ visible: false, action: null, message: "", title: "" });
            router.push(href);
            if (closeMenuFn) closeMenuFn();
          }
        });
        return false;
      }
    }
    
    router.push(href);
    if (closeMenuFn) closeMenuFn();
    return true;
  };

  useEffect(() => {
    const fetchUserData = async () => {
      if (isAuthenticated && userId) {
        try {
          const data = await getUserById(userId);
          setUserData(data);
        } catch (error) {
          console.error("Failed to fetch user data:", error);
          setUserData(null);
        }
      } else {
        setUserData(null);
      }
    };

    fetchUserData();
  }, [isAuthenticated, userId]);

  const reduxIsAuthenticated = useSelector(selectIsAuthenticated);
  const reduxCurrentUser = useSelector(selectCurrentUser);

  useEffect(() => {
    if (isClient) {
      setAuthState({
        isAuthenticated: reduxIsAuthenticated,
        currentUser: reduxCurrentUser
      });
    }
  }, [isClient, reduxIsAuthenticated, reduxCurrentUser]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  const isActive = (href) => {
    if (href === "/") {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  const handleAuthAction = () => {
    const savedTimer = sessionStorage.getItem('appointmentTimer');
    if (savedTimer) {
      const timerData = JSON.parse(savedTimer);
      const timeLeft = timerData.endTime - Date.now();
      
      if (timeLeft > 0) {
        setShowNavConfirmation({
          visible: true,
          title: "Logout Warning",
          message: "You have an appointment timer running. Logging out will release your reserved slot. Are you sure you want to logout?",
          action: async () => {
            // Release the slot before logout
            if (timerData.slotId) {
              try {
                await updateSlotActiveStatus(timerData.slotId, true, timerData.appointmentDate);
                console.log('Slot released on logout');
              } catch (error) {
                console.error('Failed to release slot on logout:', error);
              }
            }
            
            sessionStorage.removeItem('appointmentTimer');
            dispatch(logout());
            setShowNavConfirmation({ visible: false, action: null, message: "", title: "" });
            router.push('/');
            closeMenu();
          }
        });
        return;
      }
    }
    
    if (authState.isAuthenticated) {
      dispatch(logout());
      router.push('/');
    } else {
      router.push('/components/Login');
    }
    closeMenu();
  };

  const handleProfile = () => {
    handleNavigationWithTimerCheck('/pages/Profile', closeMenu);
  };

  const displayUser = {
    ...(currentUser || {}),
    ...(userData || {}),
    imageUrl: userData?.imageUrl || currentUser?.userProfileUrl || defaultAvatar,
  };

  return (
    <header className="Header">
      <ConfirmationDialog
        isOpen={showNavConfirmation.visible}
        title={showNavConfirmation.title}
        message={showNavConfirmation.message}
        onConfirm={showNavConfirmation.action}
        onCancel={() => setShowNavConfirmation({ visible: false, action: null, message: "", title: "" })}
        confirmText="Yes, Continue"
        cancelText="No, Stay"
      />

      <div className="Header__container">
        <Link href="/" className="Header__logo" aria-label="Home">
          <img
            src="/images/logo health2.png"
            alt="Website Logo"
            className="Header__logoImage"
          />
        </Link>

        <button
          className="Header__menuButton"
          onClick={toggleMenu}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <HiX size={24} /> : <HiMenu size={24} />}
        </button>

        <nav className={`Header__nav ${isMenuOpen ? "Header__nav--open" : ""}`}>
          {isClient && authState.isAuthenticated && (
            <div className="user-profile user-profile--mobile">
              <span className="helloText" onClick={handleProfile}>
                <img
                  src={displayUser.imageUrl}
                  alt="User profile"
                  className="user-avatar"
                  width={60}
                  height={60}
                />
              </span>
              <div className="user-info">
                <span className="username p">{authState.currentUser?.userName}</span>
                <span className="role p">{authState.currentUser?.roleName || 'User'}</span>
              </div>
            </div>
          )}

          <Link
            href="/"
            className={`Header__link ${isActive("/") ? "Header__link--active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              handleNavigationWithTimerCheck("/", closeMenu);
            }}
          >
            HOME
          </Link>

          <Link
            href="/pages/About"
            className={`Header__link ${isActive("/pages/About") ? "Header__link--active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              handleNavigationWithTimerCheck("/pages/About", closeMenu);
            }}
          >
            ABOUT
          </Link>

          <Link
            href="/pages/Service"
            className={`Header__link ${isActive("/pages/Service") ? "Header__link--active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              handleNavigationWithTimerCheck("/pages/Service", closeMenu);
            }}
          >
            SERVICES
          </Link>

          <Link
            href="/pages/Doctors"
            className={`Header__link ${isActive("/pages/Doctors") ? "Header__link--active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              handleNavigationWithTimerCheck("/pages/Doctors", closeMenu);
            }}
          >
            OUR DOCTORS
          </Link>

          <Link
            href="/pages/Contact"
            className={`Header__link ${isActive("/pages/Contact") ? "Header__link--active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              handleNavigationWithTimerCheck("/pages/Contact", closeMenu);
            }}
          >
            CONTACT
          </Link>

          <button
            className="Header__loginBtn Header__loginBtn--mobile"
            onClick={handleAuthAction}
          >
            {authState.isAuthenticated ? 'Logout' : 'Login'}
          </button>
        </nav>

        {isMenuOpen && (
          <div
            className="Header__overlay"
            onClick={closeMenu}
            aria-hidden="true"
          />
        )}

        {isClient && (
          <div className="user-profile user-profile--desktop">
            {authState.isAuthenticated ? (
              <div
                onClick={handleProfile}
                style={{ display: 'flex', cursor: 'pointer' }}
              >
                <div className="helloText">
                  <img
                    src={displayUser.imageUrl}
                    alt="User profile"
                    className="user-avatar"
                    width={60}
                    height={60}
                  />
                </div>
                  
                <div className="user-info">
                  <span className="username p">{authState.currentUser?.userName}</span>
                  <span className="role p">{authState.currentUser?.roleName || 'User'}</span>
                </div>
              </div>
            ) : null}
            <button
              className="Header__loginBtn Header__loginBtn--desktop"
              onClick={handleAuthAction}
            >
              {authState.isAuthenticated ? 'Logout' : 'Login'}
            </button>

            <AppointmentTimer/>
          </div>
        )}
      </div>
    </header>
  );
}