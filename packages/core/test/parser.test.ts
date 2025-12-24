import { parseRequests } from '../src/parser.js';
import assert from 'assert';

const sample = `
### Get Users
GET https://api.example.com/users
Authorization: Bearer 123

### Create User
POST https://api.example.com/users
Content-Type: application/json

{
  "name": "Alice"
}

###
GET https://google.com
`;

try {
    const requests = parseRequests(sample);
    console.log("Parsed requests:", JSON.stringify(requests, null, 2));

    assert.strictEqual(requests.length, 3);

    assert.strictEqual(requests[0].method, 'GET');
    assert.strictEqual(requests[0].name, 'Get Users');
    assert.strictEqual(requests[0].url, 'https://api.example.com/users');
    assert.strictEqual(requests[0].headers['Authorization'], 'Bearer 123');

    assert.strictEqual(requests[1].method, 'POST');
    assert.strictEqual(requests[1].name, 'Create User');
    assert.strictEqual(requests[1].body, '{\n  "name": "Alice"\n}');

    assert.strictEqual(requests[2].method, 'GET');
    assert.strictEqual(requests[2].url, 'https://google.com');

    console.log("✅ Parser tests passed!");
} catch (e) {
    console.error("❌ Parser tests failed:", e);
    process.exit(1);
}
