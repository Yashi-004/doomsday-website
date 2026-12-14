import { useEffect, useRef, useState } from 'react'

const cues = {
  select: [[520, 0.07]],
  submit: [[440, 0.08], [660, 0.12]],
  warning: [[360, 0.12]],
  complete: [[440, 0.1], [554, 0.1], [660, 0.18]],
}

export default function useQuizSound() {
  const [enabled, setEnabled] = useState(false)
  const context = useRef(null)

  const play = (cue, force = false) => {
    if (!enabled && !force) return
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (!AudioContext) return
      const audio = context.current || (context.current = new AudioContext())
      if (audio.state === 'suspended') audio.resume().catch(() => {})
      let start = audio.currentTime
      for (const [frequency, duration] of cues[cue] || []) {
        const oscillator = audio.createOscillator()
        const gain = audio.createGain()
        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(frequency, start)
        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.exponentialRampToValueAtTime(0.06, start + 0.01)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
        oscillator.connect(gain)
        gain.connect(audio.destination)
        oscillator.start(start)
        oscillator.stop(start + duration)
        start += duration + 0.035
      }
    } catch {
      // Sound is optional and must never interrupt the quiz.
    }
  }

  const toggle = () => {
    if (!enabled) play('select', true)
    setEnabled(value => !value)
  }

  useEffect(() => () => { context.current?.close().catch(() => {}) }, [])

  return { enabled, toggle, play }
}
