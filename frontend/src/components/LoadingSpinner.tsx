import React from 'react';
import { Loader2, Sparkles, BrainCircuit } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
  subMessage?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'ring' | 'agent' | 'pulse';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Processing...',
  subMessage,
  size = 'md',
  variant = 'ring'
}) => {
  const sizeMap = {
    sm: 18,
    md: 28,
    lg: 44
  };

  const px = sizeMap[size];

  if (variant === 'agent') {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        padding: '24px 16px'
      }}>
        <div style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '64px',
          height: '64px'
        }}>
          {/* Glowing pulse aura */}
          <div style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(99, 102, 241, 0.45) 0%, rgba(139, 92, 246, 0.1) 70%)',
            animation: 'pulseGlow 2s infinite ease-in-out'
          }} />
          
          {/* Rotating gradient ring */}
          <div style={{
            position: 'absolute',
            inset: '2px',
            borderRadius: '50%',
            border: '2px dashed rgba(99, 102, 241, 0.6)',
            animation: 'spin 6s linear infinite'
          }} />

          {/* Central AI icon */}
          <div style={{
            position: 'relative',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(99, 102, 241, 0.6)'
          }}>
            <BrainCircuit size={22} color="#ffffff" />
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <p style={{
            fontSize: '14px',
            fontWeight: 600,
            color: '#f8fafc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}>
            <Sparkles size={14} color="#818cf8" />
            {message}
          </p>
          {subMessage && (
            <p style={{
              fontSize: '12px',
              color: '#94a3b8',
              marginTop: '4px'
            }}>
              {subMessage}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '10px'
    }}>
      <Loader2
        size={px}
        className="animate-spin"
        style={{ color: '#6366f1' }}
      />
      {(message || subMessage) && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {message && (
            <span style={{ fontSize: size === 'sm' ? '12px' : '14px', color: '#cbd5e1', fontWeight: 500 }}>
              {message}
            </span>
          )}
          {subMessage && (
            <span style={{ fontSize: '11px', color: '#64748b' }}>
              {subMessage}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
