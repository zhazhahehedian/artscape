// Original miniature scores. Each row holds three sustained voices, then a
// four-note phrase in MIDI pitches. Zero leaves a space in the melody.
const scores = {
  starry: {
    level: 1.06, period: 7.4, beats: [0, .23, .38, .71], attack: .018, sustain: 5.6,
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
    level: .95, period: 5.6, beats: [0, .17, .5, .67], attack: .028, sustain: 3.5,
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
    level: 1.05, period: 6.8, beats: [0, .34, .54, .89], attack: .015, sustain: 4.7,
    partials: [[1, .92, 1], [1.997, .31, .61], [2.009, .18, .43], [4.06, .16, .28], [6.1, .05, .18]],
    wind: [[680, .04, .087], [1920, .018, .29]],
    bars: [
      [41, 52, 57, 67, 72, 76, 79], [40, 55, 60, 74, 0, 67, 69],
      [38, 53, 60, 76, 72, 69, 0], [34, 50, 57, 65, 69, 72, 77],
      [43, 53, 58, 74, 77, 81, 0], [36, 52, 58, 79, 76, 74, 0],
    ],
  },
  jade: {
    level: 1.03, period: 8.1, beats: [0, .19, .52, .63], attack: .012, sustain: 4.2,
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
    level: .94, period: 8.6, beats: [0, .34, .45, .76], attack: .22, sustain: 5.5,
    partials: [[1, 1, 1], [2, .27, .85], [2.99, .13, .6], [1.004, .26, 1]],
    wind: [[215, .099, .101], [920, .032, .17]],
    bars: [
      [39, 50, 55, 58, 65, 67, 0], [32, 48, 55, 63, 0, 58, 60],
      [41, 51, 56, 67, 65, 60, 63], [34, 50, 53, 60, 0, 58, 0],
      [36, 51, 58, 67, 70, 74, 0], [32, 51, 55, 72, 70, 67, 0],
      [39, 50, 55, 65, 67, 62, 58], [34, 53, 60, 65, 0, 60, 0],
    ],
  },
  qingming: {
    level: 1, period: 6.4, beats: [0, .24, .38, .68], attack: .009, sustain: 3.8,
    partials: [[1, 1, 1], [2.002, .48, .67], [3.009, .34, .31], [5.02, .2, .19], [7.04, .08, .11]],
    wind: [[370, .045, .09], [1190, .019, .21]],
    bars: [
      [38, 50, 57, 62, 66, 69, 71], [33, 52, 57, 69, 64, 62, 0],
      [35, 50, 54, 59, 62, 66, 69], [40, 52, 59, 64, 66, 0, 62],
      [38, 50, 57, 69, 71, 74, 76], [35, 54, 62, 78, 74, 71, 69],
      [33, 52, 57, 66, 64, 62, 59], [38, 50, 57, 57, 64, 62, 0],
    ],
  },
  galilee: {
    // The choir opens up in bars 5–6 as the percussion falls away.
    level: .89, period: 3.45, beats: [0, .25, .5, .75], attack: .12, sustain: 3.2,
    partials: [[1, 1, 1], [2.005, .32, .67], [3.01, .16, .41]],
    wind: [[184, .056, .12], [880, .016, .18]],
    bars: [
      [38, 53, 57, 62, 0, 57, 0], [34, 50, 53, 62, 0, 65, 0],
      [36, 52, 55, 64, 0, 67, 65], [33, 52, 57, 62, 61, 0, 0],
      [38, 54, 57, 62, 0, 69, 0], [31, 50, 59, 66, 0, 64, 0],
      [34, 50, 53, 65, 0, 62, 0], [33, 52, 55, 64, 0, 61, 0],
    ],
  },
  snow: {
    // A solitary D minor pentatonic line over low, open fifths.
    level: 1, period: 9.6, beats: [.08, .31, .49, .76], attack: .32, sustain: 8.4,
    partials: [[1, .52, 1], [2.001, .105, .81], [3.002, .042, .68]],
    wind: [[192, .092, .076], [760, .031, .129]],
    bars: [
      [38, 45, 50, 62, 65, 67, 0], [31, 43, 50, 69, 0, 67, 65],
      [36, 43, 48, 60, 0, 62, 0], [38, 45, 50, 0, 0, 0, 0],
      [29, 41, 48, 65, 67, 69, 72], [36, 43, 48, 67, 0, 60, 0],
      [31, 43, 50, 62, 60, 57, 0], [38, 45, 50, 62, 0, 0, 0],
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

// Filtered noise swells for waves, splashes and a flute's breath.
function wash(bus, noise, start, from, to, gain, attack, tail, resonance = .72) {
  const ctx = bus.context
  const source = ctx.createBufferSource()
  source.buffer = noise
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = resonance
  filter.frequency.setValueAtTime(from, start)
  filter.frequency.exponentialRampToValueAtTime(to, start + attack)
  filter.frequency.exponentialRampToValueAtTime(from, start + attack + tail)
  const amp = ctx.createGain()
  amp.gain.setValueAtTime(0, start)
  amp.gain.linearRampToValueAtTime(gain, start + attack)
  amp.gain.linearRampToValueAtTime(0, start + attack + tail)
  source.connect(filter).connect(amp).connect(bus)
  source.start(start, rand(0, noise.duration - attack - tail), attack + tail)
}

// Oscillators share a small set of spectra. Pitch envelopes are ratios relative
// to the fundamental, from the first breath to the tail of a call.
const spectra = {
  lark: [1, .14, .035],
  gull: [.8, 1, .62, .28, .1],
  horn: [.85, 1, .55, .22, .27, .13, .05],
  xiao: [1, .26, .23, .09, .055],
  flute: [1, .19, .09, .026],
  cello: [1, .68, .39, .31, .16, .13, .046, .052],
  murmur: [.43, .47, .89, .81, .34, .54, .16, .09],
}
const waveCache = new WeakMap()

function call(output, type, start, pitch, gain, duration, contour, attack = .2) {
  const ctx = output.context
  if (!waveCache.has(ctx)) waveCache.set(ctx, {})
  const cache = waveCache.get(ctx)
  if (!cache[type]) {
    const partials = new Float32Array([0, ...spectra[type]])
    cache[type] = ctx.createPeriodicWave(new Float32Array(partials.length), partials)
  }
  const osc = ctx.createOscillator()
  osc.setPeriodicWave(cache[type])
  osc.frequency.setValueAtTime(pitch * contour[0], start)
  for (let k = 1; k < contour.length; k++) {
    osc.frequency.exponentialRampToValueAtTime(pitch * contour[k], start + k * duration / (contour.length - 1))
  }
  if (type === 'xiao' || type === 'flute' || type === 'cello') {
    const vibrato = ctx.createOscillator()
    vibrato.frequency.value = rand(4.1, 5.2)
    const depth = ctx.createGain()
    depth.gain.setValueAtTime(0, start)
    depth.gain.linearRampToValueAtTime(type === 'cello' ? 4 : 11, start + duration * .55)
    vibrato.connect(depth).connect(osc.detune)
    vibrato.start(start)
    vibrato.stop(start + duration)
  }
  const amp = ctx.createGain()
  amp.gain.setValueAtTime(0, start)
  amp.gain.linearRampToValueAtTime(gain, start + attack * duration)
  amp.gain.linearRampToValueAtTime(gain * .81, start + duration * .61)
  amp.gain.linearRampToValueAtTime(0, start + duration)
  osc.connect(amp).connect(output)
  osc.start(start)
  osc.stop(start + duration + .01)
}

function night(bus, noise, start, count, bar) {
  if (count % 3 === 0) {
    // Inharmonic bronze partials outlive the bell's initial strike.
    const bell = pan(bus, -.4)
    const f = hz(bar[0] + 12)
    for (const [ratio, volume, tail] of [[.501,.027,15], [1,.049,19], [1.198,.014,10],
      [1.504,.017,13], [2.01,.021,8], [2.736,.013,5], [4.18,.006,3]]) {
      tone(bell, start + .48, f * ratio, volume, .029, tail)
    }
    wash(bell, noise, start + .47, 620, 1620, .024, .019, .13)
  }
  for (const offset of [.78, 2.1, 4.6, 5.9]) {
    const grass = pan(bus, rand(-.86, .86))
    const f = rand(2430, 3070)
    const t = start + offset + rand(-.18, .19)
    for (let j = 0; j < 4; j++) {
      tone(grass, t + j * .059, f * rand(.99, 1.01), .0041, .012, .038, 1.045, true)
    }
    wash(grass, noise, t, 2600, 3020, .029, .05, .24, 13)
  }
}

function meadow(bus, noise, start, count) {
  const side = count % 2 ? -1 : 1
  for (const direction of [-1, 1]) {
    const stems = pan(bus, direction * .74)
    const t = start + (side === direction ? .1 : .84)
    wash(stems, noise, t, 550, 1550, .061, 1.2, 2.26)
    wash(stems, noise, t + .45, 1320, 2580, .025, .74, 1.24)
  }
  if (count % 3 === 2) return
  const perch = pan(bus, side * rand(.33, .72))
  const f = rand(1290, 1560)
  const t = start + rand(.55, 1.04)
  call(perch, 'lark', t, f, .017, .19, [.83, .98, 1.34, 1.29])
  call(perch, 'lark', t + .22, f, .013, .22, [1.17, 1.41, 1.26, .98])
  for (const dt of [.64, .75, .87]) {
    call(perch, 'lark', t + dt, f, .012, .095, [1.2, 1.36, .96])
  }
}

function ripples(bus, noise, start, bar) {
  // A harp rolls up the chord behind the strikes on the surface.
  for (let i = 0; i < 3; i++) {
    note(bus, scores.pond, start + .35 + i * .16, bar[i] + 12, .042 - .007 * i)
  }
  for (const offset of [.93, 1.31, 3.77, 5.15]) {
    const water = pan(bus, rand(-.85, .85))
    const t = start + offset + rand(-.13, .13)
    const f = rand(335, 575)
    wash(water, noise, t, 540, 1380, .046, .022, .27)
    tone(water, t + .019, f, .033, .044, .58, 1.57)
    tone(water, t + .042, f * 1.64, .012, .039, .32, 1.58)
  }
}

function valley(bus, noise, start, count, bar) {
  const t = start + (count % 2 ? 3.53 : .65)
  const f = hz(bar[2] + 12)
  const near = pan(bus, -.38)
  wash(near, noise, t, 740, 1390, .027, .21, 1.56)
  call(near, 'xiao', t, f, .04, 1.98, [.926, 1, 1, 1.002, .982])
  call(pan(bus, .68), 'xiao', t + .51, f, .013, 2.16, [.93, 1, 1, .985])
  // A quiet harmonic answers across the valley.
  note(pan(bus, .7), scores.jade, t + 2.26, bar[1] + 24, .024)
}

function harbour(bus, noise, start, count, bar) {
  const port = pan(bus, -.46)
  wash(port, noise, start + .14, 150, 605, .068, 1.47, 3.17)
  if (count % 3 === 0) {
    const f = hz(bar[0])
    call(port, 'horn', start + .25, f, .058, 2.98, [.962, 1, 1, .999, .988], .13)
    call(pan(bus, .45), 'horn', start + .44, f * 1.007, .028, 3.09, [.97, 1, 1, .987])
  }
  if (count % 3 !== 1) {
    const gull = pan(bus, rand(.29, .75))
    const t = start + rand(.77, 1.17)
    const f = rand(640, 740)
    call(gull, 'gull', t, f, .019, .69, [.77, 1.18, 1.19, 1.07, .78, .67])
    call(gull, 'gull', t + .84, f, .013, .42, [.9, 1.15, .95, .68])
  }
}

function oars(bus, noise, start, period) {
  for (const side of [-1, 1]) {
    const water = pan(bus, side * .59)
    const t = start + (side < 0 ? .46 : .46 + period / 2) + rand(-.08, .08)
    // The oar creaks against its pin, digs into the river and drips on the lift.
    tone(water, t, 158, .024, .035, .5, .85)
    tone(water, t + .06, rand(335, 360), .009, .13, .46, .77)
    wash(water, noise, t + .11, 320, 1060, .089, .24, 1.09)
    wash(water, noise, t + .77, 960, 1960, .035, .11, .42)
    for (let j = 0; j < 3; j++) {
      tone(water, t + 1.12 + rand(0, .46), rand(360, 720), .01, .036, .23, 1.5)
    }
    const bank = pan(bus, -side * .73)
    wash(bank, noise, t, 345, 785, .042, .84, 1.89, 1.5)
    // Indistinct syllables drift between the stalls.
    for (let j = 0; j < 3; j++) {
      const f = rand(126, 206)
      const time = t + rand(.21, 1.96)
      call(bank, 'murmur', time, f, .008, .36, [1, 1.08, .92])
      call(bank, 'murmur', time + .29, f, .007, .29, [.94, 1.02, 1.17])
    }
  }
}

// Shape harmonics around two vowel resonances. Two singers per voice take
// slightly different breaths and approach the same pitch from opposite sides.
function choir(bus, start, pitch, level, light) {
  const ctx = bus.context
  const f = hz(pitch)
  const harmonics = new Float32Array(20)
  for (let i = 1; i < harmonics.length; i++) {
    const band = (center, width) => Math.exp(-(((i * f - center) / width) ** 2))
    harmonics[i] = (.27 + 1.25 * band(light ? 690 : 410, 180) + .83 * band(light ? 1160 : 830, 210)
      + .29 * band(2420, 360)) / i
  }
  const wave = ctx.createPeriodicWave(new Float32Array(harmonics.length), harmonics)
  for (const side of [-1, 1]) {
    const singer = ctx.createOscillator()
    singer.setPeriodicWave(wave)
    const t = start + rand(.01, .12)
    singer.frequency.value = f
    singer.detune.setValueAtTime(side * 16, t)
    singer.detune.linearRampToValueAtTime(side * 4, t + .21)
    const vibrato = ctx.createOscillator()
    vibrato.frequency.value = rand(4.5, 5.4)
    const depth = ctx.createGain()
    depth.gain.value = rand(5, 9)
    vibrato.connect(depth).connect(singer.detune)
    const amp = ctx.createGain()
    amp.gain.setValueAtTime(0, t)
    amp.gain.linearRampToValueAtTime(level, t + (light ? 1.4 : .67))
    amp.gain.linearRampToValueAtTime(level * .81, t + 2.49)
    amp.gain.linearRampToValueAtTime(0, t + 3.89)
    singer.connect(amp).connect(pan(bus, side * rand(.22, .76)))
    for (const source of [singer, vibrato]) {
      source.start(t)
      source.stop(t + 3.9)
    }
  }
}

function voyage(bus, noise, start, index, bar, score) {
  const light = index === 4 || index === 5
  const beat = score.period / 8
  const bass = hz(bar[0])
  tone(bus, start, bass, light ? .026 : .058, .42, 3.34, 0, true)
  for (let i = 1; i <= 3; i++) choir(bus, start, bar[i], light ? .02 : .026, light)
  if (light) {
    // A high answer hangs in the air after the last stroke of the drum.
    for (const [delay, pitch] of [[.15, bar[3]], [.94, bar[5]], [2, bar[2] + 24]]) {
      note(bus, score, start + delay, pitch, .034)
    }
    return
  }
  const ease = index === 3
  const side = index % 2 ? -1 : 1
  if (index === 0 || index === 6) {
    wash(pan(bus, -side * .53), noise, start + .29, 118, 74, .19, .33, 2.8)
    wash(pan(bus, side * .37), noise, start + .6, 290, 142, .096, .59, 2.34)
  }
  wash(pan(bus, side * .64), noise, start, 104, 390, .19, .83, ease ? 1.6 : 2.89)
  wash(pan(bus, -side * .49), noise, start + .39, 390, 1510, .076, .73, ease ? 1.1 : 2.33)
  for (const pulse of (ease ? [0, 2, 3] : [0, 2, 3, 5, 6, 7.5])) {
    const time = start + pulse * beat
    const accent = pulse === 0 || pulse === 3 || pulse === 6
    const drum = accent ? .127 : .062
    tone(bus, time, 117, drum, .047, 1.54, .48)
    tone(bus, time, 186, drum * .45, .019, .66, .67)
    wash(bus, noise, time, 330, 1460, drum * .48, .012, .105)
  }
  score.beats.forEach((offset, i) => {
    if (bar[i + 3]) note(bus, score, start + offset * score.period, bar[i + 3] - 12, .041)
  })
}

function phrase(bus, scene, start, count, noise) {
  const score = scores[scene]
  const { bars, period, beats } = score
  const bar = bars[count % bars.length]
  if (scene === 'galilee') return voyage(bus, noise, start, count % bars.length, bar, score)
  if (scene === 'starry') night(bus, noise, start, count, bar)
  if (scene === 'wheat') meadow(bus, noise, start, count)
  if (scene === 'pond') ripples(bus, noise, start, bar)
  if (scene === 'jade') valley(bus, noise, start, count, bar)
  if (scene === 'dawn') harbour(bus, noise, start, count, bar)
  if (scene === 'qingming') oars(bus, noise, start, period)
  if (scene === 'snow') {
    const wind = pan(bus, count % 2 ? .61 : -.61)
    wash(wind, noise, start, 184, 487, .166, 1.53, 3.97, 6.7)
    wash(wind, noise, start + .84, 410, 1640, .039, 1.57, 2.53)
    call(bus, 'cello', start, hz(bar[0]), .039, 7.8, [.988, 1, .997, 1, .993], .34)
  }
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
    if (scene === 'snow') {
      wash(bus, noise, time - .06, 720, 1740, .019, .31, 1.38)
      call(pan(bus, .19), 'flute', time, hz(pitch), .042, i === 1 ? 1.56 : 2.21,
        [.963, .999, 1.002, 1, .983])
    } else {
      note(bus, score, time, pitch, (i === 0 ? .093 : .075) * rand(.84, 1.08))
    }
    if (scene === 'jade' && i === 2 && count % 2) {
      tone(bus, time - .17, hz(pitch - 2), .024, .18, 1, 2 ** (2 / 12))
    }
    if (scene === 'qingming' && i === 2) {
      if (count % 2) tone(bus, time - .18, hz(pitch) * .9, .033, .19, 1.1, 1 / .9)
      else for (const offset of [.086, .17, .25]) note(bus, score, time + offset, pitch, .026)
    }
  })
}

const unit = value => Math.max(0, Math.min(1, value))

export class Soundscape {
  constructor() {
    this.scene = 'starry'
    this.song = null
    this.mediaSources = new WeakMap()
    this.enabled = false
    this.volume = .65
    this.revision = 0
  }

  setVolume(value) {
    if (!Number.isFinite(value)) return this.volume
    this.volume = unit(value)
    if (this.enabled) this.master.gain.setTargetAtTime(this.volume * 1.36, this.ctx.currentTime, .026)
    return this.volume
  }

  setScene(id, song = null) {
    if (!Object.hasOwn(scores, id) || (this.scene === id && this.song === song)) return
    this.scene = id
    this.song = song
    if (this.enabled) this.syncPlayback()
    else if (this.playing && this.playing.song !== song) this.stopSong(true)
  }

  async setEnabled(on) {
    const revision = ++this.revision
    clearTimeout(this.sleepTimer)
    if (!on) {
      this.enabled = false
      clearInterval(this.timer)
      this.stopSong(document.hidden)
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
      const ready = this.ctx.resume()
      // Keep play() within the enabling gesture, even on mobile browsers.
      if (this.song && !this.enabled) this.startSong()
      await ready
    } catch {
      if (revision === this.revision && !this.enabled) this.stopSong(true)
      return false
    }
    if (revision !== this.revision || this.enabled) return this.enabled
    this.enabled = true
    this.master.gain.setTargetAtTime(this.volume * 1.36, this.ctx.currentTime, .07)
    this.syncPlayback()
    return true
  }

  syncPlayback() {
    clearInterval(this.timer)
    if (this.song) {
      this.startSong()
      return
    }
    if (this.playing) this.stopSong()
    if (this.active !== this.scene) this.startScene()
    else this.schedule()
    this.timer = setInterval(() => this.schedule(), 250)
  }

  startSong() {
    const song = this.song
    if (this.playing?.song === song) return
    this.stopSong()
    this.stopScene(true)
    const track = { song, gate: this.ctx.createGain() }
    this.playing = track
    track.fail = () => {
      // A superseded play() can reject when its fade ends and pause() runs.
      if (this.playing !== track) return
      this.stopSong(true)
      this.song = null
      if (this.enabled) this.syncPlayback()
      this.onSongError?.(song)
    }
    try {
      // A media element can only be bound to one source node. Reuse that
      // binding while keeping the gain envelope local to this play request.
      if (!this.mediaSources.has(song)) {
        this.mediaSources.set(song, this.ctx.createMediaElementSource(song))
      }
      track.source = this.mediaSources.get(song)
      track.gate.gain.value = 0
      track.source.connect(track.gate).connect(this.master)
      // Leave mastered music dry and attenuate it to match the quiet scores.
      track.gate.gain.setTargetAtTime(.22, this.ctx.currentTime, .103)
      song.addEventListener('error', track.fail)
      song.play().catch(track.fail)
    } catch {
      track.fail()
    }
  }

  stopSong(immediate = false) {
    // At most one outgoing track. Finish it before reusing its source.
    this.finishFade?.()
    const track = this.playing
    if (!track) return
    this.playing = null
    track.song.removeEventListener('error', track.fail)
    const finish = () => {
      clearTimeout(track.timer)
      track.song.pause()
      track.source?.disconnect()
      track.gate.disconnect()
      this.finishFade = null
    }
    if (immediate || this.ctx.state !== 'running') return finish()
    track.gate.gain.setTargetAtTime(0, this.ctx.currentTime, .019)
    this.finishFade = finish
    track.timer = setTimeout(finish, 126)
  }

  stopScene(fast = false) {
    if (!this.bus) return
    const old = this.bus
    const now = this.ctx.currentTime
    old.gain.setTargetAtTime(0, now, fast ? .023 : .38)
    this.sources[0].onended = () => old.disconnect()
    for (const source of this.sources) source.stop(now + (fast ? .18 : 2.9))
    this.active = null
    this.bus = null
    this.sources = null
  }

  startScene() {
    const ctx = this.ctx
    const now = ctx.currentTime
    const transition = this.active ? .28 : .062
    this.stopScene()
    this.bus = ctx.createGain()
    this.bus.gain.value = 0
    this.bus.gain.setTargetAtTime(scores[this.scene].level, now, transition)
    this.bus.connect(this.master)
    this.bus.connect(this.room)
    this.active = this.scene
    this.lastStrike = -Infinity
    this.sources = ambience(this.bus, this.noise, scores[this.scene].wind)
    this.next = now + .09
    this.count = 0
    this.schedule()
  }

  schedule() {
    if (!this.enabled || this.song || !this.bus) return
    const now = this.ctx.currentTime
    // Slow background timers must never cause queued bars to play in a burst.
    if (this.next > now + 1.2) return
    this.next = Math.max(this.next, now + .025)
    phrase(this.bus, this.active, this.next, this.count++, this.noise)
    this.next += scores[this.active].period
  }

  currentChord() {
    const score = scores[this.active]
    // The scheduler queues the next phrase up to 1.2 s before we hear it.
    const pending = this.ctx.currentTime < this.next - score.period
    return score.bars[Math.max(0, this.count - 1 - Number(pending)) % score.bars.length]
  }

  strike(x, y, energy) {
    if (!this.enabled || this.song || !this.volume || ![x, y, energy].every(Number.isFinite) || energy <= 0) return
    const now = this.ctx.currentTime
    if (now - this.lastStrike < .115) return
    const chord = this.currentChord()
    // Keep the strings ascending from left to right across two octaves.
    const base = y < .3 ? 60 : y > .72 ? 43 : 50
    const intervals = chord.slice(0, 4).filter(Boolean).map(n => (n + 60 - base) % 12)
    const pitches = [...new Set(intervals)].sort((a, b) => a - b)
    const key = Math.floor(unit(x) * (2 * pitches.length - .001))
    const pitch = base + pitches[key % pitches.length] + (key >= pitches.length ? 12 : 0)
    if (pitch === this.lastPitch && now - this.lastStrike < .44) return
    this.lastPitch = pitch
    this.lastStrike = now
    const string = pan(this.bus, (unit(x) - .5) * 1.48)
    const f = hz(pitch)
    const gain = .018 + .041 * Math.sqrt(unit(energy))
    tone(string, now + .008, f, gain, .019, 2.33)
    tone(string, now + .009, f * 2.003, gain * .32, .011, 1.27)
    tone(string, now + .011, f * 3.018, gain * .15, .008, .81)
    tone(string, now + .013, f * .997, gain * .26, .046, 2.64)
  }

  chime() {
    if (!this.enabled || this.song || !this.volume) return
    const score = scores[this.active]
    const now = this.ctx.currentTime
    const chord = this.currentChord()
    const pitches = [chord[1] + 12, chord[2] + 12, chord[1] + 24]
    pitches.forEach((pitch, i) => note(this.bus, score, now + .03 + .23 * i, pitch, .049 - i * .009))
  }
}
