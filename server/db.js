import { DatabaseSync } from 'node:sqlite'

export const db = new DatabaseSync(process.env.DATABASE_PATH || 'salon.sqlite')

db.exec(`
  CREATE TABLE IF NOT EXISTS works (id INTEGER PRIMARY KEY, title TEXT NOT NULL, image TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS news (id INTEGER PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, contact TEXT NOT NULL,
    service TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY);
`)

// Стартовые данные добавляются только один раз, даже если мастер удалит все записи.
db.exec('BEGIN')
if (db.prepare("INSERT OR IGNORE INTO settings VALUES ('demo')").run().changes) {
  const addWork = db.prepare('INSERT INTO works (title, image) VALUES (?, ?)')
  addWork.run('Молочный розовый', '/images/pink.jpg')
  addWork.run('Спелая вишня', '/images/cherry.jpg')
  addWork.run('Тонкий френч', '/images/french.jpg')
  db.prepare('INSERT INTO news (title, body) VALUES (?, ?)').run(
    'Знакомство с «Линией»',
    'Собрала любимые оттенки в галерее. Сохраняй идеи для следующего маникюра!'
  )
}
if (db.prepare("INSERT OR IGNORE INTO settings VALUES ('gallery-spring-designs')").run().changes) {
  const addWork = db.prepare('INSERT INTO works (title, image) VALUES (?, ?)')
  addWork.run('Вишнёвый горошек', '/images/dots.jpg')
  addWork.run('Сиреневый кошачий глаз', '/images/lavender.jpg')
  addWork.run('Фисташковый френч с ромашками', '/images/daisies.jpg')
}
if (db.prepare("INSERT OR IGNORE INTO settings VALUES ('gallery-y2k-designs')").run().changes) {
  const addWork = db.prepare('INSERT INTO works (title, image) VALUES (?, ?)')
  addWork.run('Чёрное кружево · квадрат', '/images/square-lace.jpg')
  addWork.run('Серебряный хром · стилеты', '/images/chrome-stiletto.jpg')
  addWork.run('Розовый Y2K со звёздами', '/images/pink-y2k.jpg')
  addWork.run('Пастельная клетка с бантом', '/images/pastel-gingham.jpg')
}
if (db.prepare("INSERT OR IGNORE INTO settings VALUES ('news-y2k')").run().changes) {
  const addNews = db.prepare('INSERT INTO news (title, body) VALUES (?, ?)')
  addNews.run(
    'Квадрат, стилеты и немного Y2K',
    'В галерее появились четыре новых дизайна. Если хочется чего-то контрастного, посмотри на чёрное кружево на коротком квадрате. Для более яркого образа есть серебряные стилеты и розовые звёзды.'
  )
  addNews.run(
    'Хром, кружево и Y2K теперь в прайсе',
    'В прайсе можно посмотреть, что входит в каждый из новых вариантов покрытия. Если хочешь повторить дизайн из галереи, укажи его название в комментарии к заявке.'
  )
}
if (db.prepare("INSERT OR IGNORE INTO settings VALUES ('news-visit-discounts')").run().changes) {
  db.prepare('INSERT INTO news (title, body) VALUES (?, ?)').run(
    'Скидка на первый визит и за приглашение друга',
    'На первое посещение — скидка 10%.\nПригласи друга на маникюр, и каждый из вас получит скидку 500 ₽.'
  )
}
db.exec('COMMIT')


