import { createStoreFromEnv } from '@/devutility-page-builder/server'
/** Database when DB_CLIENT is set in .env.local, otherwise a JSON file. */
export const store = createStoreFromEnv()
