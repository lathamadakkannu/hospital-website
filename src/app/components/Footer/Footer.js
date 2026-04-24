"use client";
import { useState } from "react";
import Link from "next/link";
import "./Footer.scss";
import { useRouter } from 'next/navigation';
import { updateSlotActiveStatus } from '../../services/api';

export default function Footer() {
  const router = useRouter();
  const [showNavConfirmation, setShowNavConfirmation] = useState({
    visible: false,
    action: null,
    message: "",
    title: ""
  });

  // Confirmation Dialog Component (same as Header)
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
      <div className="confirmation-overlay-footer">
        <div className="confirmation-dialog-footer">
          <h3 className="dialog-title-footer">{title}</h3>
          <p className="dialog-message-footer">{message}</p>
          <div className="dialog-actions-footer">
            <button 
              className="dialog-btn-footer dialog-btn--cancel-footer"
              onClick={onCancel}
            >
              {cancelText}
            </button>
            <button 
              className="dialog-btn-footer dialog-btn--confirm-footer"
              onClick={onConfirm}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Handle navigation with timer check
  const handleNavigationWithTimerCheck = (href) => {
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
          }
        });
        return false;
      }
    }
    
    router.push(href);
    return true;
  };

  // Handler for footer link clicks
  const handleFooterLinkClick = (e, href) => {
    e.preventDefault();
    handleNavigationWithTimerCheck(href);
  };

  return (
    <>
      <ConfirmationDialog
        isOpen={showNavConfirmation.visible}
        title={showNavConfirmation.title}
        message={showNavConfirmation.message}
        onConfirm={showNavConfirmation.action}
        onCancel={() => setShowNavConfirmation({ visible: false, action: null, message: "", title: "" })}
        confirmText="Yes, Continue"
        cancelText="No, Stay"
      />

      <footer className="footer">
        <div className="container">
          <h1 className="logo h1">LOGO</h1>
          <nav className="navLinks">
            <Link 
              href="/" 
              onClick={(e) => handleFooterLinkClick(e, "/")}
            >
              Home
            </Link>
            <Link 
              href="/pages/About"
              onClick={(e) => handleFooterLinkClick(e, "/pages/About")}
            >
              About Us
            </Link>
            <Link 
              href="/pages/Service"
              onClick={(e) => handleFooterLinkClick(e, "/pages/Service")}
            >
              Our Services
            </Link>
            <Link 
              href="/pages/Doctors"
              onClick={(e) => handleFooterLinkClick(e, "/pages/Doctors")}
            >
              Our Doctors
            </Link>
            <Link 
              href="/pages/Contact"
              onClick={(e) => handleFooterLinkClick(e, "/pages/Contact")}
            >
              Contact Us
            </Link>
          </nav>
          <div className="socialLinks">
            <Link href="#" onClick={(e) => e.preventDefault()}>Facebook</Link>
            <span>|</span>
            <Link href="#" onClick={(e) => e.preventDefault()}>Twitter</Link>
            <span>|</span>
            <Link href="#" onClick={(e) => e.preventDefault()}>Instagram</Link>
            <span>|</span>
            <Link href="#" onClick={(e) => e.preventDefault()}>LinkedIn</Link>
          </div>
          <div className="copy p">
            © {new Date().getFullYear()} @Hospital Name. All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}