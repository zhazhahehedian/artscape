// Original miniature scores. Each row holds three sustained voices, then a
// four-note phrase in MIDI pitches. Zero leaves a space in the melody.
const scores = {
  starry: {
    period: 7.4, beats: [0, .23, .38, .71], attack: .018, sustain: 4.8,
    partials: [[1, 1, 1], [2.01, .22, .65], [3.95, .18, .39], [5.42, .065, .2]],
    wind: [[280, .066, .073], [1080, .015, .134]],
    bars: [
      [38, 53, 57, 69, 76, 77, 72], [34, 50, 57, 74, 72, 0, 69],
      [41, 52, 60, 67, 69, 72, 76], [36, 52, 55, 74, 0, 67, 0],
      [38, 53, 60, 69, 76, 77, 81], [31, 50, 58, 79, 74, 0, 72],
      [34, 53, 57, 74, 77, 72, 69], [33, 52, 55, 64, 67, 62, 0],
    ],
  },
  wheat: {
    period: 5.6, beats: [0, .17, .5, .67], attack: .028, sustain: 3.5,
    partials: [[1, 1, 1], [1.996, .41, .76], [3.008, .21, .47], [4.02, .07, .26]],
    wind: [[480, .09, .14], [1680, .029, .23]],
    bars: [
      [43, 50, 59, 62, 67, 71, 69], [38, 54, 57, 66, 69, 76, 0],
      [40, 55, 59, 74, 71, 67, 71], [36, 52, 59, 69, 0, 64, 0],
      [43, 50, 59, 62, 67, 71, 74], [38, 54, 57, 76, 78, 74, 69],
      [36, 52, 55, 71, 67, 64, 62], [38, 54, 57, 64, 0, 62, 0],
    ],
  },
  pond: {
    period: 6.8, beats: [0, .34, .54, .89], attack: .015, sustain: 3.9,
    partials: [[1, 1, 1], [2.002, .17, .5], [4.06, .26, .28], [6.1, .05, .18]],
    wind: [[680, .04, .087], [1920, .018, .29]],
    bars: [
      [41, 52, 57, 67, 72, 76, 79], [40, 55, 60, 74, 0, 67, 69],
      [38, 53, 60, 76, 72, 69, 0], [34, 50, 57, 65, 69, 72, 77],
      [43, 53, 58, 74, 77, 81, 0], [36, 52, 58, 79, 76, 74, 0],
    ],
  },
  jade: {
    period: 8.1, beats: [0, .19, .52, .63], attack: .012, sustain: 4.2,
    partials: [[1, 1, 1], [2.001, .53, .53], [3.005, .31, .33], [5.013, .13, .17]],
    wind: [[390, .058, .089], [1340, .016, .19]],
    bars: [
      [33, 52, 57, 57, 64, 69, 72], [36, 48, 55, 74, 0, 72, 69],
      [31, 50, 57, 67, 62, 57, 0], [33, 52, 60, 64, 0, 67, 69],
      [38, 50, 57, 74, 76, 79, 76], [36, 52, 55, 72, 0, 69, 67],
      [31, 50, 55, 62, 67, 69, 62], [33, 52, 57, 64, 0, 57, 0],
    ],
  },
  dawn: {
    period: 8.6, beats: [0, .34, .45, .76], attack: .22, sustain: 5.5,
    partials: [[1, 1, 1], [2, .27, .85], [2.99, .13, .6], [1.004, .26, 1]],
    wind: [[215, .099, .101], [920, .032, .17]],
    bars: [
      [39, 50, 55, 58, 65, 67, 0], [32, 48, 55, 63, 0, 58, 60],
      [41, 51, 56, 67, 65, 60, 63], [34, 50, 53, 60, 0, 58, 0],
      [36, 51, 58, 67, 70, 74, 0], [32, 51, 55, 72, 70, 67, 0],
      [39, 50, 55, 65, 67, 62, 58], [34, 53, 60, 65, 0, 60, 0],
    ],
  },
}

const hz = note => 440 * 2 ** ((note - 69) / 12)
const rand = (lo, hi) => lo + Math.random() * (hi - lo)

// A short stereo room response with progressively darker late reflections.
function noiseBuffer(ctx, room = false) {
  const length = Math.floor(ctx.sampleRate * (room ? 3.2 : 6))
  const buffer = ctx.createBuffer(room ? 2 : 1, length, ctx.sampleRate)
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel)
    let low = 0
    for (let i = 0; i < length; i++) {
      const white = rand(-1, 1)
      if (!room) { data[i] = white; continue }
      const t = i / length
      low += (white - low) * (.36 - .29 * t)
      data[i] = t < .008 ? 0 : low * (1 - t) ** 5
    }
  }
  return buffer
}

function tone(output, start, freq, peak, attack, decay, bend = 0, sustained = false) {
  const ctx = output.context
  const osc = ctx.createOscillator()
  const amp = ctx.createGain()
  osc.frequency.setValueAtTime(freq, start)
  if (bend) osc.frequency.exponentialRampToValueAtTime(freq * bend, start + attack)
  amp.gain.setValueAtTime(0, start)
  amp.gain.linearRampToValueAtTime(peak, start + attack)
  if (sustained) amp.gain.linearRampToValueAtTime(0, start + attack + decay)
  else amp.gain.exponentialRampToValueAtTime(.00001, start + attack + decay)
  osc.connect(amp).connect(output)
  osc.start(start)
  osc.stop(start + attack + decay + .01)
}

function pan(output, pos) {
  const node = output.context.createStereoPanner()
  node.pan.value = pos
  node.connect(output)
  return node
}

// Independent, gently shifting bands of wind, leaves or waves on each side.
function ambience(bus, buffer, bands) {
  const ctx = bus.context
  const sources = []
  for (const [center, gain, rate] of bands) {
    for (const side of [-1, 1]) {
      const noise = ctx.createBufferSource()
      noise.buffer = buffer
      noise.loop = true
      noise.playbackRate.value = rand(.91, 1.09)
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = center
      filter.Q.value = .86
      const volume = ctx.createGain()
      volume.gain.value = gain
      const lfo = ctx.createOscillator()
      lfo.frequency.value = rate * rand(.75, 1.25)
      for (const [target, amount] of [[filter.frequency, center * .28], [volume.gain, gain * .56]]) {
        const depth = ctx.createGain()
        depth.gain.value = amount
        lfo.connect(depth).connect(target)
      }
      noise.connect(filter).connect(volume).connect(pan(bus, side * .69))
      noise.start(0, rand(0, buffer.duration))
      lfo.start()
      sources.push(noise, lfo)
    }
  }
  return sources
}

function note(bus, score, start, pitch, gain) {
  const voice = pan(bus, rand(-.36, .36))
  const freq = hz(pitch) * rand(.999, 1.001)
  for (const [ratio, level, length] of score.partials) {
    tone(voice, start, freq * ratio, gain * level, score.attack, score.sustain * length)
  }
}

function phrase(bus, scene, start, count) {
  const score = scores[scene]
  const { bars, period, beats } = score
  const bar = bars[count % bars.length]
  for (let i = 0; i < 3; i++) {
    const voice = pan(bus, [0, -.34, .34][i])
    const f = hz(bar[i])
    const gain = i ? .029 : .049
    // The next chord blooms as the previous one fades.
    tone(voice, start, f, gain, period * .34, period * 1.06, 0, true)
    tone(voice, start, f * 1.004, gain * .48, period * .45, period * .98, 0, true)
    tone(voice, start, f * 2, gain * .21, period * .29, period, 0, true)
  }
  beats.forEach((beat, i) => {
    const pitch = bar[i + 3]
    if (!pitch) return
    const time = start + period * beat + rand(.03, .095)
    note(bus, score, time, pitch, (i === 0 ? .093 : .075) * rand(.84, 1.08))
    if (scene === 'jade' && i === 2 && count % 2) {
      tone(bus, time - .17, hz(pitch - 2), .024, .18, 1, 2 ** (2 / 12))
    }
  })
  if (['wheat', 'jade'].includes(scene) && count % 3 === 1) {
    const perch = pan(bus, rand(-.82, .82))
    const f = rand(1540, 1980)
    for (const [offset, ratio, slide] of [[0, 1, 1.33], [.17, 1.31, .84], [.43, .98, 1.24]]) {
      tone(perch, start + 1 + offset, f * ratio, .006, .085, .18, slide)
    }
  } else if (scene === 'pond') {
    for (let i = 0; i < 3; i++) {
      tone(pan(bus, rand(-.7, .7)), start + rand(1, 6), rand(380, 710), .011, .045, .32, 1.56)
    }
  }
}

export class Soundscape {
  constructor() {
    this.scene = 'starry'
    this.enabled = false
    this.revision = 0
  }

  setScene(id) {
    if (this.scene === id || !Object.hasOwn(scores, id)) return
    this.scene = id
    if (this.enabled) this.startScene()
  }

  async setEnabled(on) {
    const revision = ++this.revision
    clearTimeout(this.sleepTimer)
    if (!on) {
      this.enabled = false
      clearInterval(this.timer)
      if (this.ctx) {
        this.master.gain.setTargetAtTime(0, this.ctx.currentTime, .045)
        this.sleepTimer = setTimeout(() => this.ctx.suspend().catch(() => {}), 320)
      }
      return false
    }
    if (!this.ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) return false
      const ctx = this.ctx = new Audio()
      this.master = ctx.createGain()
      this.master.gain.value = 0
      this.master.connect(ctx.destination)
      this.room = ctx.createConvolver()
      this.room.buffer = noiseBuffer(ctx, true)
      const wet = ctx.createGain()
      wet.gain.value = .41
      this.room.connect(wet).connect(this.master)
      this.noise = noiseBuffer(ctx)
    }
    try {
      await this.ctx.resume()
    } catch {
      return false
    }
    if (revision !== this.revision || this.enabled) return this.enabled
    this.enabled = true
    this.master.gain.setTargetAtTime(.77, this.ctx.currentTime, .07)
    if (this.active !== this.scene) this.startScene()
    this.timer = setInterval(() => this.schedule(), 250)
    return true
  }

  startScene() {
    const ctx = this.ctx
    const now = ctx.currentTime
    if (this.bus) {
      const old = this.bus
      old.gain.setTargetAtTime(0, now, .38)
      this.sources[0].onended = () => old.disconnect()
      for (const source of this.sources) source.stop(now + 2.9)
    }
    this.bus = ctx.createGain()
    this.bus.gain.value = 0
    this.bus.gain.setTargetAtTime(1, now, this.active ? .34 : .062)
    this.bus.connect(this.master)
    this.bus.connect(this.room)
    this.active = this.scene
    this.sources = ambience(this.bus, this.noise, scores[this.scene].wind)
    this.next = now + .09
    this.count = 0
    this.schedule()
  }

  schedule() {
    const now = this.ctx.currentTime
    // Slow background timers must never cause queued bars to play in a burst.
    if (this.next > now + 1.2) return
    this.next = Math.max(this.next, now + .025)
    phrase(this.bus, this.active, this.next, this.count++)
    this.next += scores[this.active].period
  }

  chime() {
    if (!this.enabled) return
    const score = scores[this.active]
    const now = this.ctx.currentTime
    const chord = score.bars[(this.count - 1) % score.bars.length]
    const pitches = [chord[1] + 12, chord[2] + 12, chord[1] + 24]
    pitches.forEach((pitch, i) => note(this.bus, score, now + .03 + .23 * i, pitch, .049 - i * .009))
  }
}
