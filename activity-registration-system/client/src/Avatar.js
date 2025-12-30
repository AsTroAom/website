import React from 'react';

export default function Avatar({ name = '', size = 40, style = {} }) {
  const initials = name
    .split('')
    .filter(Boolean)
    .slice(0, 2)
    .join('');

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'linear-gradient(135deg,#667eea,#764ba2)',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        fontSize: size * 0.4,
        ...style
      }}
    >
      {initials || '用户'}
    </div>
  );
}


