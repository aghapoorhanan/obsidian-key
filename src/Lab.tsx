import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { passages, insertedText, typingMetrics } from './typing.ts'
import { playSwitch, switches, type Switch } from './switches.ts'

const durations = [15, 30, 60]
const finishOptions = [
  { title: 'گرافیت', value: '#2b2c31' },
  { title: 'مس', value: '#744937' },
  { title: 'فولاد', value: '#555b64' },
]
const lightOptions = [
  { title: 'خاموش', value: 'transparent' },
  { title: 'طلایی', value: '#f0bb62' },
  { title: 'آبی یخی', value: '#86c6ff' },
  { title: 'مسی', value: '#fa8061' },
]

type Key = [code: string, label: string, width?: number]
const letters = (row: string): Key[] => Array.from(row, label => [`Key${label}`, label])
const boardRows: Key[][] = [
  [['Escape', 'Esc'], ...Array.from({ length: 12 }, (_, index): Key => [`F${index + 1}`, `F${index + 1}`]), ['Delete', 'Del'], ['AudioVolumeMute', '◉']],
  [['Backquote', '`'], ...Array.from('1234567890', (number): Key => [`Digit${number}`, number]), ['Minus', '−'], ['Equal', '='], ['Backspace', '⌫', 2], ['Home', 'Home']],
  [['Tab', 'Tab', 1.5], ...letters('QWERTYUIOP'), ['BracketLeft', '['], ['BracketRight', ']'], ['Backslash', '\\', 1.5], ['PageUp', 'PgUp']],
  [['CapsLock', 'Caps', 1.75], ...letters('ASDFGHJKL'), ['Semicolon', ';'], ['Quote', "'"], ['Enter', 'Enter', 2.25], ['PageDown', 'PgDn']],
  [['ShiftLeft', 'Shift', 2.25], ...letters('ZXCVBNM'), ['Comma', ','], ['Period', '.'], ['Slash', '/'], ['ShiftRight', 'Shift', 1.75], ['ArrowUp', '↑'], ['End', 'End']],
  [['ControlLeft', 'Ctrl', 1.25], ['MetaLeft', 'Win', 1.25], ['AltLeft', 'Alt', 1.25], ['Space', 'Space', 6.25], ['AltRight', 'Alt'], ['ContextMenu', 'Menu'], ['ControlRight', 'Ctrl'], ['ArrowLeft', '←'], ['ArrowDown', '↓'], ['ArrowRight', '→']],
]
const keyNames = new Map(boardRows.flat().map(([code, label]) => [code, label]))
const goldKeys = new Set(['Escape', 'Enter', 'AudioVolumeMute'])
const physicalCode = (code: string) => code === 'NumpadEnter' ? 'Enter' : code

function Keyboard({ active, finish, light }: { active: boolean; finish: string; light: string }) {
  const [pressed, setPressed] = useState<Set<string>>(new Set())
  const [last, setLast] = useState('')
  const [listening, setListening] = useState(true)
  const [clicked, setClicked] = useState('')
  const clickTimeout = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (!active || !listening) return
    const down = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement &&
        (event.target.isContentEditable || event.target.closest('input, textarea, select'))) return
      const code = physicalCode(event.code)
      const label = keyNames.get(code)
      if (!label || event.repeat) return
      setLast(label)
      setPressed(current => new Set(current).add(code))
    }
    const up = (event: KeyboardEvent) => {
      const code = physicalCode(event.code)
      setPressed(current => {
        if (!current.has(code)) return current
        const next = new Set(current)
        next.delete(code)
        return next
      })
    }
    const clear = () => setPressed(new Set())
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
    }
  }, [active, listening])

  useEffect(() => () => window.clearTimeout(clickTimeout.current), [])

  function tap(code: string, label: string) {
    setLast(label)
    setClicked(code)
    window.clearTimeout(clickTimeout.current)
    clickTimeout.current = window.setTimeout(() => setClicked(''), 180)
  }

  return <>
    <div className="keyboard-scroll" dir="ltr"><div className="keyboard" style={{ '--finish': finish, '--key-light': light } as CSSProperties}>
      {boardRows.map((row, rowIndex) => <div className="key-row" key={rowIndex}>
        {row.map(([code, label, width = 1]) => {
          const className = `key ${goldKeys.has(code) ? 'key-accent' : ''} ${code === 'AudioVolumeMute' ? 'key-dial' : ''} ${(active && listening && pressed.has(code)) || clicked === code ? 'is-pressed' : ''}`
          const style = { flexGrow: width }
          return <button className={className} style={style} key={code} type="button" aria-label={code === 'AudioVolumeMute' ? 'پیچ صدا' : code === 'Backspace' ? 'Backspace' : label} onClick={() => tap(code, label)}>{label}</button>
        })}
      </div>)}
      <div className="keyboard-edge"><i /><i /><i /></div>
    </div></div>
    <div className="keyboard-status">
      <label className="check"><input type="checkbox" checked={listening} onChange={event => {
        setListening(event.target.checked)
        setPressed(new Set())
      }} />نمایش فشار کلیدهای فیزیکی</label>
      <span className="last-key">آخرین کلید <output aria-live="polite" dir="ltr">{last || '—'}</output></span>
    </div>
  </>
}

export function SwitchLab() {
  const [selected, setSelected] = useState<Switch>(switches[0])
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')

  async function listen(pattern: boolean) {
    setPlaying(true)
    setError('')
    try {
      await playSwitch(selected, pattern)
    } catch {
      setError('پخش صدا در این مرورگر در دسترس نیست.')
    } finally {
      setPlaying(false)
    }
  }

  return <section className="lab-panel switch-panel" aria-label="صدای سوئیچ‌ها">
    <div className="switch-visual" style={{ '--switch': selected.color } as CSSProperties} aria-hidden="true">
      <div className="switch-circles" />
      <div className={`switch-part ${playing ? 'switch-playing' : ''}`}>
        <span className="switch-bottom" /><span className="switch-top" /><span className="switch-stem" />
      </div>
      <span className="visual-caption" lang="en" dir="ltr">{selected.english} SWITCH</span>
      <div className={`wave ${playing ? 'wave-playing' : ''}`}>{[4, 8, 15, 9, 22, 34, 20, 42, 26, 13, 30, 18, 11, 6, 12, 4].map((height, index) => <i key={index} style={{ '--height': `${height}px`, '--delay': `${index * 27}ms` } as CSSProperties} />)}</div>
    </div>
    <div className="panel-content">
      <span className="eyebrow" lang="en">ACOUSTICS</span>
      <h3>صدای هر فشار</h3>
      <fieldset className="segmented">
        <legend className="sr-only">نوع سوئیچ</legend>
        {switches.map(item => <label key={item.id}>
          <input type="radio" name="switch" checked={item.id === selected.id} disabled={playing} onChange={() => { setSelected(item); setError('') }} />
          <span>{item.name}</span>
        </label>)}
      </fieldset>
      <p className="switch-description"><strong>{selected.title}</strong><br />{selected.description}</p>
      <div className="actions">
        <button className="button primary" disabled={playing} onClick={() => void listen(false)}><span aria-hidden="true">▶</span> پخش یک فشار</button>
        <button className="button outline" disabled={playing} onClick={() => void listen(true)}>نمونهٔ چند کلید</button>
      </div>
      <p className="panel-note">صدای شبیه‌سازی‌شده در مرورگر</p>
      <p className="error" role="status">{error}</p>
    </div>
  </section>
}

export function TypingTest() {
  const [duration, setDuration] = useState(30)
  const [passageIndex, setPassageIndex] = useState(0)
  const [value, setValue] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const [finished, setFinished] = useState(false)
  const [attempted, setAttempted] = useState(0)
  const [correctAttempts, setCorrectAttempts] = useState(0)
  const start = useRef<number | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const target = passages[passageIndex]
  const started = attempted > 0
  const { wpm, accuracy } = typingMetrics(value, target, elapsed, attempted, correctAttempts)

  useEffect(() => {
    if (!started || finished || start.current === null) return
    const timer = window.setInterval(() => {
      const time = performance.now() - (start.current ?? performance.now())
      setElapsed(Math.min(time, duration * 1000))
      if (time >= duration * 1000) setFinished(true)
    }, 100)
    return () => window.clearInterval(timer)
  }, [finished, duration, started])

  function reset(nextDuration = duration, nextPassage = passageIndex) {
    start.current = null
    setDuration(nextDuration)
    setPassageIndex(nextPassage)
    setValue('')
    setElapsed(0)
    setFinished(false)
    setAttempted(0)
    setCorrectAttempts(0)
  }

  function record(nextValue: string) {
    const time = performance.now()
    const priorElapsed = start.current === null ? 0 : time - start.current
    if (finished || priorElapsed >= duration * 1000) {
      setElapsed(duration * 1000)
      setFinished(true)
      return
    }
    const { start: position, added } = insertedText(value, nextValue)
    if (added.length && start.current === null) start.current = time
    setAttempted(count => count + added.length)
    setCorrectAttempts(count => count + Array.from(added).filter((character, index) => character === target[position + index]).length)
    setValue(nextValue)
    setElapsed(priorElapsed)
    if (nextValue === target) setFinished(true)
  }

  return <section className="lab-panel typing-panel" aria-label="تست سرعت تایپ">
    <div className="typing-top">
      <div><span className="eyebrow" lang="en">TYPING TEST</span><h3>ریتم تایپ شما</h3></div>
      <fieldset className="segmented" dir="ltr">
        <legend className="sr-only">مدت آزمون به ثانیه</legend>
        {durations.map(seconds => <label key={seconds}><input type="radio" name="duration" checked={duration === seconds} onChange={() => reset(seconds)} /><span>{seconds}s</span></label>)}
      </fieldset>
    </div>
    <dl className="metrics">
      <div><dt>زمان باقی‌مانده</dt><dd dir="ltr">{Math.max(0, Math.ceil(duration - elapsed / 1000))}<small>s</small></dd></div>
      <div><dt>سرعت تایپ</dt><dd dir="ltr">{wpm}<small>WPM</small></dd></div>
      <div><dt>دقت</dt><dd dir="ltr">{attempted ? `${accuracy}%` : '—'}</dd></div>
    </dl>
    <p className="typing-prompt" lang="en" dir="ltr" aria-label={target}>
      {Array.from(target, (character, index) => <span aria-hidden="true" key={index} className={index === value.length && !finished ? 'cursor' : index < value.length ? value[index] === character ? 'correct' : 'incorrect' : ''}>{character}</span>)}
    </p>
    <label className="sr-only" htmlFor="typing-input">متن انگلیسی را اینجا تایپ کنید</label>
    <textarea id="typing-input" ref={inputRef} lang="en" dir="ltr" rows={2} maxLength={target.length}
      spellCheck={false} autoCorrect="off" autoCapitalize="off" autoComplete="off" readOnly={finished} value={value}
      placeholder="Type the passage here…" aria-describedby="typing-help"
      onPaste={event => event.preventDefault()} onDrop={event => event.preventDefault()}
      onChange={event => record(event.target.value)} />
    <div className="typing-bottom">
      <p id="typing-help" className="panel-note">با اولین حرف، زمان‌سنج شروع می‌شود. متن آزمون انگلیسی است.</p>
      <button className="button outline" onClick={() => { reset(duration, (passageIndex + 1) % passages.length); inputRef.current?.focus() }}>آزمون تازه</button>
    </div>
    <p className="sr-only" role="status">{finished ? `آزمون تمام شد. سرعت ${wpm} کلمه در دقیقه و دقت ${accuracy} درصد.` : ''}</p>
  </section>
}

export function Customizer({ active }: { active: boolean }) {
  const [finish, setFinish] = useState(finishOptions[0].value as string)
  const [light, setLight] = useState(lightOptions[1].value as string)
  return <section className="lab-panel custom-panel" aria-label="شخصی‌سازی و نمایش کلیدها">
    <div className="panel-content">
      <span className="eyebrow" lang="en">KEYBOARD VIEW</span>
      <h3>چیدمان زیر انگشتان شما</h3>
      <p>رنگ بدنه و نور را عوض کنید. روی هر کلید بزنید یا آن را روی کیبورد خود فشار دهید.</p>
      <div className="swatch-groups">
        <fieldset><legend>پرداخت بدنه</legend><div className="swatches">
          {finishOptions.map(item => <label key={item.value}><input type="radio" checked={finish === item.value} onChange={() => setFinish(item.value)} name="finish" /><span><i style={{ background: item.value }} />{item.title}</span></label>)}
        </div></fieldset>
        <fieldset><legend>نور پس‌زمینه</legend><div className="swatches">
          {lightOptions.map(item => <label key={item.value}><input type="radio" checked={light === item.value} onChange={() => setLight(item.value)} name="light" /><span><i style={{ background: item.value }} />{item.title}</span></label>)}
        </div></fieldset>
      </div>
    </div>
    <div className="custom-board"><Keyboard active={active} finish={finish} light={light} /></div>
  </section>
}






