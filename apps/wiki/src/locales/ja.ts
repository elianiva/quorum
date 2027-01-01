import { catalog } from '@quorum/ui/i18n/catalog/ja'
import { ja } from '../i18n/ja/index.ts'
import { registerLocale } from '../i18n/lang.ts'
import { registerContent } from '../site/content.ts'
import { CONTENT } from 'virtual:content-index-ja'

registerLocale('ja', ja, catalog)
registerContent('ja', CONTENT)
