import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDown,
  ArrowUp,
  BusFront,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  Gift,
  Heart,
  MapPin,
  Music2,
  Pause,
  Play,
  X,
} from 'lucide-react'

const asset = (name) => `/wedding/${encodeURIComponent(name)}`
const musicFile = 'taylor-swift-lover_QmKQbe7o.mp3'
const phoneNumber = '09963206538'
const photoIds = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const petalSeeds = Array.from({ length: 18 }, (_, index) => ({
  left: `${(index * 37 + 8) % 100}%`,
  delay: `${(index * -1.7) % 19}s`,
  duration: `${15 + ((index * 7) % 13)}s`,
  size: `${7 + ((index * 3) % 7)}px`,
  drift: `${((index * 31) % 80) - 40}px`,
}))

const toMyanmarDigits = (value) => String(value).replace(/[0-9]/g, (digit) => '၀၁၂၃၄၅၆၇၈၉'[digit])

function PetalFall() {
  return (
    <div className="petal-layer" aria-hidden="true">
      {petalSeeds.map((petal, index) => (
        <span
          className="falling-petal"
          key={index}
          style={{
            '--petal-left': petal.left,
            '--petal-delay': petal.delay,
            '--petal-duration': petal.duration,
            '--petal-size': petal.size,
            '--petal-drift': petal.drift,
          }}
        />
      ))}
    </div>
  )
}

function Floral({ name = 's1.svg', className = '' }) {
  const [visible, setVisible] = useState(true)
  if (!visible) return null
  return <img className={`floral ${className}`} src={asset(name)} alt="" aria-hidden="true" onError={() => setVisible(false)} />
}

function IntroArtwork({ markup, opening }) {
  if (!markup) return <img className="intro-fallback" src={asset('intro2.svg')} alt="" />
  return (
    <div
      className={`intro-artwork ${opening ? 'is-opening' : ''}`}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  )
}

function Countdown() {
  const target = Date.UTC(2026, 11, 4, 2, 30, 0)
  const [remaining, setRemaining] = useState(Math.max(0, target - Date.now()))

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining(Math.max(0, target - Date.now())), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const secondsTotal = Math.floor(remaining / 1000)
  const values = [
    Math.floor(secondsTotal / 86400),
    Math.floor((secondsTotal % 86400) / 3600),
    Math.floor((secondsTotal % 3600) / 60),
    secondsTotal % 60,
  ]
  const labels = ['ရက်', 'နာရီ', 'မိနစ်', 'စက္ကန့်']

  return (
    <div className="countdown-grid" aria-label="မင်္ဂလာပွဲအထိ ကျန်ရှိချိန်">
      {values.map((value, index) => (
        <div className="countdown-cell" key={labels[index]}>
          <span className="countdown-number" key={`${labels[index]}-${value}`}>
            {toMyanmarDigits(String(value))}
          </span>
          <span className="countdown-label">{labels[index]}</span>
        </div>
      ))}
    </div>
  )
}

function MusicPill({ playing, currentTime = 0, duration = 0, onToggle, onSeek = () => {} }) {
  return (
    <div className="music-pill">
      <span className={`vinyl-disc ${playing ? 'is-spinning' : ''}`} aria-hidden="true"><img src={asset('music.jpg')} alt="" /></span>
      <div className="music-copy">
        <span className="music-title">Taylor Swift - Lover</span>
        <input
          className="track-progress"
          type="range"
          min="0"
          max={duration || 1}
          step="0.1"
          value={Math.min(currentTime, duration || 1)}
          style={{ '--progress': `${duration ? (currentTime / duration) * 100 : 0}%` }}
          onChange={(event) => onSeek(Number(event.target.value))}
          aria-label="သီချင်းအချိန်ရွေးရန်"
        />
      </div>
      <button className="music-play" type="button" onClick={onToggle} aria-label={playing ? 'တေးသံရပ်ရန်' : 'တေးသံဖွင့်ရန်'}>
        {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
      </button>
    </div>
  )
}

function PhotoFrame({ photoId, index, onOpen }) {
  const [extensionIndex, setExtensionIndex] = useState(0)
  const [hidden, setHidden] = useState(false)
  const extensions = ['jpg', 'png', 'webp']

  if (hidden) return null
  const photoUrl = asset(`w${photoId}.${extensions[extensionIndex]}`)

  return (
    <motion.button
      className={`photo-frame photo-frame-${index % 5}`}
      type="button"
      onClick={() => onOpen(photoId)}
      whileHover={{ y: -5, rotate: 0 }}
      whileTap={{ scale: 0.97 }}
      aria-label={`ဓာတ်ပုံ ${toMyanmarDigits(photoId)} ကို ကြည့်ရန်`}
    >
      <img
        src={photoUrl}
        alt={`မောင်ချစ်ဦးလှိုင် နှင့် မနှင်းဝတ်ရည်၊ ဓာတ်ပုံ ${toMyanmarDigits(photoId)}`}
        loading="lazy"
        onError={() => {
          if (extensionIndex < extensions.length - 1) setExtensionIndex((current) => current + 1)
          else setHidden(true)
        }}
      />
    </motion.button>
  )
}

function Lightbox({ selectedPhoto, photos, onClose, onSelect }) {
  const [extensionIndex, setExtensionIndex] = useState(0)
  const extensions = ['jpg', 'png', 'webp']
  const visiblePhotos = photos
  const currentIndex = visiblePhotos.indexOf(selectedPhoto)
  const step = (direction) => {
    const nextIndex = (currentIndex + direction + visiblePhotos.length) % visiblePhotos.length
    onSelect(visiblePhotos[nextIndex])
    setExtensionIndex(0)
  }

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [currentIndex, onClose])

  return (
    <motion.div className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <button className="lightbox-close icon-button" type="button" onClick={onClose} aria-label="ပိတ်ရန်"><X /></button>
      <button className="lightbox-arrow previous icon-button" type="button" onClick={(event) => { event.stopPropagation(); step(-1) }} aria-label="ယခင်ဓာတ်ပုံ"><ChevronLeft /></button>
      <motion.img
        key={`${selectedPhoto}-${extensionIndex}`}
        className="lightbox-photo"
        src={asset(`w${selectedPhoto}.${extensions[extensionIndex]}`)}
        alt={`ဓာတ်ပုံ ${toMyanmarDigits(selectedPhoto)}`}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        onError={() => extensionIndex < extensions.length - 1 && setExtensionIndex((current) => current + 1)}
        onClick={(event) => event.stopPropagation()}
        onTouchStart={(event) => { event.currentTarget.dataset.touchX = String(event.touches[0].clientX) }}
        onTouchEnd={(event) => {
          const startX = Number(event.currentTarget.dataset.touchX)
          const delta = event.changedTouches[0].clientX - startX
          if (Math.abs(delta) > 45) step(delta < 0 ? 1 : -1)
        }}
      />
      <button className="lightbox-arrow next icon-button" type="button" onClick={(event) => { event.stopPropagation(); step(1) }} aria-label="နောက်ဓာတ်ပုံ"><ChevronRight /></button>
      <span className="lightbox-count">{toMyanmarDigits(currentIndex + 1)} / {toMyanmarDigits(visiblePhotos.length)}</span>
    </motion.div>
  )
}

function QrCard({ brand, image, accent }) {
  const isSquareCode = brand === 'KBZPay'
  return (
    <div className={`qr-card ${accent}`}>
      <div className="qr-brand">{brand}</div>
      <div className={`qr-window ${isSquareCode ? 'qr-square' : 'qr-screenshot'}`}>
        <img src={asset(image)} alt={`${brand} payment QR`} loading="lazy" />
      </div>
    </div>
  )
}

function App() {
  const [entered, setEntered] = useState(false)
  const [isOpening, setIsOpening] = useState(false)
  const [introMarkup, setIntroMarkup] = useState('')
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [galleryPhotos, setGalleryPhotos] = useState([])
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [toast, setToast] = useState('')
  const audioRef = useRef(null)
  const toastTimer = useRef(null)
  const touchStart = useRef(0)
  const seekMusic = (time) => {
    if (audioRef.current) audioRef.current.currentTime = time
  }

  useEffect(() => {
    const controller = new AbortController()
    fetch(asset('intro2.svg'), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Intro artwork could not be loaded')
        return response.text()
      })
      .then((source) => {
        const svgDocument = new DOMParser().parseFromString(source, 'image/svg+xml')
        const svg = svgDocument.documentElement
        const invitationArtwork = svg.querySelector('g[clip-path="url(#clip1_269_529)"] > rect[x="20"][y="250"]')
        if (svg.querySelector('parsererror')) throw new Error('Intro artwork is not valid SVG')
        if (invitationArtwork) invitationArtwork.setAttribute('id', 'intro-card-motion')
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
        setIntroMarkup(new XMLSerializer().serializeToString(svg))
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setIntroMarkup('')
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    let active = true
    Promise.all(photoIds.map(async (photoId) => {
      for (const extension of ['jpg', 'png', 'webp']) {
        try {
          const response = await fetch(asset(`w${photoId}.${extension}`), { method: 'HEAD' })
          if (response.ok && response.headers.get('content-type')?.startsWith('image/')) return photoId
        } catch {
          continue
        }
      }
      return null
    })).then((photos) => {
      if (active) setGalleryPhotos(photos.filter((photoId) => photoId !== null))
    })
    return () => { active = false }
  }, [])

  const playMusic = async () => {
    const audio = audioRef.current
    if (!audio) return
    try {
      await audio.play()
      setPlaying(true)
    } catch {
      setPlaying(false)
    }
  }

  const toggleMusic = async () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) await playMusic()
    else {
      audio.pause()
      setPlaying(false)
    }
  }

  const openInvitation = () => {
    if (entered || isOpening) return
    playMusic()
    setIsOpening(true)
    window.setTimeout(() => setEntered(true), 850)
  }

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(phoneNumber)
      setToast('ဖုန်းနံပါတ် ကူးယူပြီးပါပြီ')
    } catch {
      const input = document.createElement('textarea')
      input.value = phoneNumber
      input.style.position = 'fixed'
      input.style.opacity = '0'
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      input.remove()
      setToast('ဖုန်းနံပါတ် ကူးယူပြီးပါပြီ')
    }
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2600)
  }

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  return (
    <div className="site-shell">
      <audio ref={audioRef} src={asset(musicFile)} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)} onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)} />

      <AnimatePresence mode="wait">
        {!entered ? (
          <motion.main
            className="intro-screen"
            key="intro"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.7 } }}
          >
            <motion.button
              className="envelope-button"
              type="button"
              onClick={openInvitation}
              aria-label="ဖိတ်ကြားလွှာကို ဖွင့်ရန်"
            >
              <IntroArtwork markup={introMarkup} opening={isOpening} />
              <span className="intro-prompt">စာရွက်လေးအား နှိပ်ပေးပါ <ArrowUp size={16} strokeWidth={1.5} /></span>
            </motion.button>
          </motion.main>
        ) : (
          <motion.main
            className="invitation-page"
            key="invitation"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          >
            <PetalFall />

            <section className="hero-section" aria-label="မင်္ဂလာမောင်နှံ">
              <motion.img className="hero-image" src={asset('w10.jpg')} alt="မောင်ချစ်ဦးလှိုင် နှင့် မနှင်းဝတ်ရည်" fetchpriority="high" initial={{ opacity: 0, scale: 1.025 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} />
              <div className="hero-veil" />
              <motion.div className="hero-copy" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.48, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}>
                <p className="family-line">ဦးဝင်းလှိုင် + ဒေါ်ခင်စုစုသက် တို့၏သား</p>
                <h1>မောင်ချစ်ဦးလှိုင်</h1>
                <div className="heart-divider"><span /><Heart size={16} fill="currentColor" /><span /></div>
                <p className="family-line">ဦးရန်အောင် + ဒေါ်အေးအေး တို့၏သမီး</p>
                <p className="bride-name">မနှင်းဝတ်ရည်</p>
              </motion.div>
              <div className="hero-caption"><span>နှစ်ဦးတစ်ဘဝ</span><span>၄ · ၁၂ · ၂၀၂၆</span></div>
            </section>

            <div className="music-dock"><MusicPill playing={playing} currentTime={currentTime} duration={duration} onToggle={toggleMusic} onSeek={seekMusic} /></div>

            <section className="section invitation-section" id="invitation">
              <Floral name="s1.svg" className="section-floral invitation-floral" />
              <motion.img className="section-portrait bride-portrait" src={asset('w5.png')} alt="သတို့သမီး၏ ပုံတူ" loading="eager" initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }} />
              <motion.div className="section-inner" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12 } } }}>
                <motion.p className="eyebrow" variants={fadeUp}>မင်္ဂလာအခမ်းအနား</motion.p>
                <motion.h2 className="section-title" variants={fadeUp}>မင်္ဂလာပွဲသို့တက်ရောက်ရန်<br />ဖိတ်ကြားလွှာ</motion.h2>
                <motion.div className="ornament-divider" variants={fadeUp}><span /><Heart size={13} /><span /></motion.div>
                <motion.p className="invitation-verse" variants={fadeUp}>
                  ချစ်ခြင်းမေတ္တာဖြင့် စတင်မည့်တို့ဘဝ၏<br />
                  မင်္ဂလာအခါသမယတွင် ကြွရောက်ချီးမြှင့်ပါရန်<br />
                  လေးစားစွာ ဖိတ်ကြားအပ်ပါသည်။
                </motion.p>
                <motion.div variants={fadeUp}><Countdown /></motion.div>
                <motion.p className="countdown-footnote" variants={fadeUp}>တွေ့ဆုံရန် စောင့်မျှော်နေပါသည်</motion.p>
              </motion.div>
            </section>

            <section className="section details-section">
              <motion.img className="section-portrait groom-portrait" src={asset('w30.png')} alt="သတို့သား၏ ပုံတူ" loading="eager" initial={{ opacity: 0, x: 12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }} />
              <div className="section-inner details-inner">
                <div className="details-heading">
                  <p className="eyebrow">မင်္ဂလာအခမ်းအနား</p>
                  <h2 className="section-title">နေ့ရက်နှင့် နေရာ</h2>
                  <div className="ornament-divider"><span /><Heart size={13} /><span /></div>
                </div>

                <div className="details-list">
                  <motion.article className="detail-row" {...revealProps}>
                    <span className="detail-icon"><CalendarDays size={20} /></span>
                    <div><h3>မင်္ဂလာနေ့ရက်</h3><p>၁၃၈၈ ခုနှစ်၊ တန်ဆောင်မုန်းလဆုတ် (၁၀) ရက်၊<br />၄-၁၂-၂၀၂၆ (သောကြာနေ့) (အမျိုးသားနေ့)</p></div>
                  </motion.article>
                  <motion.article className="detail-row" {...revealProps}>
                    <span className="detail-icon"><Clock3 size={20} /></span>
                    <div><h3>မင်္ဂလာအချိန်</h3><p>နံနက် (၉:၀၀) နာရီ မှ<br />နေ့လယ် (၁၂:၀၀) နာရီ အထိ</p></div>
                  </motion.article>
                  <motion.article className="detail-row" {...revealProps}>
                    <span className="detail-icon"><MapPin size={20} /></span>
                    <div><h3>မင်္ဂလာနေရာ</h3><p>“ဓမ္မိကာရာမ ပေါက်တောကျောင်းတိုက်” သို့</p><a className="map-button" href="https://www.google.com/maps/dir/?api=1&destination=Dhammikarama%20Pauk%20Taw%20Monastery%2C%20R4Q9%2BWR5%2C%20Pouttaw%20Ward%2C%20Bayint%20Naung%20Road%2C%20Yangon%2C%20Myanmar" target="_blank" rel="noreferrer"><MapPin size={14} />Google Map ဖြင့်ကြည့်ရန်</a></div>
                  </motion.article>
                  <motion.article className="detail-row" {...revealProps}>
                    <span className="detail-icon"><BusFront size={20} /></span>
                    <div><h3>မင်္ဂလာလမ်းညွှန်</h3><p>YBS - ၄၀၊ ၅၅၊ ၆၁၊ ၈၂၊ ၉၈၊ ၁၃၀၊ ၁၃၂၊ ၁၃၇ ကားများစီး၍ “ညောင်ပင်” မှတ်တိုင်ဆင်းပါ။</p></div>
                  </motion.article>
                </div>
              </div>
            </section>

            <section className="section gift-section">
              <Floral name="s2.svg" className="section-floral gift-floral-left" />
              <Floral name="s4.svg" className="section-floral gift-floral-right" />
              <div className="section-inner">
                <div className="gift-heading-icon"><Gift size={20} /></div>
                <p className="eyebrow">မေတ္တာလက်ဆောင်</p>
                <h2 className="section-title">မင်္ဂလာလက်ဖွဲ့</h2>
                <p className="gift-intro">မင်္ဂလာလက်ဖွဲ့ကို နှစ်သက်ရာ Payment ဖြင့်<br />ချီးမြှောက်နိုင်ပါသည်</p>
                <div className="qr-grid">
                  <QrCard brand="KBZPay" image="kbz pay.png" accent="kbz-accent" />
                  <QrCard brand="AYA Pay" image="aya pay.png" accent="aya-accent" />
                </div>
                <div className="transfer-box">
                  <p className="transfer-heading">QR scan မဖတ်ဘဲ တိုက်ရိုက်ပေးပို့လိုပါက</p>
                  <div className="transfer-detail"><span>အကောင့်အမည်</span><strong>Hnin Wut Yi</strong></div>
                  <div className="transfer-detail phone-detail"><span>ဖုန်းနံပါတ်</span><strong>{phoneNumber}</strong><button className="copy-button" type="button" onClick={copyPhone} aria-label="ဖုန်းနံပါတ် ကူးယူရန်"><Copy size={15} /><span>ကူးယူရန်</span></button></div>
                  <p className="transfer-note">Payment မှတ်ချက်တွင် “လက်ဖွဲ့” ဟု ရေးပေးပါရန် မေတ္တာရပ်ခံပါသည်။</p>
                </div>
              </div>
            </section>

            <section className="section gallery-section">
              <Floral name="s1.svg" className="section-floral gallery-floral-left" />
              <Floral name="s3.svg" className="section-floral gallery-floral-right" />
              <div className="section-inner">
                <p className="eyebrow">အမှတ်တရပုံရိပ်များ</p>
                <h2 className="section-title">တို့နှစ်ဦး၏ အမှတ်တရ</h2>
                <div className="ornament-divider"><span /><Heart size={13} /><span /></div>
                <p className="gallery-note">အတူတကွ ဖြတ်သန်းခဲ့သော နေ့ရက်များ</p>
                <div className="photo-collage">
                  <span className="wax-seal" aria-hidden="true"><Heart size={15} fill="currentColor" /></span>
                  {galleryPhotos.map((photoId, index) => <PhotoFrame key={photoId} photoId={photoId} index={index} onOpen={setSelectedPhoto} />)}
                </div>
              </div>
            </section>

            <motion.footer className="closing-section" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.18 }} transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}>
              <Floral name="s1.svg" className="footer-floral footer-floral-left" />
              <Floral name="s2.svg" className="footer-floral footer-floral-right" />
              <img className="footer-couple" src={asset('w10.jpg')} alt="" aria-hidden="true" loading="lazy" />
              <Heart className="footer-heart" size={20} fill="currentColor" />
              <p>ကြည့်ရှုပေးတဲ့အတွက်<br />အထူးကျေးဇူးတင်ပါသည်</p>
              <div className="footer-monogram">ချစ်ဦးလှိုင် <span>&</span> နှင်းဝတ်ရည်</div>
              <div className="footer-date">၄ · ၁၂ · ၂၀၂၆</div>
            </motion.footer>
          </motion.main>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedPhoto !== null && <Lightbox selectedPhoto={selectedPhoto} photos={galleryPhotos} onClose={() => setSelectedPhoto(null)} onSelect={setSelectedPhoto} />}
      </AnimatePresence>
      <AnimatePresence>
        {toast && <motion.div className="toast-message" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}><Check size={16} />{toast}</motion.div>}
      </AnimatePresence>
    </div>
  )
}

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
}

const revealProps = {
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
}

export default App
