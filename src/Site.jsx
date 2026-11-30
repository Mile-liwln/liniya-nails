import { useEffect, useState } from 'react'
import { services } from '../shared.js'
import { request } from './api.js'
import { Gallery } from './Gallery.jsx'

function Navigation() {
  return <nav aria-label="Разделы сайта">
    <a href="#about"><span aria-hidden="true">✶</span>О мастере</a>
    <a href="#prices"><span aria-hidden="true">◇</span>Прайс</a>
    <a href="#works"><span aria-hidden="true">✿</span>Работы</a>
    <a href="#news"><span aria-hidden="true">☾</span>Новости</a>
  </nav>
}

export function Site() {
  const [content, setContent] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [service, setService] = useState('')
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    Promise.all([request('/works'), request('/news')])
      .then(([works, news]) => setContent({ works, news }))
      .catch(() => setLoadError('Не удалось загрузить работы и новости. Обнови страницу.'))
  }, [])

  async function send(event) {
    event.preventDefault()
    const form = event.currentTarget
    setSending(true)
    setStatus('')
    try {
      await request('/requests', 'POST', Object.fromEntries(new FormData(form)))
      form.reset()
      setService('')
      setStatus('Заявка принята. Я свяжусь с тобой, чтобы согласовать время.')
    } catch (error) {
      setStatus(error.message)
    } finally {
      setSending(false)
    }
  }

  return <>
    <header className="wrap header">
      <a className="brand" href="#">Линия<span className="brand-lily" aria-hidden="true">⚜︎</span></a>
      <Navigation />
      <a className="button outline" href="#booking">Записаться ↗</a>
    </header>
    <main>
      <section className="hero" aria-labelledby="hero-title">
        <div className="wrap hero-copy">
          <p className="eyebrow">ПО ПРЕДВАРИТЕЛЬНОЙ ЗАПИСИ</p>
          <h1 id="hero-title">Маникюр<br />с Миленой</h1>
          <p>От прозрачного нюда до спелой вишни. Подберём форму и оттенок, которые подойдут именно тебе.</p>
          <a className="button primary" href="#booking">Оставить заявку <span aria-hidden="true">↗</span></a>
        </div>
        <div className="hero-photo"><img src="/images/pink.jpg" alt="Глянцевый маникюр в молочно-розовом оттенке" /></div>
      </section>
      <section className="wrap about section" id="about">
        <h2>Привет, я Милена!</h2>
        <div className="about-details">
          <p>Я мастер маникюра. Люблю аккуратную форму и дизайны, которые легко носить каждый день — от молочного нюда до цветного френча. Если уже сохранила понравившийся дизайн, покажи его мне. Вместе подберём форму, длину и оттенок под твои ногти.</p>
          <div className="visit-details">
            <h3>Где и как я принимаю</h3>
            <p>Принимаю по предварительной записи. После заявки свяжусь с тобой, чтобы согласовать время и сообщить адрес.</p>
            <p>Если нужно снять старое покрытие или хочется добавить дизайн, напиши об этом в комментарии. Так мы заранее уточним стоимость и сколько времени заложить.</p>
            <a href="#booking">Оставить заявку ↗</a>
          </div>
        </div>
      </section>
      <section className="wrap section" id="works">
        <h2>Свежие работы</h2>
        {loadError && <p role="alert">{loadError}</p>}
        {content ? <Gallery works={content.works} /> : !loadError && <p role="status">Загружаю работы…</p>}
      </section>
      <section className="wrap section" id="prices">
        <h2>Услуги и цены</h2>
        <div className="price-list">
          {services.map((item) => <div className="price-row" key={item.name}>
            <div>
              <strong>{item.name}</strong>
              <small>{item.time}</small>
              <p className="price-description">{item.description}</p>
            </div>
            <b>{item.price}</b>
            <a href="#booking" aria-label={`Записаться на услугу «${item.name}»`}
              onClick={() => setService(item.name)}>Записаться ↗</a>
          </div>)}
        </div>
      </section>
      <section className="wrap section" id="news">
        <h2>Новости</h2>
        {content?.news.map((item) => <article className="news" key={item.id}>
          <h3>{item.title}</h3><p>{item.body}</p>
        </article>)}
        {content?.news.length === 0 && <p>Пока новостей нет.</p>}
      </section>
      <section className="booking" id="booking">
        <div className="wrap booking-grid">
          <div><h2>Записаться</h2><p>Выбери услугу и оставь контакт. Я напишу тебе, чтобы подобрать удобное время.</p></div>
          <form onSubmit={send}>
            <label>Имя<input name="name" autoComplete="given-name" maxLength={80} required /></label>
            <label>Телефон или Telegram<input name="contact" placeholder="+7… или @username" maxLength={120} required /></label>
            <label>Услуга<select name="service" value={service} onChange={(event) => setService(event.target.value)} required>
              <option value="">Выбери услугу</option>
              {services.map((item) => <option key={item.name}>{item.name}</option>)}
            </select></label>
            <label>Комментарий<textarea name="message" maxLength={800} rows={3} /></label>
            <button className="button primary" disabled={sending}>{sending ? 'Отправляю…' : 'Отправить заявку ↗'}</button>
            {status && <p role="status">{status}</p>}
          </form>
        </div>
      </section>
    </main>
    <footer className="wrap footer"><a className="brand" href="#">Линия<span className="brand-lily" aria-hidden="true">⚜︎</span></a><Navigation /><a href="/admin">Кабинет мастера</a></footer>
  </>
}
