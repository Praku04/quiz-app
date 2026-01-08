const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
    trim: true
  },
  options: [{
    type: String,
    required: true,
    trim: true
  }],
  correctAnswer: {
    type: Number,
    required: true,
    min: 0,
    max: 3
  },
  explanation: {
    type: String,
    trim: true
  }
});

const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  category: {
    type: String,
    required: true,
    enum: ['General', 'Science', 'History', 'Sports', 'Technology', 'Arts', 'Mathematics', 'Geography']
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['Easy', 'Medium', 'Hard']
  },
  questions: [questionSchema],
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  tags: [String],
  stats: {
    timesPlayed: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    totalScore: { type: Number, default: 0 },
    ratings: [{
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      rating: { type: Number, min: 1, max: 5 },
      createdAt: { type: Date, default: Date.now }
    }],
    averageRating: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Validate questions array
quizSchema.pre('save', function(next) {
  if (this.questions.length < 1) {
    return next(new Error('Quiz must have at least 1 question'));
  }
  
  if (this.questions.length > 50) {
    return next(new Error('Quiz cannot have more than 50 questions'));
  }
  
  // Validate each question has 2-4 options
  for (let question of this.questions) {
    if (question.options.length < 2 || question.options.length > 4) {
      return next(new Error('Each question must have 2-4 options'));
    }
    
    if (question.correctAnswer >= question.options.length) {
      return next(new Error('Correct answer index is invalid'));
    }
  }
  
  next();
});

// Update quiz stats
quizSchema.methods.updateStats = function(scoreData) {
  this.stats.timesPlayed += 1;
  this.stats.totalScore += scoreData.score;
  this.stats.averageScore = Math.round((this.stats.totalScore / this.stats.timesPlayed) * 100) / 100;
};

// Add rating
quizSchema.methods.addRating = function(userId, rating) {
  // Remove existing rating from this user
  this.stats.ratings = this.stats.ratings.filter(r => !r.user.equals(userId));
  
  // Add new rating
  this.stats.ratings.push({ user: userId, rating });
  
  // Calculate average rating
  const totalRating = this.stats.ratings.reduce((sum, r) => sum + r.rating, 0);
  this.stats.averageRating = Math.round((totalRating / this.stats.ratings.length) * 10) / 10;
};

module.exports = mongoose.model('Quiz', quizSchema);