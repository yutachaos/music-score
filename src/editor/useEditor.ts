import { useRef, useState } from 'react'
import type { NoteEvent, Pitch, Score } from '../model/types'
import { diatonicToPitch, pitchToDiatonic } from '../model/pitch'

export function useEditor(initial: Score) {
  const [score, setScore] = useState(initial)
  const [selected, setSelected] = useState<number | null>(null)
  const past = useRef<NoteEvent[][]>([])
  const future = useRef<NoteEvent[][]>([])

  function commit(events: NoteEvent[]) {
    past.current.push(score.events)
    future.current = []
    setScore((s) => ({ ...s, events }))
  }

  function insertEvent(ev: NoteEvent) {
    // when no event is selected and the score begins with placeholder rests
    // (newScore guidance), replace the first one instead of appending after
    // the whole stack. Once the placeholder is consumed it's gone for good.
    if (selected === null) {
      const pi = score.events.findIndex((e) => e.placeholder)
      if (pi >= 0) {
        commit([...score.events.slice(0, pi), ev, ...score.events.slice(pi + 1)])
        setSelected(pi)
        return
      }
    }
    const at = selected === null ? score.events.length : selected + 1
    commit([...score.events.slice(0, at), ev, ...score.events.slice(at)])
    setSelected(at)
  }

  function deleteSelected() {
    if (selected === null) return
    commit(score.events.filter((_, i) => i !== selected))
    setSelected(null)
  }

  function movePitch(delta: number) {
    if (selected === null) return
    const ev = score.events[selected]
    if (ev.kind !== 'note') return
    const pitch: Pitch = {
      ...diatonicToPitch(pitchToDiatonic(ev.pitch!) + delta),
      ...(ev.pitch!.accidental && { accidental: ev.pitch!.accidental }),
    }
    commit(score.events.map((e, i) => (i === selected ? { ...e, pitch } : e)))
  }

  function toggleTie() {
    if (selected === null) return
    const ev = score.events[selected]
    if (ev.kind !== 'note') return
    commit(
      score.events.map((e, i) => {
        if (i !== selected) return e
        const next = { ...e }
        if (next.tie) delete next.tie
        else next.tie = true
        return next
      }),
    )
  }

  function moveSelection(delta: number) {
    if (score.events.length === 0) return
    setSelected((s) => {
      const next = (s === null ? score.events.length : s) + delta
      return Math.max(0, Math.min(score.events.length - 1, next))
    })
  }

  function undo() {
    const prev = past.current.pop()
    if (!prev) return
    future.current.push(score.events)
    setScore((s) => ({ ...s, events: prev }))
    setSelected(null)
  }

  function redo() {
    const next = future.current.pop()
    if (!next) return
    past.current.push(score.events)
    setScore((s) => ({ ...s, events: next }))
    setSelected(null)
  }

  function setMeta(meta: Partial<Pick<Score, 'title' | 'clef' | 'keySig' | 'timeSig' | 'tempo'>>) {
    setScore((s) => ({ ...s, ...meta }))
  }

  function replaceScore(next: Score) {
    setScore(next)
    setSelected(null)
    past.current = []
    future.current = []
  }

  return {
    score,
    selected,
    setSelected,
    insertEvent,
    deleteSelected,
    movePitch,
    toggleTie,
    moveSelection,
    undo,
    redo,
    setMeta,
    replaceScore,
  }
}

export type Editor = ReturnType<typeof useEditor>
