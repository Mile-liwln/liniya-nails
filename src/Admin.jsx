import { useEffect, useState } from 'react'
import { request } from './api.js'

function Editor({ section, field, label }) {
  const [items, setItems] = useState([])
  const [record, setRecord] = useState({ title: '', [field]: '' })
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  async function load() {
    setItems(await request('/' + section))
  }

  useEffect(() => { load().catch((error) => setStatus(error.message)) }, [section])

  function reset() {
    setRecord({ title: '', [field]: '' })
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    try {
      const path = '/admin/' + section + (record.id ? '/' + record.id : '')
      await request(path, record.id ? 'PUT' : 'POST', record)
      reset()
      await load()
      setStatus('Сохранено.')
    } catch (error) {
      setStatus(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function remove(item) {
    if (!window.confirm(`Удалить «${item.title}»?`)) return
    setBusy(true)
    try {
      await request('/admin/' + section + '/' + item.id, 'DELETE')
      if (record.id === item.id) reset()
      await load()
      setStatus('Запись удалена.')
    } catch (error) {
      setStatus(error.message)
    } finally {
      setBusy(false)
    }
  }

  return <>
    <form className="panel" onSubmit={save}>
      <h2>{record.id ? 'Редактирование' : 'Добавление'}</h2>
      <label>Заголовок<input value={record.title} maxLength={120} required
        onChange={(event) => setRecord({ ...record, title: event.target.value })} /></label>
      <label>{label}{field === 'image'
        ? <input value={record.image} maxLength={2048} required placeholder="/images/photo.jpg или https://…"
          onChange={(event) => setRecord({ ...record, image: event.target.value })} />
        : <textarea value={record.body} maxLength={3000} required rows={5}
          onChange={(event) => setRecord({ ...record, body: event.target.value })} />}</label>
      <div className="actions">
        <button className="button primary" disabled={busy}>Сохранить</button>
        {record.id && <button type="button" className="button outline" onClick={reset}>Отмена</button>}
      </div>
    </form>
    {status && <p role="status">{status}</p>}
    {items.map((item) => <article className="panel admin-row" key={item.id}>
      <strong>{item.title}</strong>
      <div className="actions">
        <button className="button outline" disabled={busy} onClick={() => { setRecord(item); setStatus('') }}>Изменить</button>
        <button className="button outline" disabled={busy} onClick={() => remove(item)}>Удалить</button>
      </div>
    </article>)}
  </>
}

function Inbox() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    request('/admin/requests').then(setItems).catch((failure) => setError(failure.message))
  }, [])

  if (error) return <p role="alert">{error}</p>
  if (!items) return <p role="status">Загружаю заявки…</p>
  if (!items.length) return <p>Заявок пока нет.</p>
  return items.map((item) => <article className="panel" key={item.id}>
    <h2>№{item.id} · {item.name}</h2>
    <p>{item.service} · {item.contact}</p>
    {item.message && <p>{item.message}</p>}
    <small>{new Date(item.created_at.replace(' ', 'T') + 'Z').toLocaleString('ru-RU')}</small>
  </article>)
}

export function Admin() {
  const [loggedIn, setLoggedIn] = useState(null)
  const [tab, setTab] = useState('requests')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    request('/session').then(({ admin }) => setLoggedIn(admin)).catch((failure) => setError(failure.message))
  }, [])

  async function login(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await request('/login', 'POST', Object.fromEntries(new FormData(event.currentTarget)))
      setLoggedIn(true)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    try {
      await request('/logout', 'POST')
      setLoggedIn(false)
      setError('')
    } catch (failure) {
      setError(failure.message)
    }
  }

  return <main className="wrap admin">
    <a href="/">← На сайт</a>
    <h1>Кабинет мастера</h1>
    {error && <p role="alert">{error}</p>}
    {loggedIn === null && !error && <p role="status">Проверяю вход…</p>}
    {loggedIn === false && <form className="panel" onSubmit={login}>
      <label>Пароль<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="button primary" disabled={busy}>Войти</button>
    </form>}
    {loggedIn && <>
      <nav className="actions" aria-label="Кабинет мастера">
        {[['requests', 'Заявки'], ['works', 'Работы'], ['news', 'Новости']].map(([value, title]) =>
          <button className={'button ' + (tab === value ? 'primary' : 'outline')} key={value}
            aria-pressed={tab === value} onClick={() => setTab(value)}>{title}</button>)}
        <button className="button outline" onClick={logout}>Выйти</button>
      </nav>
      {tab === 'requests' && <Inbox />}
      {tab === 'works' && <Editor key="works" section="works" field="image" label="Путь или URL фотографии" />}
      {tab === 'news' && <Editor key="news" section="news" field="body" label="Текст новости" />}
    </>}
  </main>
}

