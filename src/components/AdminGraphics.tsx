import React from 'react'

export function AdminIcon() {
  return (
    <img
      src="/favicon.png"
      alt="IELTS The Tutors"
      style={{
        width: 24,
        height: 24,
        objectFit: 'contain',
        display: 'block',
      }}
    />
  )
}

export function AdminLogo() {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
        padding: '12px 24px',
        borderRadius: 16,
      }}
    >
      <img
        src="/images/logo.png"
        alt="IELTS The Tutors"
        style={{
          height: 52,
          width: 'auto',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>
  )
}

