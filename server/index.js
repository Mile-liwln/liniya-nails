import { randomBytes } from 'node:crypto'
import { resolve } from 'node:path'
import express from 'express'
import session from 'express-session'
import { api } from './api.js'

const app = express()
app.use(express.json({ limit: '16kb' }))
app.use(session({
  secret: randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { sameSite: 'lax', maxAge: 8 * 60 * 60 * 1000 },
}))
app.use('/api', api)
app.use('/api', (req, res) => res.status(404).json({ error: 'Адрес не найден.' }))
app.use('/api', (error, req, res, next) => {
  const status = error.status || 500
  res.status(status).json({ error: status >= 500 ? 'Ошибка сервера.' : 'Некорректный запрос.' })
})

if (process.argv.includes('--production')) {
  app.use(express.static(resolve('dist')))
  app.get('/admin', (req, res) => res.sendFile(resolve('dist/index.html')))
} else {
  const { createServer } = await import('vite')
  const vite = await createServer({ server: { middlewareMode: true } })
  app.use(vite.middlewares)
}

const port = Number(process.env.PORT || 5173)
app.listen(port, '127.0.0.1', () => console.log(`Линия — http://127.0.0.1:${port}`))

