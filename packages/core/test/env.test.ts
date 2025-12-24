import { parseEnvFile, resolveEnv } from '../src/env.js';
import assert from 'assert';

// Test Parse
const envFile = `
BASE_URL=https://api.example.com
TOKEN="s3cret"
# Comment
USER_ID=42
`;

const env = parseEnvFile(envFile);
assert.strictEqual(env['BASE_URL'], 'https://api.example.com');
assert.strictEqual(env['TOKEN'], 's3cret');
assert.strictEqual(env['USER_ID'], '42');

// Test Resolve
const template = "GET {{BASE_URL}}/users/{{USER_ID}}";
const resolved = resolveEnv(template, env);
assert.strictEqual(resolved, 'GET https://api.example.com/users/42');

// Test Recursive
const recursiveEnv = {
    HOST: 'localhost',
    PORT: '3000',
    BASE: 'http://{{HOST}}:{{PORT}}'
};
const recTemplate = "{{BASE}}/api";
const recResolved = resolveEnv(recTemplate, recursiveEnv);
assert.strictEqual(recResolved, 'http://localhost:3000/api');

console.log("✅ Env tests passed!");
