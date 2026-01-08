require('dotenv').config();
const http = require('http');

const API_BASE = 'http://localhost:5000';

// Test configuration
const tests = [
  {
    name: 'Health Check',
    method: 'GET',
    path: '/api/health',
    expectedStatus: 200
  },
  {
    name: 'API Status',
    method: 'GET',
    path: '/api/status',
    expectedStatus: 200
  },
  {
    name: 'Get Quizzes (Public)',
    method: 'GET',
    path: '/api/quizzes',
    expectedStatus: 200
  },
  {
    name: 'Register User',
    method: 'POST',
    path: '/api/auth/register',
    data: {
      username: 'testuser',
      email: 'test@example.com',
      password: 'Test123!',
      firstName: 'Test',
      lastName: 'User'
    },
    expectedStatus: 201
  },
  {
    name: 'Login User',
    method: 'POST',
    path: '/api/auth/login',
    data: {
      email: 'test@example.com',
      password: 'Test123!'
    },
    expectedStatus: 200
  }
];

let testToken = null;

function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const parsedBody = body ? JSON.parse(body) : {};
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: parsedBody
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: body
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

async function runTest(test) {
  const url = new URL(API_BASE + test.path);
  
  const options = {
    hostname: url.hostname,
    port: url.port || 5000,
    path: url.pathname + url.search,
    method: test.method,
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Quiz-App-Test-Suite'
    }
  };

  // Add authorization header if we have a token
  if (testToken && test.requiresAuth) {
    options.headers['Authorization'] = `Bearer ${testToken}`;
  }

  try {
    const response = await makeRequest(options, test.data);
    
    const passed = response.statusCode === test.expectedStatus;
    
    console.log(`\n${passed ? '✅' : '❌'} ${test.name}`);
    console.log(`   Expected: ${test.expectedStatus}, Got: ${response.statusCode}`);
    
    if (!passed) {
      console.log(`   Response: ${JSON.stringify(response.body, null, 2)}`);
    } else if (response.body.token) {
      // Store token for subsequent tests
      testToken = response.body.token;
      console.log(`   Token stored for authenticated requests`);
    }
    
    return passed;
  } catch (error) {
    console.log(`❌ ${test.name}`);
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

async function runAllTests() {
  console.log('🧪 Starting Quiz App API Tests...\n');
  console.log(`Testing against: ${API_BASE}`);
  
  let passed = 0;
  let failed = 0;
  
  for (const test of tests) {
    const result = await runTest(test);
    if (result) {
      passed++;
    } else {
      failed++;
    }
    
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  console.log('\n📊 Test Results:');
  console.log(`   ✅ Passed: ${passed}`);
  console.log(`   ❌ Failed: ${failed}`);
  console.log(`   📈 Success Rate: ${Math.round((passed / (passed + failed)) * 100)}%`);
  
  if (failed > 0) {
    console.log('\n💡 Tips:');
    console.log('   - Make sure the server is running on port 5000');
    console.log('   - Check that MongoDB is connected');
    console.log('   - Verify environment variables are set');
    process.exit(1);
  } else {
    console.log('\n🎉 All tests passed!');
    process.exit(0);
  }
}

// Check if server is running before starting tests
async function checkServer() {
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/health',
      method: 'GET'
    });
    
    if (response.statusCode === 200) {
      console.log('✅ Server is running');
      return true;
    } else {
      console.log('❌ Server responded with status:', response.statusCode);
      return false;
    }
  } catch (error) {
    console.log('❌ Cannot connect to server:', error.message);
    console.log('\n💡 Make sure to start the server first:');
    console.log('   npm start  (or)  docker-compose up');
    return false;
  }
}

// Main execution
async function main() {
  const serverRunning = await checkServer();
  if (serverRunning) {
    await runAllTests();
  } else {
    process.exit(1);
  }
}

main();