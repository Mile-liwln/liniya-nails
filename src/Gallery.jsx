import { useRef, useState } from 'react'

const descriptions = {
  '/images/pink.jpg': 'Молочно-розовое покрытие на миндалевидных ногтях с глянцевым финишем.',
  '/images/cherry.jpg': 'Глубокий вишнёвый оттенок на длинном миндале.',
  '/images/french.jpg': 'Полупрозрачная нюдовая база с тонкой белой линией по краю.',
  '/images/dots.jpg': 'Короткий мягкий квадрат с мелким бордовым горошком на нюдовой базе.',
  '/images/lavender.jpg': 'Сиреневый «кошачий глаз» с переливом на удлинённом квадрате.',
  '/images/daisies.jpg': 'Фисташковые кончики и белые ромашки на коротких округлых ногтях.',
  '/images/square-lace.jpg': 'Чёрное цветочное кружево по краю коротких квадратных ногтей.',
  '/images/chrome-stiletto.jpg': 'Острые стилеты с зеркальным серебряным покрытием и стразами.',
  '/images/pink-y2k.jpg': 'Яркая фуксия, серебряные звёзды и объёмное сердечко.',
  '/images/pastel-gingham.jpg': 'Голубая и жёлтая клетка на мягком квадрате с маленьким бантом.',
}

export function Gallery({ works }) {
  const dialog = useRef(null)
  const track = useRef(null)
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const work = works[index]

  function scrollWorks(step) {
    const row = track.current
    const [first, second] = row.children
    if (second) row.scrollBy({ left: step * (second.offsetLeft - first.offsetLeft) })
  }

  function move(step) {
    setDirection(step)
    setIndex((current) => (current + step + works.length) % works.length)
  }

  return <>
    {!works.length && <p>Здесь скоро появятся новые работы.</p>}
    {works.length > 1 && <div className="gallery-controls" aria-label="Листание галереи">
      <button type="button" aria-label="Листать работы влево" onClick={() => scrollWorks(-1)}>←</button>
      <button type="button" aria-label="Листать работы вправо" onClick={() => scrollWorks(1)}>→</button>
    </div>}
    <div className="work-grid" ref={track}>
      {works.map((item, position) => (
        <button type="button" className="work" key={item.id} onClick={() => {
          setIndex(position)
          dialog.current.showModal()
        }}>
          <span className="work-photo"><img src={item.image} alt="" loading="lazy" /></span>
          <span>{item.title} <span aria-hidden="true">↗</span></span>
        </button>
      ))}
    </div>
    <dialog ref={dialog} className="viewer" aria-label="Просмотр работ" onKeyDown={(event) => {
      if (event.key === 'ArrowLeft') move(-1)
      if (event.key === 'ArrowRight') move(1)
    }}>
      <button className="close" type="button" aria-label="Закрыть" onClick={() => dialog.current.close()}>×</button>
      {work && <figure>
        <img key={work.id} className={direction < 0 ? "slide-left" : "slide-right"} src={work.image} alt={work.title} />
        <figcaption aria-live="polite">
          <strong>{work.title}</strong> · {index + 1} из {works.length}
          {descriptions[work.image] && <p>{descriptions[work.image]}</p>}
        </figcaption>
      </figure>}
      {works.length > 1 && <>
        <div className="viewer-controls">
          <button type="button" onClick={() => move(-1)}>← Назад</button>
          <button type="button" onClick={() => move(1)}>Дальше →</button>
        </div>
        <div className="thumbnails">
          {works.map((item, position) => <button type="button" key={item.id} aria-label={item.title}
            aria-pressed={position === index} onClick={() => { setDirection(position < index ? -1 : 1); setIndex(position) }}>
            <img src={item.image} alt="" />
          </button>)}
        </div>
      </>}
    </dialog>
  </>
}


