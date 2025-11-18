#!/usr/bin/env node

/**
 * Script to generate secure API keys
 * 
 * Usage:
 *   node scripts/generate-api-key.js
 *   node scripts/generate-api-key.js 5  # Generate 5 keys
 */

const crypto = require('crypto');

// Get number of keys to generate from command line argument
const count = parseInt(process.argv[2]) || 1;

console.log('\n🔑 Generating API Keys...\n');
console.log('═'.repeat(70));

const apiKeys = [];

for (let i = 0; i < count; i++) {
  // Generate a random 32-byte hex string
  const apiKey = crypto.randomBytes(32).toString('hex');
  apiKeys.push(apiKey);
  
  console.log(`\nAPI Key ${i + 1}:`);
  console.log(`  ${apiKey}`);
}

console.log('\n' + '═'.repeat(70));
console.log('\n📋 Copy to .env file:\n');
console.log(`API_KEYS=${apiKeys.join(',')}`);
console.log('\n' + '═'.repeat(70));
console.log('\n⚠️  Important:');
console.log('  - Keep these keys secure');
console.log('  - Do not commit them to Git');
console.log('  - Restart your server after updating .env');
console.log('  - Each key should be used by a different client/service\n');

