import {defineConfig} from '@playwright/test'
const baseURL='http://127.0.0.1:4191'
export default defineConfig({
  testDir:'./tests', testMatch:'**/*.spec.ts', retries:0,
  use:{baseURL, viewport:{width:1440,height:900},trace:'retain-on-failure',
    launchOptions:process.env.CHROME_PATH ? { executablePath:process.env.CHROME_PATH } : {}},
  webServer:{command:'bun run dev --host 127.0.0.1 --port 4191 --strictPort',url:baseURL,reuseExistingServer:false}
})
