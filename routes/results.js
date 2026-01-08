const express = require('express');
const QuizResult = require('../models/QuizResult');
const Quiz = require('../models/Quiz');
const { auth } = require('../middleware/auth');
const { validateObjectId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// Get user's quiz results
router.get('/my-results', auth, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const results = await QuizResult.find({ user: req.user._id })
      .populate('quiz', 'title category difficulty')
      .sort({ completedAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await QuizResult.countDocuments({ user: req.user._id });
    
    res.json({
      results,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get user results error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get specific quiz result
router.get('/:id', validateObjectId('id'), auth, async (req, res) => {
  try {
    const result = await QuizResult.findById(req.params.id)
      .populate('quiz', 'title description category difficulty questions')
      .populate('user', 'username profile.firstName profile.lastName');
    
    if (!result) {
      return res.status(404).json({ error: 'Result not found' });
    }
    
    // Check if user can access this result
    if (!result.user._id.equals(req.user._id) && req.user.role !== 'admin') {
      // Allow quiz creator to see results
      const quiz = await Quiz.findById(result.quiz._id);
      if (!quiz || !quiz.creator.equals(req.user._id)) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }
    
    res.json(result);
  } catch (error) {
    console.error('Get result error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get quiz leaderboard
router.get('/quiz/:quizId/leaderboard', validateObjectId('quizId'), async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    const leaderboard = await QuizResult.find({ quiz: req.params.quizId })
      .populate('user', 'username profile.firstName profile.lastName')
      .sort({ score: -1, timeSpent: 1 })
      .limit(limit)
      .select('user score percentage timeSpent completedAt');
    
    res.json(leaderboard);
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get quiz statistics (for quiz creator)
router.get('/quiz/:quizId/stats', validateObjectId('quizId'), auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }
    
    // Check if user can access stats
    if (!quiz.creator.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const results = await QuizResult.find({ quiz: req.params.quizId });
    
    if (results.length === 0) {
      return res.json({
        totalAttempts: 0,
        averageScore: 0,
        averagePercentage: 0,
        averageTime: 0,
        scoreDistribution: [],
        questionStats: []
      });
    }
    
    // Calculate statistics
    const totalAttempts = results.length;
    const totalScore = results.reduce((sum, r) => sum + r.score, 0);
    const totalPercentage = results.reduce((sum, r) => sum + r.percentage, 0);
    const totalTime = results.reduce((sum, r) => sum + r.timeSpent, 0);
    
    const averageScore = totalScore / totalAttempts;
    const averagePercentage = totalPercentage / totalAttempts;
    const averageTime = totalTime / totalAttempts;
    
    // Score distribution
    const scoreRanges = [
      { range: '0-20%', count: 0 },
      { range: '21-40%', count: 0 },
      { range: '41-60%', count: 0 },
      { range: '61-80%', count: 0 },
      { range: '81-100%', count: 0 }
    ];
    
    results.forEach(result => {
      if (result.percentage <= 20) scoreRanges[0].count++;
      else if (result.percentage <= 40) scoreRanges[1].count++;
      else if (result.percentage <= 60) scoreRanges[2].count++;
      else if (result.percentage <= 80) scoreRanges[3].count++;
      else scoreRanges[4].count++;
    });
    
    // Question-wise statistics
    const questionStats = quiz.questions.map((question, index) => {
      const correctAnswers = results.reduce((count, result) => {
        const answer = result.answers.find(a => a.questionId.toString() === question._id.toString());
        return count + (answer && answer.isCorrect ? 1 : 0);
      }, 0);
      
      return {
        questionIndex: index + 1,
        question: question.question,
        correctAnswers,
        totalAnswers: totalAttempts,
        correctPercentage: Math.round((correctAnswers / totalAttempts) * 100)
      };
    });
    
    res.json({
      totalAttempts,
      averageScore: Math.round(averageScore * 100) / 100,
      averagePercentage: Math.round(averagePercentage * 100) / 100,
      averageTime: Math.round(averageTime),
      scoreDistribution: scoreRanges,
      questionStats
    });
  } catch (error) {
    console.error('Get quiz stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete quiz result (user can delete their own results)
router.delete('/:id', validateObjectId('id'), auth, async (req, res) => {
  try {
    const result = await QuizResult.findById(req.params.id);
    
    if (!result) {
      return res.status(404).json({ error: 'Result not found' });
    }
    
    // Check if user can delete this result
    if (!result.user.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    await QuizResult.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Result deleted successfully' });
  } catch (error) {
    console.error('Delete result error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;