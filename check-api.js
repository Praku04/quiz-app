const http = require('http');

console.log('🔍 Checking Quiz App API Status...\n');

function makeRequest(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: '54.242.12.248',
      port: 5000,
      path: path,
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const data = body ? JSON.parse(body) : {};
          resolve({
            status: res.statusCode,
            data: data
          });
        } catch (error) {
          resolve({
            status: res.statusCode,
            data: body
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.end();
  });
}

async function checkAPI() {
  try {
    // Check health
    console.log('1. Checking health endpoint...');
    const health = await makeRequest('/api/health');
    console.log(`   Status: ${health.status}`);
    console.log(`   Response:`, health.data);
    console.log('');

    // Check API status
    console.log('2. Checking API status...');
    const status = await makeRequest('/api/status');
    console.log(`   Status: ${status.status}`);
    console.log(`   Response:`, status.data);
    console.log('');

    // Check quizzes endpoint
    console.log('3. Checking quizzes endpoint...');
    const quizzes = await makeRequest('/api/quizzes');
    console.log(`   Status: ${quizzes.status}`);
    if (Array.isArray(quizzes.data.quizzes)) {
      console.log(`   Quizzes found: ${quizzes.data.quizzes.length}`);
    } else {
      console.log(`   Response:`, quizzes.data);
    }
    console.log('');

    // Diagnosis
    if (health.status === 200 && status.status === 200) {
      if (quizzes.status === 200 && quizzes.data.quizzes && quizzes.data.quizzes.length === 0) {
        console.log('✅ API is working correctly');
        console.log('⚠️  Database is empty - need to seed data');
        console.log('');
        console.log('🔧 To fix this:');
        console.log('1. Open a terminal/command prompt');
        console.log('2. Navigate to the quiz-app folder');
        console.log('3. Run: node scripts/seed.js');
        console.log('4. Refresh the browser');
      } else if (quizzes.status === 200 && quizzes.data.quizzes && quizzes.data.quizzes.length > 0) {
        console.log('✅ Everything is working correctly!');
        console.log(`📊 Found ${quizzes.data.quizzes.length} quizzes in database`);
      } else {
        console.log('❌ API issue detected');
        console.log('Check server logs for errors');
      }
    } else {
      console.log('❌ Server or database connection issue');
      console.log('Check if MongoDB is running');
    }

  } catch (error) {
    console.log('❌ Cannot connect to server:', error.message);
    console.log('Make sure the server is running on port 5000');
  }
}

checkAPI();