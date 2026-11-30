import { createRoot } from 'react-dom/client'
import { Site } from './Site.jsx'
import { Admin } from './Admin.jsx'
import '@fontsource/unbounded/cyrillic-700.css'
import '@fontsource-variable/manrope'
import './style.css'

createRoot(document.getElementById('root')).render(
  ['/admin', '/admin/'].includes(window.location.pathname) ? <Admin /> : <Site />
)



