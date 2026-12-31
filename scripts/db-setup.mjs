// Creates the tables for the database named by DB_CLIENT. Safe to run again.
import nextEnv from '@next/env'
import { readFile } from 'node:fs/promises'

nextEnv.loadEnvConfig(process.cwd(), true)
const env = process.env
const kind = { postgres: 'postgres', postgresql: 'postgres', mysql: 'mysql', mariadb: 'mysql', mssql: 'mssql', sqlserver: 'mssql' }[env.DB_CLIENT?.toLowerCase()]
if (!kind) throw new Error('Set DB_CLIENT to postgres, mysql, mariadb or mssql (see .env.example)')

const statements = (await readFile(new URL(`../database/${kind}.sql`, import.meta.url), 'utf8')).split(';').map((s) => s.trim()).filter(Boolean)
const login = { user: env.DB_USER, password: env.DB_PASSWORD || '', database: env.DB_NAME }
const port = Number(env.DB_PORT) || undefined

if (kind === 'postgres') {
  const { default: pg } = await import('pg')
  const client = new pg.Client({ ...login, host: env.DB_HOST, port, ssl: env.DB_SSL === 'true' || undefined })
  await client.connect()
  for (const s of statements) await client.query(s)
  await client.end()
} else if (kind === 'mysql') {
  const mysql = await import('mysql2/promise')
  const connection = await mysql.createConnection({ ...login, host: env.DB_HOST, port, ssl: env.DB_SSL === 'true' ? {} : undefined })
  for (const s of statements) await connection.query(s)
  await connection.end()
} else {
  const { default: sql } = await import('mssql')
  const pool = await sql.connect({ ...login, server: env.DB_HOST, port, options: { encrypt: env.DB_SSL !== 'false', trustServerCertificate: env.DB_TRUST_CERT === 'true' } })
  for (const s of statements) await pool.request().query(s)
  await pool.close()
}
console.log(`Tables are ready (${env.DB_CLIENT}).`)
