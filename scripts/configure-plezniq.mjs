// This build step fills the deploy-only D1 and single-recipient email binding.
import { readFileSync, writeFileSync } from 'node:fs';
const database = process.env.CFMAILOS_D1_ID?.trim();
const recipient = process.env.CFMAILOS_ALLOWED_TO?.trim().toLowerCase();
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(database || '') || database === '00000000-0000-0000-0000-000000000000') throw new Error('Set CFMAILOS_D1_ID to the dedicated D1 database UUID.');
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient || '') || recipient.length > 254) throw new Error('Set CFMAILOS_ALLOWED_TO to the verified internal recipient.');
const file = new URL('../wrangler.jsonc', import.meta.url);
const config = JSON.parse(readFileSync(file, 'utf8'));
if (config.name !== 'cfmailos-app' || config.d1_databases[0].database_name !== 'cfmailos-app' || config.send_email[0].name !== 'EMAIL') throw new Error('Unexpected deployment configuration.');
config.d1_databases[0].database_id = database;
config.send_email = [{ name: 'EMAIL', destination_address: recipient }];
writeFileSync(file, JSON.stringify(config, null, 2) + '\n');
console.log('Dedicated database and owner-only email binding configured.');
