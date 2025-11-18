#!/usr/bin/env node
const jwt = require('jsonwebtoken');

const token = process.argv[2] || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJkZDc0OWI1OC04OWUxLTQxZWItYjNkYy1lOGQ1MzM1ZGY5NmQiLCJ0eXAiOiJhY2Nlc3NfdG9rZW4iLCJpZCI6IjE1ODg3Iiwicm9sZSI6MSwiaXNzIjoidXNlci1zZXJ2aWNlIiwiZXhwIjoxNzUwMzEwMjkyLCJpYXQiOjE3NDk3MDU0OTJ9.ryXrxN53tRI-0UjLb83sFg9lqT-qjky4CgRtocOyDkk";
const secret = process.argv[3] || 'boVOsqGGZIJbkAJ8gDklnAN3cjePSrx5';

console.log('Verifying token with provided secret...');
try {
  const decoded = jwt.verify(token, secret, { complete: false });
  console.log('VERIFIED OK');
  console.log(JSON.stringify(decoded, null, 2));
} catch (err) {
  console.error('VERIFY ERROR');
  console.error(err && err.name ? `${err.name}: ${err.message}` : err);
  if (err && err.stack) console.error(err.stack);
  process.exitCode = 2;
}
