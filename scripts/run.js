#!/usr/bin/env node

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const command = args[0] || 'help';

console.log('🚀 Quiz App Runner\n');

// Check if .env exists
function checkEnvFile() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) {
    console.log('❌ .env file not found!');
    console.log('Run: npm run quick-setup');
    process.exit(1);
  }
}

// Check if dependencies are installed
function checkDependencies() {
  const nodeModulesPath = path.join(__dirname, '..', 'node_modules');
  if (!fs.existsSync(nodeModulesPath)) {
    console.log('❌ Dependencies not installed!');
    console.log('Run: npm install');
    process.exit(1);
  }
}

// Start MongoDB with Docker if not running
async function startMongoDB() {
  try {
    // Check if MongoDB is already running
    execSync('mongosh --eval "db.adminCommand(\'ping\')" --quiet', { stdio: 'pipe' });
    console.log('✅ MongoDB is already running');
    return true;
  } catch (error) {
    console.log('⚠️  MongoDB not running locally, starting with Docker...');
    try {
      execSync('docker run -d --name quiz-mongo -p 27017:27017 mongo:7.0', { stdio: 'pipe' });
      console.log('✅ MongoDB started with Docker');
      
      // Wait for MongoDB to be ready
      console.log('⏳ Waiting for MongoDB to be ready...');
      let retries = 30;
      while (retries > 0) {
        try {
          execSync('mongosh --eval "db.adminCommand(\'ping\')" --quiet', { stdio: 'pipe' });
          console.log('✅ MongoDB is ready');
          return true;
        } catch (e) {
          retries--;
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
      
      console.log('❌ MongoDB failed to start');
      return false;
    } catch (dockerError) {
      console.log('❌ Failed to start MongoDB with Docker');
      console.log('Please install MongoDB or Docker manually');
      return false;
    }
  }
}

// Run the application
function runApp(mode = 'start') {
  console.log(`🚀 Starting Quiz App in ${mode} mode...\n`);
  
  const scriptCommand = mode === 'dev' ? 'npm run dev' : 'npm start';
  
  try {
    const child = spawn('npm', [mode === 'dev' ? 'run' : 'start', ...(mode === 'dev' ? ['dev'] : [])], {
      cwd: path.join(__dirname, '..'),
      stdio: 'inherit',
      shell: true
    });
    
    child.on('close', (code) => {
      console.log(`\n📊 Application exited with code ${code}`);
    });
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down gracefully...');
      child.kill('SIGINT');
      process.exit(0);
    });
    
  } catch (error) {
    console.log('❌ Failed to start application:', error.message);
    process.exit(1);
  }
}

// Seed database
function seedDatabase() {
  console.log('🌱 Seeding database...');
  try {
    execSync('npm run seed', {
      cwd: path.join(__dirname, '..'),
      stdio: 'inherit'
    });
  } catch (error) {
    console.log('❌ Failed to seed database:', error.message);
    process.exit(1);
  }
}

// Run with Docker
function runWithDocker(mode = 'prod') {
  console.log(`🐳 Starting with Docker (${mode} mode)...\n`);
  
  const composeFile = mode === 'dev' ? 'docker-compose.dev.yml' : 'docker-compose.yml';
  const command = `docker-compose ${mode === 'dev' ? '-f docker-compose.dev.yml' : ''} up -d`;
  
  try {
    execSync(command, {
      cwd: path.join(__dirname, '..'),
      stdio: 'inherit'
    });
    
    console.log('\n✅ Docker containers started successfully!');
    console.log('\n🔗 Access Points:');
    console.log('   • Main App: http://localhost:5000');
    if (mode === 'dev') {
      console.log('   • MongoDB Express: http://localhost:8081');
    }
    
    console.log('\n📊 To seed the database:');
    console.log(`   docker-compose ${mode === 'dev' ? '-f docker-compose.dev.yml' : ''} exec app npm run seed`);
    
    console.log('\n📋 To view logs:');
    console.log(`   docker-compose ${mode === 'dev' ? '-f docker-compose.dev.yml' : ''} logs -f`);
    
  } catch (error) {
    console.log('❌ Failed to start Docker containers:', error.message);
    process.exit(1);
  }
}

// Display help
function showHelp() {
  console.log('📋 Quiz App Commands:\n');
  
  console.log('🔥 QUICK START:');
  console.log('   npm run quick-start    # Setup + Start in one command');
  console.log('   npm run app           # Start application (auto-setup MongoDB)');
  console.log('   npm run app dev       # Start in development mode\n');
  
  console.log('🐳 DOCKER COMMANDS:');
  console.log('   npm run app docker    # Start with Docker (production)');
  console.log('   npm run app docker-dev # Start with Docker (development)\n');
  
  console.log('🛠️  SETUP COMMANDS:');
  console.log('   npm run quick-setup   # Create .env and install dependencies');
  console.log('   npm run seed          # Seed database with sample data');
  console.log('   npm test              # Run API tests\n');
  
  console.log('📊 MANUAL COMMANDS:');
  console.log('   npm start             # Start application (requires MongoDB)');
  console.log('   npm run dev           # Development mode with auto-restart');
  console.log('   node scripts/run.js help # Show this help\n');
  
  console.log('🔗 After starting, visit: http://localhost:5000');
}

// Main function
async function main() {
  switch (command) {
    case 'help':
    case '--help':
    case '-h':
      showHelp();
      break;
      
    case 'start':
    case 'prod':
      checkEnvFile();
      checkDependencies();
      if (await startMongoDB()) {
        runApp('start');
      }
      break;
      
    case 'dev':
    case 'development':
      checkEnvFile();
      checkDependencies();
      if (await startMongoDB()) {
        runApp('dev');
      }
      break;
      
    case 'docker':
      runWithDocker('prod');
      break;
      
    case 'docker-dev':
      runWithDocker('dev');
      break;
      
    case 'seed':
      checkEnvFile();
      checkDependencies();
      seedDatabase();
      break;
      
    default:
      console.log(`❌ Unknown command: ${command}\n`);
      showHelp();
      process.exit(1);
  }
}

main();