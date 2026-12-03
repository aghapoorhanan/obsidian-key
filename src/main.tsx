import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { Customizer, SwitchLab, TypingTest } from './Lab.tsx'
import './styles.css'

const heroImage = `${import.meta.env.BASE_URL}obsidian-75.webp`

const details = [
  { title: 'تراش‌خورده از آلومینیوم', text: 'بدنهٔ گرافیتی با لبهٔ باریک فلزی طراحی شده تا نور روی خط برش حرکت کند.', label: 'MACHINED CASE', imageClass: 'detail-case' },
  { title: 'فضا برای حرکت ماوس', text: 'در چیدمان ۷۵٪، ردیف عملکرد و کلیدهای جهت حفظ می‌شوند و عرض کیبورد کمتر می‌شود.', label: '75% LAYOUT', imageClass: 'detail-layout' },
  { title: 'پیچ صدا در دسترس', text: 'پیچ شامپاینی در گوشهٔ بالایی جانمایی شده تا صدا با یک حرکت تنظیم شود.', label: 'ROTARY DIAL', imageClass: 'detail-dial' },
]

const tabs = [
  { id: 'switch', label: 'صدای سوئیچ' },
  { id: 'typing', label: 'تست تایپ' },
  { id: 'keyboard', label: 'کلیدها و نور' },
]

const models = [
  { name: 'OBSIDIAN 60', layout: '۶۰٪', arrows: 'روی لایهٔ دوم', row: 'روی لایهٔ دوم', dial: '—', use: 'میزهای کوچک' },
  { name: 'OBSIDIAN 75', layout: '۷۵٪', arrows: 'مستقل', row: 'مستقل', dial: 'شامپاینی', use: 'کار روزمره و تایپ' },
  { name: 'OBSIDIAN TKL', layout: '۸۰٪', arrows: 'خوشهٔ جداگانه', row: 'مستقل', dial: 'گرافیتی', use: 'میان‌برها و ناوبری' },
]

function Brand() {
  return <a className="brand" href="#top" lang="en" dir="ltr"><img src={`${import.meta.env.BASE_URL}mark.svg`} alt="" width="31" height="31" /> OBSIDIAN<span>KEY</span></a>
}

function Details() {
  const section = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const element = section.current
    if (!element) return
    const steps = Array.from(element.querySelectorAll<HTMLElement>('.detail-step'))
    let scheduled = 0

    function update() {
      const readingLine = window.innerHeight * .56
      const closest = steps.reduce((nearest, step, index) => {
        const bounds = step.getBoundingClientRect()
        const previous = steps[nearest].getBoundingClientRect()
        return Math.abs(bounds.top + bounds.height / 2 - readingLine) <
          Math.abs(previous.top + previous.height / 2 - readingLine) ? index : nearest
      }, 0)
      setActive(closest)
      scheduled = 0
    }

    function onScroll() {
      if (!scheduled) scheduled = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.cancelAnimationFrame(scheduled)
    }
  }, [])

  return <section className="details section-shell" id="design" ref={section}>
    <header className="section-title">
      <span className="eyebrow" lang="en">THE DESIGN</span>
      <h2>از نزدیک ببینید</h2>
      <p>سه جزئیات از طراحی مفهومی <bdi lang="en">OBSIDIAN 75</bdi></p>
    </header>
    <div className="detail-grid">
      <figure className={`detail-stage ${details[active].imageClass}`}>
        <div className="detail-image"><img src={heroImage} alt="نمای نزدیک طرح کیبورد با بدنهٔ گرافیتی و لبهٔ شامپاینی" width="1400" height="933" loading="lazy" /></div>
        <figcaption className="eyebrow" lang="en" dir="ltr">{details[active].label}</figcaption>
      </figure>
      <div className="detail-steps">
        {details.map((item, index) => <article className={`detail-step ${index === active ? 'current' : ''}`} key={item.label}>
          <div><h3>{item.title}</h3><p>{item.text}</p></div>
        </article>)}
      </div>
    </div>
  </section>
}

function Lab() {
  const [active, setActive] = useState(0)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])

  function handleKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const destination = { ArrowLeft: (index + 1) % tabs.length, ArrowRight: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key]
    if (destination === undefined) return
    event.preventDefault()
    setActive(destination)
    buttons.current[destination]?.focus()
  }

  return <section className="lab" id="lab">
    <div className="section-shell">
      <header className="section-title">
        <span className="eyebrow" lang="en">KEYBOARD LAB</span>
        <h2>آزمایشگاه کیبورد</h2>
        <p>صدای سوئیچ‌ها را مقایسه کنید، سرعت تایپ خود را بسنجید و نور کلیدها را تغییر دهید.</p>
      </header>
      <div className="lab-tabs" role="tablist" aria-label="ابزارهای آزمایشگاه">
        {tabs.map((tab, index) => <button key={tab.id} id={`tab-${tab.id}`} type="button" ref={node => { buttons.current[index] = node }}
          role="tab" aria-selected={active === index} aria-controls={`panel-${tab.id}`} tabIndex={active === index ? 0 : -1}
          onClick={() => setActive(index)} onKeyDown={event => handleKeys(event, index)}>{tab.label}</button>)}
      </div>
      {tabs.map((tab, index) => <div key={tab.id} id={`panel-${tab.id}`} role="tabpanel" aria-labelledby={`tab-${tab.id}`} hidden={active !== index} tabIndex={0}>
        {index === 0 && <SwitchLab />}{index === 1 && <TypingTest />}{index === 2 && <Customizer active={active === index} />}
      </div>)}
    </div>
  </section>
}

function Comparison() {
  const rows = [
    { label: 'چیدمان', field: 'layout' },
    { label: 'کلیدهای جهت', field: 'arrows' },
    { label: 'ردیف عملکرد', field: 'row' },
    { label: 'پیچ صدا', field: 'dial' },
    { label: 'کاربرد پیشنهادی', field: 'use' },
  ] as const
  return <section id="compare" className="comparison section-shell">
    <header className="section-title">
      <span className="eyebrow" lang="en">THE COLLECTION</span>
      <h2>سه چیدمان، کنار هم</h2>
      <p id="comparison-note">مدل‌ها و مشخصات این جدول بخشی از یک طرح مفهومی و خیالی‌اند.</p>
    </header>
    <div className="table-wrapper">
      <table aria-describedby="comparison-note">
        <caption className="sr-only">مقایسهٔ مدل‌های مفهومی OBSIDIAN KEY</caption>
        <thead><tr><th scope="col">ویژگی</th>{models.map(model => <th key={model.name} scope="col"><bdi lang="en">{model.name}</bdi></th>)}</tr></thead>
        <tbody>{rows.map(row => <tr key={row.field}><th scope="row">{row.label}</th>{models.map(model => <td key={model.name}>{model[row.field]}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </section>
}

function App() {
  return <>
    <a className="skip" href="#main">رفتن به محتوای اصلی</a>
    <header className="site-header" id="top">
      <div className="header-inner">
        <Brand />
        <nav aria-label="ناوبری اصلی">
          <a href="#design">طراحی</a><a href="#lab">آزمایشگاه</a><a href="#compare">مقایسه</a>
        </nav>
        <span className="header-edition" lang="en" dir="ltr">THE CONCEPT SERIES</span>
      </div>
    </header>
    <main id="main">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner">
          <figure className="hero-figure">
            <img src={heroImage} alt="رندر مفهومی کیبورد مکانیکی مشکی با لبهٔ فلزی و پیچ صدای طلایی" width="1400" height="933" fetchPriority="high" />
            <figcaption lang="en" dir="ltr"><span>OBSIDIAN 75</span><span>GRAPHITE / CHAMPAGNE</span></figcaption>
          </figure>
          <div className="hero-copy">
            <p className="eyebrow hero-label">کیبورد مکانیکی مفهومی</p>
            <h1 id="hero-title" lang="en" dir="ltr">OBSIDIAN <em>75</em></h1>
            <p>بدنهٔ گرافیتی، لبهٔ شامپاینی و چیدمان فشردهٔ ۷۵٪. طرح را از نزدیک ببینید و حس هر سوئیچ را در آزمایشگاه کشف کنید.</p>
            <div className="actions"><a className="button primary" href="#lab">ورود به آزمایشگاه</a><a className="button outline" href="#design">دیدن طراحی</a></div>
          </div>
        </div>
      </section>
      <Details />
      <Lab />
      <Comparison />
    </main>
    <footer className="site-footer"><div className="section-shell"><Brand /><p>یک پروژهٔ مفهومی برای علاقه‌مندان به کیبورد مکانیکی</p><a href="#top">بازگشت به بالا</a></div></footer>
  </>
}

createRoot(document.getElementById('root')!).render(<App />)


