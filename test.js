const http = require('http');

// Test the quiz API endpoints
function testAPI() {
  console.log('Testing Quiz App API...\n');
  
  // Test GET /api/quiz
  const getOptions = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/quiz',
    method: 'GET'
  };

  const getReq = http.request(getOptions, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      if (res.statusCode === 200) {
        const questions = JSON.parse(data);
        console.log('✓ GET /api/quiz - Success');
        console.log(`  Found ${questions.length} questions`);
        
        // Test POST /api/quiz/submit
        testSubmit();
      } else {
        console.log('✗ GET /api/quiz - Failed');
        console.log(`  Status: ${res.statusCode}`);
      }
    });
  });

  getReq.on('error', (err) => {
    console.log('✗ GET /api/quiz - Error:', err.message);
    console.log('Make sure the server is running on port 5000');
  });

  getReq.end();
}

function testSubmit() {
  // Sample answers for testing
  const testAnswers = [
    { id: 1, answer: 2 }, // Correct
    { id: 2, answer: 1 }, // Correct
    { id: 3, answer: 0 }, // Incorrect
    { id: 4, answer: 2 }, // Correct
    { id: 5, answer: 3 }  // Correct
  ];

  const postData = JSON.stringify({ answers: testAnswers });
  
  const postOptions = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/quiz/submit',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const postReq = http.request(postOptions, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      if (res.statusCode === 200) {
        const results = JSON.parse(data);
        console.log('✓ POST /api/quiz/submit - Success');
        console.log(`  Score: ${results.score}/${results.total} (${results.percentage}%)`);
        console.log('\nAll tests passed! 🎉');
      } else {
        console.log('✗ POST /api/quiz/submit - Failed');
        console.log(`  Status: ${res.statusCode}`);
      }
    });
  });

  postReq.on('error', (err) => {
    console.log('✗ POST /api/quiz/submit - Error:', err.message);
  });

  postReq.write(postData);
  postReq.end();
}

// Wait a moment for server to start, then test
setTimeout(testAPI, 1000);