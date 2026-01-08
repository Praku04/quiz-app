const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Sample quiz data
const quizData = [
  {
    id: 1,
    question: "What is the capital of France?",
    options: ["London", "Berlin", "Paris", "Madrid"],
    correct: 2
  },
  {
    id: 2,
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    correct: 1
  },
  {
    id: 3,
    question: "What is 2 + 2?",
    options: ["3", "4", "5", "6"],
    correct: 1
  },
  {
    id: 4,
    question: "Who painted the Mona Lisa?",
    options: ["Van Gogh", "Picasso", "Da Vinci", "Monet"],
    correct: 2
  },
  {
    id: 5,
    question: "What is the largest ocean on Earth?",
    options: ["Atlantic", "Indian", "Arctic", "Pacific"],
    correct: 3
  },
  {
    id: 6,
    question: "Which programming language is known as the 'language of the web'?",
    options: ["Python", "JavaScript", "Java", "C++"],
    correct: 1
  },
  {
    id: 7,
    question: "What does HTML stand for?",
    options: ["Hyper Text Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlink and Text Markup Language"],
    correct: 0
  },
  {
    id: 8,
    question: "Which year was the first iPhone released?",
    options: ["2006", "2007", "2008", "2009"],
    correct: 1
  },
  {
    id: 9,
    question: "What is the chemical symbol for gold?",
    options: ["Go", "Gd", "Au", "Ag"],
    correct: 2
  },
  {
    id: 10,
    question: "Which continent is the largest by land area?",
    options: ["Africa", "Asia", "North America", "Europe"],
    correct: 1
  }
];

// Routes
app.get('/api/quiz', (req, res) => {
  // Return questions without correct answers
  const questions = quizData.map(({ id, question, options }) => ({
    id,
    question,
    options
  }));
  res.json(questions);
});

app.post('/api/quiz/submit', (req, res) => {
  const { answers } = req.body;
  
  if (!answers || !Array.isArray(answers)) {
    return res.status(400).json({ error: 'Invalid answers format' });
  }

  let score = 0;
  const results = [];

  quizData.forEach(question => {
    const userAnswer = answers.find(a => a.id === question.id);
    const isCorrect = userAnswer && userAnswer.answer === question.correct;
    
    if (isCorrect) score++;
    
    results.push({
      id: question.id,
      question: question.question,
      userAnswer: userAnswer ? userAnswer.answer : null,
      correctAnswer: question.correct,
      isCorrect
    });
  });

  res.json({
    score,
    total: quizData.length,
    percentage: Math.round((score / quizData.length) * 100),
    results
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Quiz app running on port ${PORT}`);
});