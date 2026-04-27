'use client'

import { useEffect, useState, useCallback } from 'react'

interface Heart {
  id: number
  x: number
  size: number
  duration: number
  delay: number
  rotation: number
  emoji: string
}

const heartEmojis = ['❤️', '💖', '💕', '💗', '💘', '💝', '🩷', '💓', '💞', '🥰', '😍', '✨']

export default function EasterEgg({ active, onClose }: { active: boolean; onClose: () => void }) {
  const [hearts, setHearts] = useState<Heart[]>([])
  const [show, setShow] = useState(false)
  const [fadeOut, setFadeOut] = useState(false)

  const generateHearts = useCallback(() => {
    const newHearts: Heart[] = []
    for (let i = 0; i < 60; i++) {
      newHearts.push({
        id: i,
        x: Math.random() * 100,
        size: 16 + Math.random() * 32,
        duration: 2 + Math.random() * 4,
        delay: Math.random() * 3,
        rotation: -30 + Math.random() * 60,
        emoji: heartEmojis[Math.floor(Math.random() * heartEmojis.length)],
      })
    }
    return newHearts
  }, [])

  useEffect(() => {
    if (active) {
      setHearts(generateHearts())
      setShow(true)
      setFadeOut(false)

      const timer = setTimeout(() => {
        setFadeOut(true)
        setTimeout(() => {
          setShow(false)
          onClose()
        }, 600)
      }, 6000)

      return () => clearTimeout(timer)
    }
  }, [active, generateHearts, onClose])

  if (!show) return null

  return (
    <div
      onClick={() => {
        setFadeOut(true)
        setTimeout(() => {
          setShow(false)
          onClose()
        }, 600)
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: 'radial-gradient(circle at 50% 50%, rgba(255,100,150,0.95), rgba(200,50,100,0.97))',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        overflow: 'hidden',
        opacity: fadeOut ? 0 : 1,
        transition: 'opacity 0.6s ease',
      }}
    >
      {/* CSS animations */}
      <style>{`
        @keyframes heart-fall {
          0% {
            transform: translateY(-10vh) rotate(0deg) scale(0);
            opacity: 0;
          }
          10% {
            opacity: 1;
            transform: translateY(0vh) rotate(var(--rot)) scale(1);
          }
          90% {
            opacity: 0.8;
          }
          100% {
            transform: translateY(110vh) rotate(calc(var(--rot) + 360deg)) scale(0.5);
            opacity: 0;
          }
        }
        @keyframes center-heart-pulse {
          0%, 100% { transform: scale(1); }
          15% { transform: scale(1.3); }
          30% { transform: scale(1); }
          45% { transform: scale(1.2); }
          60% { transform: scale(1); }
        }
        @keyframes float-text {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes sparkle {
          0%, 100% { opacity: 0; transform: scale(0) rotate(0deg); }
          50% { opacity: 1; transform: scale(1) rotate(180deg); }
        }
      `}</style>

      {/* Falling hearts */}
      {hearts.map(heart => (
        <span
          key={heart.id}
          style={{
            position: 'absolute',
            left: `${heart.x}%`,
            top: 0,
            fontSize: heart.size,
            ['--rot' as string]: `${heart.rotation}deg`,
            animation: `heart-fall ${heart.duration}s ease-in ${heart.delay}s infinite`,
            pointerEvents: 'none',
            filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.4))',
          }}
        >
          {heart.emoji}
        </span>
      ))}


    </div>
  )
}
