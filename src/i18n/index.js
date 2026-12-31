import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import km from './locales/km.json'
import en from './locales/en.json'
import zh from './locales/zh.json'
import fr from './locales/fr.json'
import { getInitialLang, isValidLang } from '../utils/urlParams'

function applyDocumentMeta(lng) {
  const safeLang = isValidLang(lng) ? lng : 'km'
  document.documentElement.lang = safeLang
  const pageTitle = i18n.t('meta.pageTitle', { lng: safeLang })
  if (pageTitle && pageTitle !== 'meta.pageTitle') {
    document.title = pageTitle
  }
}

i18n.on('languageChanged', applyDocumentMeta)

i18n.use(initReactI18next).init({
  resources: {
    km: { translation: km },
    en: { translation: en },
    zh: { translation: zh },
    fr: { translation: fr },
  },
  lng: getInitialLang(),
  fallbackLng: 'en',
  supportedLngs: ['km', 'en', 'zh', 'fr'],
  interpolation: { escapeValue: false },
})

applyDocumentMeta(i18n.resolvedLanguage || i18n.language)

export default i18n
