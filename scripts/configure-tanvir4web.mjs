// This build step fills the deploy-only D1 and restricted owner-recipient email binding.
import { readFileSync, writeFileSync } from 'node:fs';
const database = process.env.CFMAILOS_D1_ID?.trim();
const recipients = [...new Set((process.env.CFMAILOS_ALLOWED_TO || '').split(',').map(value => value.trim().toLowerCase()))];
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(database || '') || database === '00000000-0000-0000-0000-000000000000') throw new Error('Set CFMAILOS_D1_ID to the dedicated D1 database UUID.');
if (recipients.length < 1 || recipients.length > 3 || recipients.some(recipient => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient) || recipient.length > 254)) throw new Error('Set CFMAILOS_ALLOWED_TO to one to three verified internal recipients.');
const file = new URL('../wrangler.jsonc', import.meta.url);
const config = JSON.parse(readFileSync(file, 'utf8'));
if (config.name !== 'tanvir4web-cfmailos' || config.d1_databases[0].database_name !== 'tanvir4web-cfmailos' || config.send_email[0].name !== 'EMAIL') throw new Error('Unexpected deployment configuration.');
config.d1_databases[0].database_id = database;
config.send_email = [{ name: 'EMAIL', ...(recipients.length === 1 ? { destination_address: recipients[0] } : { allowed_destination_addresses: recipients }) }];
writeFileSync(file, JSON.stringify(config, null, 2) + '\n');
console.log('Dedicated database and owner-only email binding configured.');
