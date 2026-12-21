import pkg from '../../package.json'
import { APP_VERSION } from '../../lib/version'

it('頁面顯示的版本號與 package.json 一致', () => {
  expect(APP_VERSION).toBe(pkg.version)
})
