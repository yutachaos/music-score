import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PNG } from 'pngjs'
import { recognize } from './recognize'

describe('sample8.png (D major scale, 2 sharp key signature)', () => {
  it('recognizes key signature and scale', () => {
    const png = PNG.sync.read(readFileSync('sample8.png'))
    const result = recognize({
      data: new Uint8ClampedArray(png.data),
      width: png.width,
      height: png.height,
    })
    expect(result.clef).toBe('treble')
    expect(result.keySig).toBe('D')
    expect(result.events).toHaveLength(8)
    expect(result.events.map((e) => e.pitch)).toEqual([
      { step: 'D', octave: 5 },
      { step: 'E', octave: 5 },
      { step: 'F', octave: 5, accidental: 'sharp' },
      { step: 'G', octave: 5 },
      { step: 'A', octave: 4 },
      { step: 'B', octave: 4 },
      { step: 'C', octave: 5, accidental: 'sharp' },
      { step: 'D', octave: 5 },
    ])
  })
})
