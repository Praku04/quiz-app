// MongoDB initialization script
// This script runs when the MongoDB container starts for the first time

// Switch to the quiz app database
db = db.getSiblingDB('quizapp');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['username', 'email', 'password'],
      properties: {
        username: {
          bsonType: 'string',
          minLength: 3,
          maxLength: 30,
          description: 'Username must be a string between 3-30 characters'
        },
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
          description: 'Email must be a valid email address'
        },
        password: {
          bsonType: 'string',
          minLength: 6,
          description: 'Password must be at least 6 characters'
        },
        role: {
          bsonType: 'string',
          enum: ['user', 'admin'],
          description: 'Role must be either user or admin'
        }
      }
    }
  }
});

db.createCollection('quizzes', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['title', 'description', 'category', 'difficulty', 'questions', 'creator'],
      properties: {
        title: {
          bsonType: 'string',
          minLength: 3,
          maxLength: 100,
          description: 'Title must be a string between 3-100 characters'
        },
        description: {
          bsonType: 'string',
          minLength: 10,
          maxLength: 500,
          description: 'Description must be a string between 10-500 characters'
        },
        category: {
          bsonType: 'string',
          enum: ['General', 'Science', 'History', 'Sports', 'Technology', 'Arts', 'Mathematics', 'Geography'],
          description: 'Category must be one of the predefined values'
        },
        difficulty: {
          bsonType: 'string',
          enum: ['Easy', 'Medium', 'Hard'],
          description: 'Difficulty must be Easy, Medium, or Hard'
        },
        questions: {
          bsonType: 'array',
          minItems: 1,
          maxItems: 50,
          description: 'Questions array must contain 1-50 items'
        }
      }
    }
  }
});

db.createCollection('quizresults');

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true });
db.users.createIndex({ createdAt: -1 });

db.quizzes.createIndex({ creator: 1 });
db.quizzes.createIndex({ category: 1 });
db.quizzes.createIndex({ difficulty: 1 });
db.quizzes.createIndex({ isPublic: 1 });
db.quizzes.createIndex({ createdAt: -1 });
db.quizzes.createIndex({ 'stats.averageRating': -1 });
db.quizzes.createIndex({ 'stats.timesPlayed': -1 });

db.quizresults.createIndex({ user: 1, quiz: 1 });
db.quizresults.createIndex({ quiz: 1, score: -1 });
db.quizresults.createIndex({ user: 1, completedAt: -1 });
db.quizresults.createIndex({ completedAt: -1 });

print('MongoDB initialization completed successfully!');
print('Created collections: users, quizzes, quizresults');
print('Created indexes for optimal performance');