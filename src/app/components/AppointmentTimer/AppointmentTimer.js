import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import './AppointmentTimer.scss';

const AppointmentTimer = () => {
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [appointmentData, setAppointmentData] = useState(null);
  const timerRef = useRef(null); 
  const router = useRouter();

  useEffect(() => {
    const checkTimer = () => {
      const savedTimer = sessionStorage.getItem('appointmentTimer');
      if (savedTimer) {
        try {
          const timerData = JSON.parse(savedTimer);
          const remainingTime = Math.floor((timerData.endTime - Date.now()) / 1000);
          
          if (remainingTime > 0) {
            setTimeRemaining(remainingTime);
            setAppointmentData(timerData);
          } else {
            sessionStorage.removeItem('appointmentTimer');
            setTimeRemaining(null);
            setAppointmentData(null);
          }
        } catch (error) {
          console.error('Error parsing timer data:', error);
          sessionStorage.removeItem('appointmentTimer');
          setTimeRemaining(null);
          setAppointmentData(null);
        }
      } else {
        setTimeRemaining(null);
        setAppointmentData(null);
      }
    };

    checkTimer();
    const intervalId = setInterval(checkTimer, 1000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (timeRemaining !== null && timeRemaining > 0) {

      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            sessionStorage.removeItem('appointmentTimer');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }
  }, [timeRemaining]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };


  if (timeRemaining === null || timeRemaining <= 0) {
    return null;
  }

  const isCritical = timeRemaining <= 30;
  const isWarning = timeRemaining <= 60 && timeRemaining > 30;

  return (
    <div 
      className="navbar-timer-container" 
      role="button"
      tabIndex={0}
      aria-label={`Complete booking in ${formatTime(timeRemaining)}. Click to continue.`}
    >
      <div className={`navbar-timer ${isCritical ? 'critical' : ''} ${isWarning ? 'warning' : ''}`}>
        <div className="timer-icon-wrapper">
          <span className="timer-icon">⏳</span>
          <div className="timer-pulse"></div>
        </div>
        <div className="timer-text">
          <span className="timer-label">Complete booking in</span>
          <div className="timer-value-container">
            <strong className="timer-value">{formatTime(timeRemaining)}</strong>
            {isCritical && <span className="timer-alert">HURRY!</span>}
          </div>
        </div>
        {/* <span className="timer-arrow">→</span> */}
      </div>
    </div>
  );
};

export default AppointmentTimer;