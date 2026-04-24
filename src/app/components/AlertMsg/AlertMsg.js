import React from 'react';
import './AlertMsg.scss';

const AlertMsg = ({ visible, message, type, onClose }) => {
  if (!visible) return null;

  return (
    <div className={`alert alert-${type}`}>
      <span>{message}</span>
      <button className="alert-close" onClick={onClose} aria-label="Close alert">
        ×
      </button>
    </div>
  );
};

export default AlertMsg;
