#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const crypto = require('crypto');

console.log('🚀 Quiz App Quick Setup & Run Script\n');
console.log('This script will:');
console.log('- Create/update .env file with secure values');
console.log('- Install dependencies');
console.log('- Check system requirements');
console.log('- Provide run commands\n');

// Generate secure random values
function generateSecureKey(length = 64) {
  return crypto.randomBytes(length).toString('hex');
}

function generateJWTSecret() {
  return crypto.randomBytes(32).toString('base64');
}

// Create comprehensive .env file
function createEnvFile() {
  console.log('📝 Creating/updating .env file...');
  
  const envContent = `# ===========================================
# QUIZ APP ENVIRONMENT CONFIGURATION
# ===========================================
# Generated on: ${new Date().toISOString()}

# ===========================================
# DATABASE CONFIGURATION
# ===========================================
# Local MongoDB (default)
MONGODB_URI=mongodb://localhost:27017/quizapp

# For Docker Compose (uncomment when using docker-compose)
# MONGODB_URI=mongodb://mongo:27017/quizapp

# For MongoDB Atlas (cloud database)
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/quizapp?retryWrites=true&w=majority

# ===========================================
# JWT AUTHENTICATION
# ===========================================
JWT_SECRET=${generateJWTSecret()}
JWT_EXPIRES_IN=7d

# ===========================================
# SERVER CONFIGURATION
# ===========================================
PORT=5000
NODE_ENV=development

# ===========================================
# SECURITY SETTINGS
# ===========================================
BCRYPT_ROUNDS=12

# Rate Limiting (requests per window)
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
AUTH_RATE_LIMIT_MAX=5

# ===========================================
# CORS CONFIGURATION
# ===========================================
# Frontend URL for CORS (use * for development, specific URL for production)
FRONTEND_URL=*

# ===========================================
# FILE UPLOAD SETTINGS
# ===========================================
MAX_FILE_SIZE=5242880

# ===========================================
# EMAIL CONFIGURATION (Optional - for future features)
# ===========================================
# EMAIL_HOST=smtp.gmail.com
# EMAIL_PORT=587
# EMAIL_USER=your-email@gmail.com
# EMAIL_PASS=your-app-password
# EMAIL_FROM=Quiz App <noreply@quizapp.com>

# ===========================================
# REDIS CONFIGURATION (Optional - for session storage)
# ===========================================
# REDIS_URL=redis://localhost:6379

# ===========================================
# LOGGING CONFIGURATION
# ===========================================
LOG_LEVEL=info
LOG_FILE=logs/app.log

# ===========================================
# PRODUCTION OVERRIDES
# ===========================================
# For production, set these values:
# NODE_ENV=production
# FRONTEND_URL=https://yourdomain.com
# MONGODB_URI=your-production-mongodb-uri
# JWT_SECRET=your-production-jwt-secret
`;

  const envPath = path.join(__dirname, '..', '.env');
  
  try {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ .env file created successfully with secure values');
    return true;
  } catch (error) {
    console.log('❌ Failed to create .env file:', error.message);
    return false;
  }
}

// Check system requirements
function checkSystemRequirements() {
  console.log('\n🔍 Checking system requirements...');
  
  // Check Node.js version
  try {
    const nodeVersion = process.version;
    const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
    
    if (majorVersion >= 16) {
      console.log(`✅ Node.js ${nodeVersion} (requirement: >= 16.0.0)`);
    } else {
      console.log(`❌ Node.js ${nodeVersion} (requirement: >= 16.0.0)`);
      console.log('Please upgrade Node.js to version 16 or higher');
      return false;
    }
  } catch (error) {
    console.log('❌ Could not check Node.js version');
    return false;
  }
  
  // Check npm
  try {
    const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
    console.log(`✅ npm ${npmVersion}`);
  } catch (error) {
    console.log('❌ npm not found');
    return false;
  }
  
  // Check if Docker is available (optional)
  try {
    execSync('docker --version', { encoding: 'utf8', stdio: 'pipe' });
    console.log('✅ Docker available (optional)');
  } catch (error) {
    console.log('⚠️  Docker not available (optional - you can still run locally)');
  }
  
  // Check if MongoDB is running locally (optional)
  try {
    execSync('mongosh --version', { encoding: 'utf8', stdio: 'pipe' });
    console.log('✅ MongoDB CLI available');
  } catch (error) {
    console.log('⚠️  MongoDB CLI not found (you can use Docker instead)');
  }
  
  return true;
}

// Install dependencies
function installDependencies() {
  console.log('\n📦 Installing dependencies...');
  
  const packageJsonPath = path.join(__dirname, '..', 'package.json');
  if (!fs.existsSync(packageJsonPath)) {
    console.log('❌ package.json not found');
    return false;
  }
  
  try {
    console.log('Running npm install...');
    execSync('npm install', { 
      cwd: path.join(__dirname, '..'),
      stdio: 'inherit' 
    });
    console.log('✅ Dependencies installed successfully');
    return true;
  } catch (error) {
    console.log('❌ Failed to install dependencies:', error.message);
    return false;
  }
}

// Create logs directory
function createLogsDirectory() {
  const logsDir = path.join(__dirname, '..', 'logs');
  if (!fs.existsSync(logsDir)) {
    try {
      fs.mkdirSync(logsDir, { recursive: true });
      console.log('✅ Logs directory created');
    } catch (error) {
      console.log('⚠️  Could not create logs directory:', error.message);
    }
  }
}

// Display run commands
function displayRunCommands() {
  console.log('\n🎉 Setup completed successfully!\n');
  
  console.log('📋 COMMANDS TO RUN THE APPLICATION:\n');
  
  console.log('🔥 OPTION 1: Quick Start (Recommended)');
  console.log('   npm start');
  console.log('   # Starts the app on http://localhost:5000\n');
  
  console.log('🔧 OPTION 2: Development Mode');
  console.log('   npm run dev');
  console.log('   # Starts with auto-restart on file changes\n');
  
  console.log('🐳 OPTION 3: Docker (Complete Setup)');
  console.log('   docker-compose up -d');
  console.log('   # Starts app + MongoDB in containers\n');
  
  console.log('🐳 OPTION 4: Docker Development');
  console.log('   docker-compose -f docker-compose.dev.yml up -d');
  console.log('   # Includes MongoDB Express UI on port 8081\n');
  
  console.log('📊 SEED DATABASE (Run after starting):');
  console.log('   npm run seed');
  console.log('   # Creates sample users and quizzes\n');
  
  console.log('🧪 TEST THE API:');
  console.log('   npm test');
  console.log('   # Runs API endpoint tests\n');
  
  console.log('🔗 ACCESS POINTS:');
  console.log('   • Main App: http://localhost:5000');
  console.log('   • API Health: http://localhost:5000/api/health');
  console.log('   • API Status: http://localhost:5000/api/status');
  console.log('   • MongoDB Express (dev): http://localhost:8081\n');
  
  console.log('🔑 DEFAULT LOGIN CREDENTIALS (after seeding):');
  console.log('   • Admin: admin@quizapp.com / Admin123!');
  console.log('   • User: john@example.com / Password123!');
  console.log('   • User: jane@example.com / Password123!\n');
  
  console.log('💡 TROUBLESHOOTING:');
  console.log('   • MongoDB not running? Use: docker run -d -p 27017:27017 mongo:7.0');
  console.log('   • Port 5000 busy? Change PORT in .env file');
  console.log('   • Need help? Check README.md for detailed instructions\n');
  
  console.log('🚀 RECOMMENDED FIRST RUN:');
  console.log('   1. npm start');
  console.log('   2. Open new terminal: npm run seed');
  console.log('   3. Visit: http://localhost:5000');
  console.log('   4. Login with: admin@quizapp.com / Admin123!\n');
}

// Main setup function
async function main() {
  try {
    // Check system requirements
    if (!checkSystemRequirements()) {
      console.log('\n❌ System requirements not met. Please fix the issues above.');
      process.exit(1);
    }
    
    // Create .env file
    if (!createEnvFile()) {
      console.log('\n❌ Failed to create .env file');
      process.exit(1);
    }
    
    // Create logs directory
    createLogsDirectory();
    
    // Install dependencies
    if (!installDependencies()) {
      console.log('\n❌ Failed to install dependencies');
      process.exit(1);
    }
    
    // Display run commands
    displayRunCommands();
    
  } catch (error) {
    console.log('\n❌ Setup failed:', error.message);
    process.exit(1);
  }
}

// Run the setup
main();