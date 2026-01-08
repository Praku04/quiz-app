require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Quiz = require('../models/Quiz');
const connectDB = require('../config/database');

const sampleUsers = [
  {
    username: 'admin',
    email: 'admin@quizapp.com',
    password: 'Admin123!',
    role: 'admin',
    profile: {
      firstName: 'Admin',
      lastName: 'User'
    }
  },
  {
    username: 'johndoe',
    email: 'john@example.com',
    password: 'Password123!',
    profile: {
      firstName: 'John',
      lastName: 'Doe'
    }
  },
  {
    username: 'janedoe',
    email: 'jane@example.com',
    password: 'Password123!',
    profile: {
      firstName: 'Jane',
      lastName: 'Doe'
    }
  }
];

const sampleQuizzes = [
  {
    title: "General Knowledge Quiz",
    description: "Test your general knowledge with this comprehensive quiz covering various topics.",
    category: "General",
    difficulty: "Medium",
    questions: [
      {
        question: "What is the capital of France?",
        options: ["London", "Berlin", "Paris", "Madrid"],
        correctAnswer: 2,
        explanation: "Paris is the capital and most populous city of France."
      },
      {
        question: "Which planet is known as the Red Planet?",
        options: ["Venus", "Mars", "Jupiter", "Saturn"],
        correctAnswer: 1,
        explanation: "Mars is called the Red Planet due to its reddish appearance caused by iron oxide on its surface."
      },
      {
        question: "Who painted the Mona Lisa?",
        options: ["Van Gogh", "Picasso", "Leonardo da Vinci", "Monet"],
        correctAnswer: 2,
        explanation: "The Mona Lisa was painted by Leonardo da Vinci between 1503 and 1519."
      },
      {
        question: "What is the largest ocean on Earth?",
        options: ["Atlantic", "Indian", "Arctic", "Pacific"],
        correctAnswer: 3,
        explanation: "The Pacific Ocean is the largest and deepest ocean on Earth."
      },
      {
        question: "Which continent is the largest by land area?",
        options: ["Africa", "Asia", "North America", "Europe"],
        correctAnswer: 1,
        explanation: "Asia is the largest continent by both land area and population."
      }
    ],
    tags: ["general", "knowledge", "mixed"],
    isPublic: true
  },
  {
    title: "JavaScript Fundamentals",
    description: "Test your knowledge of JavaScript programming concepts and syntax.",
    category: "Technology",
    difficulty: "Medium",
    questions: [
      {
        question: "Which of the following is NOT a JavaScript data type?",
        options: ["String", "Boolean", "Float", "Undefined"],
        correctAnswer: 2,
        explanation: "JavaScript doesn't have a specific 'Float' data type. Numbers in JavaScript are all floating-point."
      },
      {
        question: "What does '===' operator do in JavaScript?",
        options: ["Assignment", "Equality without type checking", "Strict equality with type checking", "Not equal"],
        correctAnswer: 2,
        explanation: "The '===' operator checks for strict equality, comparing both value and type."
      },
      {
        question: "Which method is used to add an element to the end of an array?",
        options: ["push()", "pop()", "shift()", "unshift()"],
        correctAnswer: 0,
        explanation: "The push() method adds one or more elements to the end of an array."
      },
      {
        question: "What is the correct way to declare a variable in modern JavaScript?",
        options: ["var name", "let name", "const name", "Both let and const"],
        correctAnswer: 3,
        explanation: "Both 'let' and 'const' are modern ways to declare variables, with 'const' for constants and 'let' for variables."
      }
    ],
    tags: ["javascript", "programming", "web development"],
    isPublic: true
  },
  {
    title: "World History Quiz",
    description: "Explore major events and figures from world history.",
    category: "History",
    difficulty: "Hard",
    questions: [
      {
        question: "In which year did World War II end?",
        options: ["1944", "1945", "1946", "1947"],
        correctAnswer: 1,
        explanation: "World War II ended in 1945 with the surrender of Japan in September."
      },
      {
        question: "Who was the first person to walk on the moon?",
        options: ["Buzz Aldrin", "Neil Armstrong", "John Glenn", "Alan Shepard"],
        correctAnswer: 1,
        explanation: "Neil Armstrong was the first person to walk on the moon on July 20, 1969."
      },
      {
        question: "The ancient city of Carthage was located in present-day:",
        options: ["Libya", "Tunisia", "Algeria", "Morocco"],
        correctAnswer: 1,
        explanation: "Carthage was located in present-day Tunisia, near modern Tunis."
      }
    ],
    tags: ["history", "world war", "ancient"],
    isPublic: true
  },
  {
    title: "Basic Mathematics",
    description: "Test your fundamental math skills with this beginner-friendly quiz.",
    category: "Mathematics",
    difficulty: "Easy",
    questions: [
      {
        question: "What is 15 + 27?",
        options: ["41", "42", "43", "44"],
        correctAnswer: 1,
        explanation: "15 + 27 = 42"
      },
      {
        question: "What is 8 × 7?",
        options: ["54", "55", "56", "57"],
        correctAnswer: 2,
        explanation: "8 × 7 = 56"
      },
      {
        question: "What is the square root of 64?",
        options: ["6", "7", "8", "9"],
        correctAnswer: 2,
        explanation: "The square root of 64 is 8, because 8 × 8 = 64"
      },
      {
        question: "What is 100 ÷ 4?",
        options: ["20", "25", "30", "35"],
        correctAnswer: 1,
        explanation: "100 ÷ 4 = 25"
      }
    ],
    tags: ["math", "arithmetic", "basic"],
    isPublic: true
  }
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to database
    await connectDB();
    
    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await User.deleteMany({});
    await Quiz.deleteMany({});
    
    // Create users
    console.log('👥 Creating users...');
    const createdUsers = [];
    
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      console.log(`✅ Created user: ${user.username}`);
    }
    
    // Create quizzes
    console.log('📝 Creating quizzes...');
    for (let i = 0; i < sampleQuizzes.length; i++) {
      const quizData = {
        ...sampleQuizzes[i],
        creator: createdUsers[i % createdUsers.length]._id
      };
      
      const quiz = new Quiz(quizData);
      await quiz.save();
      console.log(`✅ Created quiz: ${quiz.title}`);
      
      // Update user stats
      await User.findByIdAndUpdate(quiz.creator, {
        $inc: { 'stats.quizzesCreated': 1 }
      });
    }
    
    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Users created: ${createdUsers.length}`);
    console.log(`   Quizzes created: ${sampleQuizzes.length}`);
    console.log('\n🔐 Default login credentials:');
    console.log('   Admin: admin@quizapp.com / Admin123!');
    console.log('   User: john@example.com / Password123!');
    console.log('   User: jane@example.com / Password123!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;