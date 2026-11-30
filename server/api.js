import { Router } from 'express'
import { db } from './db.js'
import { notifyTelegram } from './telegram.js'
import { services } from '../shared.js'

export const api = Router()
const read = (value) => typeof value === 'string' ? value.trim() : ''

api.get('/works', (req, res) => res.json(db.prepare('SELECT * FROM works ORDER BY id').all()))
api.get('/news', (req, res) => res.json(db.prepare('SELECT * FROM news ORDER BY id DESC').all()))

api.post('/requests', async (req, res) => {
  const { name, contact, service, message } = req.body || {}
  if (!read(name) || read(name).length > 80 || !read(contact) || read(contact).length > 120 ||
      !services.some((item) => item.name === service) || read(message).length > 800) {
    return res.status(400).json({ error: 'Проверь имя, контакт, услугу и длину комментария.' })
  }

  const result = db.prepare(
    'INSERT INTO requests (name, contact, service, message) VALUES (?, ?, ?, ?)'
  ).run(read(name), read(contact), service, read(message))
  await notifyTelegram(result.lastInsertRowid)
  res.sendStatus(201)
})

api.get('/session', (req, res) => {
  res.set('Cache-Control', 'no-store').json({ admin: req.session.admin === true })
})

api.post('/login', (req, res, next) => {
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Задай ADMIN_PASSWORD в файле .env и перезапусти сервер.' })
  }
  if (req.body?.password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Неверный пароль.' })
  }

  req.session.regenerate((error) => {
    if (error) return next(error)
    req.session.admin = true
    res.sendStatus(204)
  })
})

api.post('/logout', (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error)
    res.clearCookie('connect.sid').sendStatus(204)
  })
})

// Через эту проверку проходят все запросы к данным кабинета.
api.use('/admin', (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  if (!req.session.admin) return res.status(401).json({ error: 'Войди в кабинет мастера.' })
  next()
})

api.get('/admin/requests', (req, res) => {
  res.json(db.prepare('SELECT * FROM requests ORDER BY id DESC').all())
})

// Эти два раздела отличаются только названием таблицы и вторым полем.
for (const [table, field, limit] of [['works', 'image', 2048], ['news', 'body', 3000]]) {
  function save(req, res) {
    const title = read(req.body?.title)
    const value = read(req.body?.[field])
    const validPhoto = /^https?:\/\/[^\s]+$/i.test(value) || /^\/images\/[\w.-]+$/i.test(value)
    if (!title || title.length > 120 || !value || value.length > limit || (field === 'image' && !validPhoto)) {
      return res.status(400).json({ error: 'Проверь заголовок и содержимое записи.' })
    }
    if (!req.params.id) {
      db.prepare(`INSERT INTO ${table} (title, ${field}) VALUES (?, ?)`).run(title, value)
      return res.sendStatus(201)
    }
    const { changes } = db.prepare(`UPDATE ${table} SET title = ?, ${field} = ? WHERE id = ?`)
      .run(title, value, req.params.id)
    res.sendStatus(changes ? 204 : 404)
  }

  api.post(`/admin/${table}`, save)
  api.put(`/admin/${table}/:id`, save)
  api.delete(`/admin/${table}/:id`, (req, res) => {
    const { changes } = db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(req.params.id)
    res.sendStatus(changes ? 204 : 404)
  })
}

