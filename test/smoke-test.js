/**
 * CAP Learning Hub - Automated Smoke Test Suite
 * Run with: node test/smoke-test.js
 * (Ensure 'cds watch' is running on http://localhost:4004)
 */

const BASE_URL = 'http://localhost:4004';

const adminAuth = 'Basic ' + Buffer.from('alice:').toString('base64');
const memberAuth = 'Basic ' + Buffer.from('bob:').toString('base64');

const tests = [
  {
    name: '1. Service Metadata & Connectivity',
    url: `${BASE_URL}/browse/$metadata`,
    method: 'GET',
    expectedStatus: 200
  },
  {
    name: '2. Read Books with Author Name projection',
    url: `${BASE_URL}/browse/Books?$select=title,authorName,stock`,
    method: 'GET',
    expectedStatus: 200,
    validate: (data) => Array.isArray(data.value) && data.value.length > 0 && data.value[0].authorName
  },
  {
    name: '3. Borrow Book API (Session 5 - Success Case)',
    url: `${BASE_URL}/browse/borrowBook`,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': memberAuth },
    body: JSON.stringify({
      bookId: '11111111-1111-1111-1111-111111111111',
      memberId: 'm1111111-1111-1111-1111-111111111111'
    }),
    expectedStatus: 200,
    validate: (data) => data.success === true
  },
  {
    name: '4. Borrow Book API (Session 5 - Out of Stock -> Expect 409)',
    url: `${BASE_URL}/browse/borrowBook`,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': memberAuth },
    body: JSON.stringify({
      bookId: '33333333-3333-3333-3333-333333333333',
      memberId: 'm1111111-1111-1111-1111-111111111111'
    }),
    expectedStatus: 409
  },
  {
    name: '5. Prevent Duplicate ISBN (Session 6 - Expect 409 Conflict)',
    url: `${BASE_URL}/admin/Books`,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': adminAuth },
    body: JSON.stringify({
      ID: '55555555-5555-5555-5555-555555555555',
      title: 'Duplicate Test',
      isbn: '9780747532743',
      stock: 5,
      price: 15.00
    }),
    expectedStatus: 409
  },
  {
    name: '6. Negative Stock Validation (Session 6 - Expect 400 Bad Request)',
    url: `${BASE_URL}/admin/Books`,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': adminAuth },
    body: JSON.stringify({
      ID: '66666666-6666-6666-6666-666666666666',
      title: 'Negative Stock',
      isbn: '9780000000099',
      stock: -5,
      price: 10.00
    }),
    expectedStatus: 400
  },
  {
    name: '7. Expand Author and Reviews (Session 7)',
    url: `${BASE_URL}/browse/Books?$expand=author,reviews`,
    method: 'GET',
    expectedStatus: 200,
    validate: (data) => data.value.some(b => b.author && b.reviews)
  },
  {
    name: '8. External Service Consumption (Session 8)',
    url: `${BASE_URL}/browse/getExternalRating(isbn='9780747532743')`,
    method: 'GET',
    expectedStatus: 200,
    validate: (data) => data.averageRating !== undefined
  },
  {
    name: '9. Authorization: Member deleting Book (Session 9 - Expect 403 Forbidden)',
    url: `${BASE_URL}/admin/Books(44444444-4444-4444-4444-444444444444)`,
    method: 'DELETE',
    headers: { 'Authorization': memberAuth },
    expectedStatus: 403
  },
  {
    name: '10. Authorization: Admin deleting Book (Session 9 - Expect 204 No Content)',
    url: `${BASE_URL}/admin/Books(44444444-4444-4444-4444-444444444444)`,
    method: 'DELETE',
    headers: { 'Authorization': adminAuth },
    expectedStatus: 204
  }
];

async function runSmokeTests() {
  console.log('\n======================================================');
  console.log('   CAP LEARNING HUB - AUTOMATED SMOKE TEST SUITE     ');
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      const res = await fetch(test.url, {
        method: test.method,
        headers: test.headers || {},
        body: test.body || undefined
      });

      const isStatusMatch = res.status === test.expectedStatus;
      let isBodyValid = true;

      if (isStatusMatch && test.validate) {
        try {
          const json = await res.json();
          isBodyValid = test.validate(json);
        } catch {
          isBodyValid = false;
        }
      }

      if (isStatusMatch && isBodyValid) {
        console.log(` \x1b[32m✔ PASS\x1b[0m [HTTP ${res.status}] ${test.name}`);
        passed++;
      } else {
        console.error(` \x1b[31m✘ FAIL\x1b[0m [HTTP ${res.status}, Expected: ${test.expectedStatus}] ${test.name}`);
        failed++;
      }
    } catch (err) {
      console.error(` \x1b[31m✘ ERROR\x1b[0m ${test.name} -> Could not connect (${err.message})`);
      console.error('   Hint: Ensure "cds watch" is running in another terminal window on port 4004.');
      process.exit(1);
    }
  }

  console.log('\n------------------------------------------------------');
  console.log(` Test Summary: \x1b[32m${passed} Passed\x1b[0m | \x1b[31m${failed} Failed\x1b[0m`);
  console.log('------------------------------------------------------\n');
}

runSmokeTests();
