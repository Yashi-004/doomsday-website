import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import './IntroSoundtrack.css'

export default function IntroSoundtrack() {
  const audioRef = useRef(null)
  const attemptedByUser = useRef(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    audio.volume = 0.18
    const startOnInteraction = (event) => {
      if (attemptedByUser.current || event.target.closest?.('[data-intro-audio-control]')) return
      attemptedByUser.current = true
      audio.play().catch(() => {})
    }
    audio.play().catch(() => {})
    document.addEventListener('pointerdown', startOnInteraction)
    document.addEventListener('keydown', startOnInteraction)
    return () => {
      document.removeEventListener('pointerdown', startOnInteraction)
      document.removeEventListener('keydown', startOnInteraction)
      audio.pause()
    }
  }, [])

  const toggle = () => {
    const audio = audioRef.current
    attemptedByUser.current = true
    if (audio.paused) audio.play().catch(() => {})
    else audio.pause()
  }

  return (
    <aside className="intro-audio" aria-label="Background soundtrack" data-intro-audio-control>
      <audio ref={audioRef} src="/intro-soundtrack.mp3" loop preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" className="intro-audio-button" onClick={toggle} aria-pressed={playing}>
        {playing ? <Volume2 size={16} /> : <VolumeX size={16} />}
        <span>BACKGROUND MUSIC <strong>{playing ? 'ON' : 'OFF'}</strong></span>
      </button>
      <span className="intro-audio-credit">“Darkest Child” by <a href="https://incompetech.com/" target="_blank" rel="noreferrer">Kevin MacLeod</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></span>
    </aside>
  )
}
