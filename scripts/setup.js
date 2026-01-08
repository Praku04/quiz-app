#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Quiz App Setup Script\n');

// Check if .env file exists
const envPath = path.join(__dirname, '..', '.env');
const envExamplePath = path.join(__dirname, '..', '.env.example');

if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env file from .env.example...');
  try {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ .env file created successfully');
  } catch (error) {
    console.log('❌ Failed to create .env file:', error.message);
    process.exit(1);
  }
} else {
  console.log('✅ .env file already exists');
}

// Check if node_modules exists
const nodeModulesPath = path.join(__dirname, '..', 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('\n📦 Installing dependencies...');
  try {
    execSync('npm install', { 
      cwd: path.join(__dirname, '..'),
      stdio: 'inherit' 
    });
    console.log('✅ Dependencies installed successfully');
  } catch (error) {
    console.log('❌ Failed to install dependencies:', error.message);
    process.exit(1);
  }
} else {
  console.log('✅ Dependencies already installed');
}

// Check if MongoDB is available
console.log('\n🔍 Checking MongoDB connection...');
try {
  // Try to connect to MongoDB
  const mongoose = require('mongoose');
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/quizapp';
  
  mongoose.connect(mongoUri, { 
    useNewUrlParser: true, 
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000 
  });
  
  mongoose.connection.on('connected', () => {
    console.log('✅ MongoDB connection successful');
    mongoose.connection.close();
    
    // Ask if user wants to seed the database
    console.log('\n🌱 Would you like to seed the database with sample data?');
    console.log('This will create sample users and quizzes for testing.');
    console.log('Run: npm run seed');
    
    console.log('\n🎉 Setup completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Start MongoDB (if not running): mongod');
    console.log('2. Seed database (optional): npm run seed');
    console.log('3. Start the application: npm start');
    console.log('4. Open browser: http://localhost:5000');
    console.log('\n🐳 Or use Docker:');
    console.log('1. docker-compose up -d');
    console.log('2. docker-compose exec app npm run seed');
    
    process.exit(0);
  });
  
  mongoose.connection.on('error', (error) => {
    console.log('❌ MongoDB connection failed:', error.message);
    console.log('\n💡 MongoDB Setup Options:');
    console.log('1. Install MongoDB locally: https://docs.mongodb.com/manual/installation/');
    console.log('2. Use MongoDB Atlas (cloud): https://www.mongodb.com/atlas');
    console.log('3. Use Docker: docker run -d -p 27017:27017 mongo:7.0');
    console.log('4. Update MONGODB_URI in .env file');
    
    mongoose.connection.close();
    process.exit(1);
  });
  
} catch (error) {
  console.log('❌ MongoDB check failed:', error.message);
  console.log('Make sure MongoDB is installed and running');
  process.exit(1);
}