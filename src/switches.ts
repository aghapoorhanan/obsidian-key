export const switches = [
  { id: 'linear', name: 'خطی', english: 'LINEAR', title: 'حرکت نرم و یکنواخت', description: 'مسیر حرکت کلید صاف است. صدای فرود، بم و کوتاه شبیه‌سازی شده است.', color: '#b66b57', frequency: 158, brightness: 680, decay: .09 },
  { id: 'tactile', name: 'لمسی', english: 'TACTILE', title: 'بازخورد در میانهٔ فشار', description: 'در مسیر حرکت یک برآمدگی حس می‌شود. در نمونهٔ صوتی می‌توان ضربهٔ دوم را شنید.', color: '#c6a86b', frequency: 235, brightness: 1300, decay: .075 },
  { id: 'clicky', name: 'کلیکی', english: 'CLICKY', title: 'کلیک واضح با هر فشار', description: 'در نقطهٔ فعال شدن کلید، صدای کلیک روشن و مشخصی شنیده می‌شود.', color: '#91a5b7', frequency: 350, brightness: 3300, decay: .053 },
] as const

export type Switch = typeof switches[number]
let context: AudioContext | undefined

export async function playSwitch(switchType: Switch, pattern: boolean) {
  context ??= new AudioContext()
  const audio = context
  if (audio.state !== 'running') await audio.resume()
  const noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * .12), audio.sampleRate)
  const data = noise.getChannelData(0)
  for (let index = 0; index < data.length; index++) data[index] = Math.random() * 2 - 1

  const start = audio.currentTime + .025
  const offsets = pattern ? [0, .15, .29, .51, .65] : [0]

  function hit(time: number, multiplier: number) {
    const source = audio.createBufferSource()
    const filter = audio.createBiquadFilter()
    const envelope = audio.createGain()
    const tone = audio.createOscillator()
    const toneLevel = audio.createGain()
    source.buffer = noise
    filter.type = 'lowpass'
    filter.frequency.value = switchType.brightness * multiplier
    tone.type = 'triangle'
    tone.frequency.setValueAtTime(switchType.frequency * multiplier, time)
    tone.frequency.exponentialRampToValueAtTime(switchType.frequency * .62 * multiplier, time + .035)
    envelope.gain.setValueAtTime(.0001, time)
    envelope.gain.exponentialRampToValueAtTime(.27, time + .004)
    envelope.gain.exponentialRampToValueAtTime(.0001, time + switchType.decay)
    toneLevel.gain.value = .36
    source.connect(filter).connect(envelope)
    tone.connect(toneLevel).connect(envelope)
    envelope.connect(audio.destination)
    source.start(time)
    source.stop(time + switchType.decay)
    tone.start(time)
    tone.stop(time + switchType.decay)
    source.onended = () => { source.disconnect(); filter.disconnect(); envelope.disconnect(); tone.disconnect(); toneLevel.disconnect() }
  }

  for (const offset of offsets) {
    hit(start + offset, 1)
    if (switchType.id !== 'linear') hit(start + offset + .023, 1.65)
  }
  return new Promise<void>(resolve => setTimeout(resolve, pattern ? 810 : 150))
}


