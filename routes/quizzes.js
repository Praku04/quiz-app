const express = require('express');
const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const User = require('../models/User');
const { auth, optionalAuth } = require('../middleware/auth');
const { 
  validateQuizCreation, 
  validateQuizSubmission, 
  validateObjectId, 
  validatePagination,
  validateRating 
} = require('../middleware/validation');

const router = express.Router();

// Get all quizzes with pagination and filtering
router.get('/', validatePagination, optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const filter = { isPublic: true };
    
    // Add filters
    if (req.query.category) {
      filter.category = req.query.category;
    }
    
    if (req.query.difficulty) {
      filter.difficulty = req.query.difficulty;
    }
    
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { tags: { $in: [new RegExp(req.query.search, 'i')] } }
      ];
    }
    
    // If user is authenticated, also show their private quizzes
    if (req.user) {
      filter.$or = [
        { isPublic: true },
        { creator: req.user._id }
      ];
    }
    
    const quizzes = await Quiz.find(filter)
      .populate('creator', 'username profile.firstName profile.lastName')
      .select('-questions.correctAnswer -questions.explanation')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Quiz.countDocuments(filter);
    
    res.json({
      quizzes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get quizzes error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get quiz by ID (for taking)
router.get('/:id', validateObjectId('id'), optionalAuth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('creator', 'username profile.firstName profile.lastName');
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    // Check if user can access this quiz
    if (!quiz.isPublic && (!req.user || !quiz.creator.equals(req.user._id))) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Return quiz without correct answers for taking
    const quizForTaking = {
      _id: quiz._id,
      title: quiz.title,
      description: quiz.description,
      category: quiz.category,
      difficulty: quiz.difficulty,
      creator: quiz.creator,
      stats: quiz.stats,
      questions: quiz.questions.map(q => ({
        _id: q._id,
        question: q.question,
        options: q.options
      }))
    };
    
    res.json(quizForTaking);
  } catch (error) {
    console.error('Get quiz error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get quiz with answers (for creator/admin)
router.get('/:id/full', validateObjectId('id'), auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('creator', 'username profile.firstName profile.lastName');
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    // Check if user can access full quiz data
    if (!quiz.creator.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json(quiz);
  } catch (error) {
    console.error('Get full quiz error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new quiz
router.post('/', auth, validateQuizCreation, async (req, res) => {
  try {
    const { title, description, category, difficulty, questions, isPublic, tags } = req.body;
    
    const quiz = new Quiz({
      title,
      description,
      category,
      difficulty,
      questions,
      creator: req.user._id,
      isPublic: isPublic !== undefined ? isPublic : true,
      tags: tags || []
    });
    
    await quiz.save();
    
    // Update user stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { 'stats.quizzesCreated': 1 }
    });
    
    await quiz.populate('creator', 'username profile.firstName profile.lastName');
    
    res.status(201).json({
      message: 'Quiz created successfully',
      quiz
    });
  } catch (error) {
    console.error('Create quiz error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update quiz
router.put('/:id', validateObjectId('id'), auth, validateQuizCreation, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    // Check if user can update this quiz
    if (!quiz.creator.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const { title, description, category, difficulty, questions, isPublic, tags } = req.body;
    
    quiz.title = title;
    quiz.description = description;
    quiz.category = category;
    quiz.difficulty = difficulty;
    quiz.questions = questions;
    quiz.isPublic = isPublic !== undefined ? isPublic : quiz.isPublic;
    quiz.tags = tags || quiz.tags;
    
    await quiz.save();
    await quiz.populate('creator', 'username profile.firstName profile.lastName');
    
    res.json({
      message: 'Quiz updated successfully',
      quiz
    });
  } catch (error) {
    console.error('Update quiz error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete quiz
router.delete('/:id', validateObjectId('id'), auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    // Check if user can delete this quiz
    if (!quiz.creator.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    await Quiz.findByIdAndDelete(req.params.id);
    
    // Delete associated quiz results
    await QuizResult.deleteMany({ quiz: req.params.id });
    
    // Update user stats
    await User.findByIdAndUpdate(quiz.creator, {
      $inc: { 'stats.quizzesCreated': -1 }
    });
    
    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Submit quiz answers
router.post('/:id/submit', validateObjectId('id'), auth, validateQuizSubmission, async (req, res) => {
  try {
    const { answers, timeSpent } = req.body;
    
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    // Check if user can access this quiz
    if (!quiz.isPublic && !quiz.creator.equals(req.user._id)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Calculate score
    let score = 0;
    const results = [];
    
    for (const question of quiz.questions) {
      const userAnswer = answers.find(a => a.questionId.toString() === question._id.toString());
      const isCorrect = userAnswer && userAnswer.selectedAnswer === question.correctAnswer;
      
      if (isCorrect) score++;
      
      results.push({
        questionId: question._id,
        question: question.question,
        options: question.options,
        selectedAnswer: userAnswer ? userAnswer.selectedAnswer : null,
        correctAnswer: question.correctAnswer,
        isCorrect,
        explanation: question.explanation
      });
    }
    
    const percentage = Math.round((score / quiz.questions.length) * 100);
    
    // Save quiz result
    const quizResult = new QuizResult({
      quiz: quiz._id,
      user: req.user._id,
      answers: answers.map(a => ({
        questionId: a.questionId,
        selectedAnswer: a.selectedAnswer,
        isCorrect: quiz.questions.find(q => q._id.toString() === a.questionId.toString())?.correctAnswer === a.selectedAnswer,
        timeSpent: a.timeSpent || 0
      })),
      score,
      totalQuestions: quiz.questions.length,
      percentage,
      timeSpent
    });
    
    await quizResult.save();
    
    // Update quiz stats
    quiz.updateStats({ score, total: quiz.questions.length });
    await quiz.save();
    
    // Update user stats
    const user = await User.findById(req.user._id);
    user.updateStats({ score, total: quiz.questions.length });
    await user.save();
    
    res.json({
      score,
      totalQuestions: quiz.questions.length,
      percentage,
      timeSpent,
      results,
      resultId: quizResult._id
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Rate quiz
router.post('/:id/rate', validateObjectId('id'), auth, validateRating, async (req, res) => {
  try {
    const { rating } = req.body;
    
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    quiz.addRating(req.user._id, rating);
    await quiz.save();
    
    res.json({
      message: 'Rating added successfully',
      averageRating: quiz.stats.averageRating
    });
  } catch (error) {
    console.error('Rate quiz error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's quizzes
router.get('/user/my-quizzes', auth, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const quizzes = await Quiz.find({ creator: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Quiz.countDocuments({ creator: req.user._id });
    
    res.json({
      quizzes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get user quizzes error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;