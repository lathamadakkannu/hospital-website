import React from 'react';
import './LoadingComman.scss';

const LoadingComman = ({ 
  text = "Loading...", 
  fullScreen = true,
  size = "medium",
  color = "primary", 
  customColor = "",
  backgroundColor = "translucent", 
  blurStrength = "medium" 
}) => {
  const sizeClass = `size-${size}`;
  const colorClass = color === 'custom' ? '' : `color-${color}`;
  const bgClass = `bg-${backgroundColor}`;
  const blurClass = `blur-${blurStrength}`;
  
  const customStyle = color === 'custom' ? { '--custom-loader-color': customColor } : {};

  return (
    <div className={`loading ${fullScreen ? 'fullscreen' : 'inline'} ${bgClass} ${blurClass}`}>
      <div className={`loading-container ${sizeClass}`}>
        <div className="lds-ellipsis">
          <div className={colorClass} style={customStyle}></div>
          <div className={colorClass} style={customStyle}></div>
          <div className={colorClass} style={customStyle}></div>
          <div className={colorClass} style={customStyle}></div>
        </div>
        {text && <div className={`loading-text ${colorClass}`} style={customStyle}>{text}</div>}
      </div>
    </div>
  );
};

export default LoadingComman;