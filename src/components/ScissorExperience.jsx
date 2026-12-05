
import { useEffect, useRef, useState } from 'react'
import Spline from '@splinetool/react-spline'

const SCENE_URL =
  'https://prod.spline.design/YnoZTWTGpvLXY5SZ/scene.splinecode'

export function triggerScissor(action, value) {
  window.dispatchEvent(
    new CustomEvent('barbero-scissor', {
      detail: {
        type: 'BARBERO_SCISSOR',
        action,
        value,
      },
    })
  )
}

function ScissorExperience() {
  const splineRef = useRef(null)
  const [loaded, setLoaded] = useState(false)

  const handleLoad = (spline) => {
    splineRef.current = spline
    setLoaded(true)
    console.log('Barbero scissors loaded!')
  }

  useEffect(() => {
    const interactiveSelector =
      'a, button, [role="button"], .salon-card'

    const handlePointerOver = (event) => {
      if (event.target.closest(interactiveSelector)) {
        triggerScissor('hover')
      }
    }

    const handlePointerOut = (event) => {
      const leaving = event.target.closest(interactiveSelector)
      const entering = event.relatedTarget?.closest?.(
        interactiveSelector
      )

      if (leaving && !entering) {
        triggerScissor('leave')
      }
    }

    const handleClick = () => {
      triggerScissor('cut')
    }

    document.addEventListener('pointerover', handlePointerOver)
    document.addEventListener('pointerout', handlePointerOut)

    return () => {
      document.removeEventListener('pointerover', handlePointerOver)
      document.removeEventListener('pointerout', handlePointerOut)
    }
  }, [])

  return (
    <div
      className="fixed bottom-5 right-5 z-40
        w-44 h-36 sm:w-56 sm:h-44
        overflow-hidden rounded-2xl
        border border-orange-500/20
        bg-gray-950/90 shadow-2xl
        pointer-events-none"
      aria-hidden="true"
    >
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center
          text-xs text-orange-400 z-10">
          Loading Barbero scissors...
        </div>
      )}

      <Spline
        scene={SCENE_URL}
        onLoad={handleLoad}
        renderOnDemand={true}
        style={{
          width: '100%',
          height: '100%',
        }}
      />
    </div>
  )
}

export default ScissorExperience
