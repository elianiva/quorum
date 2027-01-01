import { catalog } from '@quorum/ui/i18n/catalog/es'
import { es } from '../i18n/es/index.ts'
import { registerLocale } from '../i18n/lang.ts'
import { registerContent } from '../site/content.ts'
import { CONTENT } from 'virtual:content-index-es'

registerLocale('es', es, catalog)
registerContent('es', CONTENT)
