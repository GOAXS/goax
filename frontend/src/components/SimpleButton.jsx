import React from 'react';

const SimpleButton = ({ 
  children = 'Button Text', 
  onClick, 
  ariaLabel,
  disabled = false,
  ...props 
}) => {
  const buttonStyle = {
    height: '40px',
    width: '100px',
    borderRadius: '4px',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#FFFFFF',
    backgroundColor: '#007BFF',
    border: '1px solid #007BFF',
    cursor: disabled ? 'not-allowed' : 'pointer',
    outline: 'none',
    transition: 'background-color 0.2s ease-in-out',
    opacity: disabled ? 0.6 : 1
  };

  const handleMouseEnter = (e) => {
    if (!disabled) {
      e.target.style.backgroundColor = '#0056b3';
    }
  };

  const handleMouseLeave = (e) => {
    if (!disabled) {
      e.target.style.backgroundColor = '#007BFF';
    }
  };

  const handleMouseDown = (e) => {
    if (!disabled) {
      e.target.style.backgroundColor = '#004085';
    }
  };

  const handleMouseUp = (e) => {
    if (!disabled) {
      e.target.style.backgroundColor = '#0056b3';
    }
  };

  const handleClick = (e) => {
    if (!disabled && onClick) {
      onClick(e);
    }
  };

  return (
    <button
      id="simple-button"
      className="simple-button"
      style={buttonStyle}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel || children}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export default SimpleButton;