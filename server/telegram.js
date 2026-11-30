import axios from 'axios'

export async function notifyTelegram(id) {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chatId } = process.env
  if (!token || !chatId) return

  try {
    await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
      chat_id: chatId,
      text: `Новая заявка №${id} на маникюр. Подробности в кабинете мастера.`,
    }, { timeout: 5000 })
  } catch {
    console.warn(`Telegram не подтвердил уведомление о заявке №${id}`)
  }
}

