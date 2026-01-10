// Global state
let currentUser = null;
let currentQuiz = null;
let quizzes = [];
let userAnswers = [];
let quizStartTime = null;

// API base URL
const API_BASE = window.location.origin + '/api';

// Initialize app
document.addEventListener('DOMContentLoaded', initializeApp);

async function initializeApp() {
    // Set up event listeners
    setupEventListeners();
    
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (token) {
        try {
            const response = await fetch(`${API_BASE}/auth/verify`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                currentUser = data.user;
                updateUIForLoggedInUser();
            } else {
                localStorage.removeItem('token');
            }
        } catch (error) {
            console.error('Token verification failed:', error);
            localStorage.removeItem('token');
        }
    }
    
    // Load initial data
    await loadQuizzes();
    showHome();
}

// Set up all event listeners
function setupEventListeners() {
    // Navigation buttons
    document.getElementById('home-btn')?.addEventListener('click', showHome);
    document.getElementById('create-btn')?.addEventListener('click', showCreateQuiz);
    
    // Quiz creation
    document.getElementById('add-question-btn')?.addEventListener('click', addQuestion);
    document.getElementById('cancel-quiz-btn')?.addEventListener('click', showHome);
    
    // Quiz taking
    document.getElementById('back-to-home-btn')?.addEventListener('click', showHome);
    document.getElementById('submit-btn')?.addEventListener('click', submitQuiz);
    
    // Results
    document.querySelector('.retake-quiz-btn')?.addEventListener('click', retakeQuiz);
    document.querySelector('.back-home-btn')?.addEventListener('click', showHome);
    
    // Form submission
    document.getElementById('create-quiz-form')?.addEventListener('submit', handleQuizCreation);
}

// Handle quiz creation form submission
async function handleQuizCreation(e) {
    e.preventDefault();
    
    if (!currentUser) {
        showAuthModal(true);
        return;
    }
    
    const formData = {
        title: document.getElementById('quiz-title').value,
        description: document.getElementById('quiz-description').value,
        category: document.getElementById('quiz-category').value,
        difficulty: document.getElementById('quiz-difficulty').value,
        questions: []
    };
    
    // Collect questions
    const questionItems = document.querySelectorAll('.question-item');
    
    for (const item of questionItems) {
        const questionText = item.querySelector('.question-input').value.trim();
        const explanation = item.querySelector('.explanation-input').value.trim();
        const options = [];
        const optionInputs = item.querySelectorAll('.option-text');
        
        // Collect non-empty options
        optionInputs.forEach(input => {
            if (input.value.trim()) {
                options.push(input.value.trim());
            }
        });
        
        if (options.length < 2) {
            showNotification('Each question must have at least 2 options', 'error');
            return;
        }
        
        // Get correct answer
        const correctRadio = item.querySelector('input[type="radio"]:checked');
        if (!correctRadio) {
            showNotification('Please select the correct answer for each question', 'error');
            return;
        }
        
        const correctAnswer = parseInt(correctRadio.value);
        if (correctAnswer >= options.length) {
            showNotification('Correct answer must be one of the provided options', 'error');
            return;
        }
        
        formData.questions.push({
            question: questionText,
            options,
            correctAnswer,
            explanation: explanation || undefined
        });
    }
    
    if (formData.questions.length === 0) {
        showNotification('Please add at least one question', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/quizzes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Quiz created successfully!', 'success');
            showHome();
            await loadQuizzes();
        } else {
            showNotification(data.error || 'Failed to create quiz', 'error');
        }
    } catch (error) {
        console.error('Error creating quiz:', error);
        showNotification('Network error creating quiz', 'error');
    }
}

// Authentication functions
async function showAuthModal(isLogin = true) {
    const modal = document.createElement('div');
    modal.className = 'auth-modal';
    modal.innerHTML = `
        <div class="auth-modal-content">
            <span class="close-modal">&times;</span>
            <h2>${isLogin ? 'Login' : 'Register'}</h2>
            <form id="auth-form">
                ${!isLogin ? `
                    <div class="form-group">
                        <input type="text" id="username" placeholder="Username" required>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <input type="text" id="firstName" placeholder="First Name">
                        </div>
                        <div class="form-group">
                            <input type="text" id="lastName" placeholder="Last Name">
                        </div>
                    </div>
                ` : ''}
                <div class="form-group">
                    <input type="email" id="email" placeholder="Email" required>
                </div>
                <div class="form-group">
                    <input type="password" id="password" placeholder="Password" required>
                </div>
                <button type="submit" class="auth-btn">${isLogin ? 'Login' : 'Register'}</button>
            </form>
            <p class="auth-switch">
                ${isLogin ? "Don't have an account?" : "Already have an account?"}
                <a href="#" class="auth-switch-link" data-login="${!isLogin}">${isLogin ? 'Register' : 'Login'}</a>
            </p>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Handle form submission
    document.getElementById('auth-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = {
            email: document.getElementById('email').value,
            password: document.getElementById('password').value
        };
        
        if (!isLogin) {
            formData.username = document.getElementById('username').value;
            formData.firstName = document.getElementById('firstName').value;
            formData.lastName = document.getElementById('lastName').value;
        }
        
        try {
            const response = await fetch(`${API_BASE}/auth/${isLogin ? 'login' : 'register'}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            
            const data = await response.json();
            
            if (response.ok) {
                localStorage.setItem('token', data.token);
                currentUser = data.user;
                updateUIForLoggedInUser();
                document.body.removeChild(modal);
                showNotification(`${isLogin ? 'Login' : 'Registration'} successful!`, 'success');
                await loadQuizzes(); // Reload quizzes to show user's private quizzes
            } else {
                showNotification(data.error || 'Authentication failed', 'error');
            }
        } catch (error) {
            console.error('Auth error:', error);
            showNotification('Network error. Please try again.', 'error');
        }
    });
    
    // Handle modal close
    modal.querySelector('.close-modal').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    // Handle auth switch link
    modal.querySelector('.auth-switch-link').addEventListener('click', (e) => {
        e.preventDefault();
        const shouldLogin = e.target.getAttribute('data-login') === 'true';
        document.body.removeChild(modal);
        showAuthModal(shouldLogin);
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

function logout() {
    localStorage.removeItem('token');
    currentUser = null;
    updateUIForLoggedOutUser();
    showHome();
    showNotification('Logged out successfully', 'success');
}

function updateUIForLoggedInUser() {
    const navButtons = document.querySelector('.nav-buttons');
    navButtons.innerHTML = `
        <button class="nav-btn active" id="home-btn-auth">Home</button>
        <button class="nav-btn" id="create-btn-auth">Create Quiz</button>
        <button class="nav-btn" id="my-quizzes-btn">My Quizzes</button>
        <button class="nav-btn" id="results-btn">My Results</button>
        <div class="user-menu">
            <span class="username">👋 ${currentUser.username}</span>
            <button class="logout-btn" id="logout-btn">Logout</button>
        </div>
    `;
    
    // Re-setup event listeners for new buttons
    document.getElementById('home-btn-auth')?.addEventListener('click', showHome);
    document.getElementById('create-btn-auth')?.addEventListener('click', showCreateQuiz);
    document.getElementById('my-quizzes-btn')?.addEventListener('click', showMyQuizzes);
    document.getElementById('results-btn')?.addEventListener('click', showMyResults);
    document.getElementById('logout-btn')?.addEventListener('click', logout);
}

function updateUIForLoggedOutUser() {
    const navButtons = document.querySelector('.nav-buttons');
    navButtons.innerHTML = `
        <button class="nav-btn active" id="home-btn-noauth">Home</button>
        <button class="nav-btn" id="login-btn">Login</button>
        <button class="nav-btn" id="register-btn">Register</button>
    `;
    
    // Re-setup event listeners for new buttons
    document.getElementById('home-btn-noauth')?.addEventListener('click', showHome);
    document.getElementById('login-btn')?.addEventListener('click', () => showAuthModal(true));
    document.getElementById('register-btn')?.addEventListener('click', () => showAuthModal(false));
}

// Navigation functions
function showHome() {
    hideAllPages();
    document.getElementById('home-page').style.display = 'block';
    setActiveNavButton('home-btn');
    loadQuizzes();
}

function showCreateQuiz() {
    if (!currentUser) {
        showAuthModal(true);
        return;
    }
    hideAllPages();
    document.getElementById('create-quiz-page').style.display = 'block';
    setActiveNavButton('create-btn');
    resetCreateQuizForm();
}

function showMyQuizzes() {
    if (!currentUser) {
        showAuthModal(true);
        return;
    }
    hideAllPages();
    loadMyQuizzes();
}

function showMyResults() {
    if (!currentUser) {
        showAuthModal(true);
        return;
    }
    hideAllPages();
    loadMyResults();
}

function hideAllPages() {
    document.getElementById('home-page').style.display = 'none';
    document.getElementById('create-quiz-page').style.display = 'none';
    document.getElementById('quiz-page').style.display = 'none';
    
    // Remove any dynamically created pages
    const dynamicPages = document.querySelectorAll('.dynamic-page');
    dynamicPages.forEach(page => page.remove());
}

function setActiveNavButton(activeId) {
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.getElementById(activeId);
    if (activeBtn) activeBtn.classList.add('active');
}

// Quiz loading and display functions
async function loadQuizzes() {
    try {
        const headers = {};
        if (currentUser) {
            headers['Authorization'] = `Bearer ${localStorage.getItem('token')}`;
        }
        
        const response = await fetch(`${API_BASE}/quizzes`, { headers });
        const data = await response.json();
        
        if (response.ok) {
            quizzes = data.quizzes;
            displayQuizzes();
            updateStats();
        } else {
            showNotification('Failed to load quizzes', 'error');
        }
    } catch (error) {
        console.error('Error loading quizzes:', error);
        showNotification('Network error loading quizzes', 'error');
    }
}

function displayQuizzes() {
    const quizGrid = document.getElementById('quiz-grid');
    
    if (quizzes.length === 0) {
        quizGrid.innerHTML = '<div class="no-quizzes">No quizzes available. Create one to get started!</div>';
        return;
    }
    
    quizGrid.innerHTML = quizzes.map(quiz => `
        <div class="quiz-card">
            <div class="quiz-meta">
                <span class="quiz-category">${quiz.category}</span>
                <span class="quiz-difficulty">${quiz.difficulty}</span>
            </div>
            <h3>${quiz.title}</h3>
            <p>${quiz.description}</p>
            <div class="quiz-stats">
                <span>📝 ${quiz.questions.length} questions</span>
                <span>👥 ${quiz.stats.timesPlayed} plays</span>
                <span>⭐ ${quiz.stats.averageRating.toFixed(1)}</span>
            </div>
            <div class="quiz-creator">
                By: ${quiz.creator.username}
            </div>
            <div class="quiz-actions">
                <button class="take-quiz-btn" data-quiz-id="${quiz._id}">Take Quiz</button>
                ${currentUser && quiz.creator._id === currentUser.id ? `
                    <button class="edit-quiz-btn" data-quiz-id="${quiz._id}">Edit</button>
                    <button class="delete-quiz-btn" data-quiz-id="${quiz._id}">Delete</button>
                ` : ''}
            </div>
        </div>
    `).join('');
    
    // Add event listeners to quiz action buttons
    document.querySelectorAll('.take-quiz-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const quizId = e.target.getAttribute('data-quiz-id');
            takeQuiz(quizId);
        });
    });
    
    document.querySelectorAll('.edit-quiz-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const quizId = e.target.getAttribute('data-quiz-id');
            editQuiz(quizId);
        });
    });
    
    document.querySelectorAll('.delete-quiz-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const quizId = e.target.getAttribute('data-quiz-id');
            deleteQuiz(quizId);
        });
    });
}

function updateStats() {
    const totalQuizzes = quizzes.length;
    const totalQuestions = quizzes.reduce((sum, quiz) => sum + quiz.questions.length, 0);
    
    document.getElementById('total-quizzes').textContent = totalQuizzes;
    document.getElementById('total-questions').textContent = totalQuestions;
}

// Quiz taking functions
async function takeQuiz(quizId) {
    try {
        const headers = {};
        if (currentUser) {
            headers['Authorization'] = `Bearer ${localStorage.getItem('token')}`;
        }
        
        const response = await fetch(`${API_BASE}/quizzes/${quizId}`, { headers });
        const data = await response.json();
        
        if (response.ok) {
            currentQuiz = data;
            showQuizPage();
            displayQuizQuestions();
            quizStartTime = Date.now();
        } else {
            showNotification(data.error || 'Failed to load quiz', 'error');
        }
    } catch (error) {
        console.error('Error loading quiz:', error);
        showNotification('Network error loading quiz', 'error');
    }
}

function showQuizPage() {
    hideAllPages();
    document.getElementById('quiz-page').style.display = 'block';
    
    document.getElementById('quiz-title-display').textContent = currentQuiz.title;
    document.getElementById('quiz-description-display').textContent = currentQuiz.description;
}

function displayQuizQuestions() {
    const container = document.getElementById('question-container');
    const loadingDiv = document.getElementById('quiz-loading');
    const quizDiv = document.getElementById('quiz');
    
    loadingDiv.style.display = 'none';
    quizDiv.style.display = 'block';
    
    container.innerHTML = currentQuiz.questions.map((question, index) => `
        <div class="question">
            <h3>Question ${index + 1}: ${question.question}</h3>
            <div class="options">
                ${question.options.map((option, optionIndex) => `
                    <div class="option">
                        <input type="radio" 
                               id="q${question._id}_${optionIndex}" 
                               name="question_${question._id}" 
                               value="${optionIndex}">
                        <label for="q${question._id}_${optionIndex}">${option}</label>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

async function submitQuiz() {
    if (!currentUser) {
        showAuthModal(true);
        return;
    }
    
    // Collect answers
    userAnswers = [];
    
    currentQuiz.questions.forEach(question => {
        const selectedOption = document.querySelector(`input[name="question_${question._id}"]:checked`);
        if (selectedOption) {
            userAnswers.push({
                questionId: question._id,
                selectedAnswer: parseInt(selectedOption.value)
            });
        }
    });
    
    // Check if all questions are answered
    if (userAnswers.length !== currentQuiz.questions.length) {
        showNotification('Please answer all questions before submitting.', 'warning');
        return;
    }
    
    const timeSpent = Math.floor((Date.now() - quizStartTime) / 1000);
    
    // Disable submit button
    const submitBtn = document.getElementById('submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    
    try {
        const response = await fetch(`${API_BASE}/quizzes/${currentQuiz._id}/submit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ answers: userAnswers, timeSpent })
        });
        
        const results = await response.json();
        
        if (response.ok) {
            displayResults(results);
        } else {
            showNotification(results.error || 'Failed to submit quiz', 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Quiz';
        }
    } catch (error) {
        console.error('Error submitting quiz:', error);
        showNotification('Network error submitting quiz', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Quiz';
    }
}

function displayResults(results) {
    const quizDiv = document.getElementById('quiz');
    const resultsDiv = document.getElementById('results');
    const scoreDiv = document.getElementById('score');
    const detailedResultsDiv = document.getElementById('detailed-results');
    
    quizDiv.style.display = 'none';
    resultsDiv.style.display = 'block';
    
    // Display score
    const scoreClass = results.percentage >= 80 ? 'score-excellent' : 
                      results.percentage >= 60 ? 'score-good' : 'score-poor';
    
    scoreDiv.innerHTML = `
        <div class="${scoreClass}">
            You scored ${results.score} out of ${results.totalQuestions} (${results.percentage}%)
        </div>
        <div class="time-spent">
            Time spent: ${Math.floor(results.timeSpent / 60)}:${(results.timeSpent % 60).toString().padStart(2, '0')}
        </div>
    `;
    
    // Display detailed results
    detailedResultsDiv.innerHTML = results.results.map((result, index) => {
        const userAnswerText = result.selectedAnswer !== null ? 
            result.options[result.selectedAnswer] : 'No answer';
        const correctAnswerText = result.options[result.correctAnswer];
        
        return `
            <div class="result-item ${result.isCorrect ? 'result-correct' : 'result-incorrect'}">
                <h4>Question ${index + 1}: ${result.question}</h4>
                <p><strong>Your answer:</strong> ${userAnswerText}</p>
                <p><strong>Correct answer:</strong> ${correctAnswerText}</p>
                <p><strong>Result:</strong> ${result.isCorrect ? '✓ Correct' : '✗ Incorrect'}</p>
                ${result.explanation ? `<p class="explanation"><strong>Explanation:</strong> ${result.explanation}</p>` : ''}
            </div>
        `;
    }).join('');
}

function retakeQuiz() {
    const quizDiv = document.getElementById('quiz');
    const resultsDiv = document.getElementById('results');
    const submitBtn = document.getElementById('submit-btn');
    
    // Reset UI
    resultsDiv.style.display = 'none';
    quizDiv.style.display = 'block';
    
    // Reset submit button
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Quiz';
    
    // Clear all radio buttons
    document.querySelectorAll('input[type="radio"]').forEach(radio => {
        radio.checked = false;
    });
    
    // Reset answers array and timer
    userAnswers = [];
    quizStartTime = Date.now();
}

// Quiz creation functions
function resetCreateQuizForm() {
    document.getElementById('create-quiz-form').reset();
    document.getElementById('questions-container').innerHTML = '';
    addQuestion(); // Add first question
}

let questionCounter = 0;

function addQuestion() {
    questionCounter++;
    const container = document.getElementById('questions-container');
    
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question-item';
    questionDiv.innerHTML = `
        <div class="question-header">
            <span class="question-number">Question ${questionCounter}</span>
            <button type="button" class="remove-question-btn" data-action="removeQuestion">Remove</button>
        </div>
        <div class="form-group">
            <label>Question *</label>
            <input type="text" class="question-input" required placeholder="Enter your question">
        </div>
        <div class="form-group">
            <label>Explanation (optional)</label>
            <textarea class="explanation-input" placeholder="Explain the correct answer"></textarea>
        </div>
        <div class="options-container">
            <label>Options *</label>
            <div class="option-input">
                <input type="radio" name="correct_${questionCounter}" value="0" required>
                <input type="text" class="option-text" required placeholder="Option 1">
            </div>
            <div class="option-input">
                <input type="radio" name="correct_${questionCounter}" value="1" required>
                <input type="text" class="option-text" required placeholder="Option 2">
            </div>
            <div class="option-input">
                <input type="radio" name="correct_${questionCounter}" value="2">
                <input type="text" class="option-text" placeholder="Option 3 (optional)">
            </div>
            <div class="option-input">
                <input type="radio" name="correct_${questionCounter}" value="3">
                <input type="text" class="option-text" placeholder="Option 4 (optional)">
            </div>
        </div>
    `;
    
    container.appendChild(questionDiv);
    
    // Add event listener to the remove button
    questionDiv.querySelector('.remove-question-btn').addEventListener('click', function() {
        removeQuestion(this);
    });
}

function removeQuestion(button) {
    const questionItem = button.closest('.question-item');
    questionItem.remove();
    
    // Renumber questions
    const questions = document.querySelectorAll('.question-item');
    questions.forEach((question, index) => {
        question.querySelector('.question-number').textContent = `Question ${index + 1}`;
    });
}

// Handle quiz creation form submission - moved to setupEventListeners

// Utility functions
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 5000);
    
    // Allow manual close
    notification.addEventListener('click', () => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    });
}

// Placeholder functions for additional features
async function loadMyQuizzes() {
    // Implementation for showing user's created quizzes
    showNotification('My Quizzes feature coming soon!', 'info');
}

async function loadMyResults() {
    // Implementation for showing user's quiz results
    showNotification('My Results feature coming soon!', 'info');
}

async function editQuiz(quizId) {
    showNotification('Edit Quiz feature coming soon!', 'info');
}

async function deleteQuiz(quizId) {
    if (confirm('Are you sure you want to delete this quiz?')) {
        try {
            const response = await fetch(`${API_BASE}/quizzes/${quizId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            
            if (response.ok) {
                showNotification('Quiz deleted successfully', 'success');
                await loadQuizzes();
            } else {
                const data = await response.json();
                showNotification(data.error || 'Failed to delete quiz', 'error');
            }
        } catch (error) {
            console.error('Error deleting quiz:', error);
            showNotification('Network error deleting quiz', 'error');
        }
    }
}