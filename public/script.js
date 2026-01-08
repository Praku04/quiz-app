let quizData = [];
let userAnswers = [];

// Load quiz when page loads
document.addEventListener('DOMContentLoaded', loadQuiz);

async function loadQuiz() {
    try {
        const response = await fetch('/api/quiz');
        quizData = await response.json();
        displayQuiz();
    } catch (error) {
        console.error('Error loading quiz:', error);
        document.getElementById('loading').textContent = 'Error loading quiz. Please refresh the page.';
    }
}

function displayQuiz() {
    const quizContainer = document.getElementById('question-container');
    const loadingDiv = document.getElementById('loading');
    const quizDiv = document.getElementById('quiz');
    
    loadingDiv.style.display = 'none';
    quizDiv.style.display = 'block';
    
    quizContainer.innerHTML = '';
    
    quizData.forEach((question, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'question';
        
        questionDiv.innerHTML = `
            <h3>Question ${index + 1}: ${question.question}</h3>
            <div class="options">
                ${question.options.map((option, optionIndex) => `
                    <div class="option">
                        <input type="radio" 
                               id="q${question.id}_${optionIndex}" 
                               name="question_${question.id}" 
                               value="${optionIndex}">
                        <label for="q${question.id}_${optionIndex}">${option}</label>
                    </div>
                `).join('')}
            </div>
        `;
        
        quizContainer.appendChild(questionDiv);
    });
}

async function submitQuiz() {
    // Collect answers
    userAnswers = [];
    
    quizData.forEach(question => {
        const selectedOption = document.querySelector(`input[name="question_${question.id}"]:checked`);
        if (selectedOption) {
            userAnswers.push({
                id: question.id,
                answer: parseInt(selectedOption.value)
            });
        }
    });
    
    // Check if all questions are answered
    if (userAnswers.length !== quizData.length) {
        alert('Please answer all questions before submitting.');
        return;
    }
    
    // Disable submit button
    const submitBtn = document.getElementById('submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    
    try {
        const response = await fetch('/api/quiz/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ answers: userAnswers })
        });
        
        const results = await response.json();
        displayResults(results);
    } catch (error) {
        console.error('Error submitting quiz:', error);
        alert('Error submitting quiz. Please try again.');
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
            You scored ${results.score} out of ${results.total} (${results.percentage}%)
        </div>
    `;
    
    // Display detailed results
    detailedResultsDiv.innerHTML = '';
    
    results.results.forEach((result, index) => {
        const resultDiv = document.createElement('div');
        resultDiv.className = `result-item ${result.isCorrect ? 'result-correct' : 'result-incorrect'}`;
        
        const userAnswerText = result.userAnswer !== null ? 
            quizData[index].options[result.userAnswer] : 'No answer';
        const correctAnswerText = quizData[index].options[result.correctAnswer];
        
        resultDiv.innerHTML = `
            <h4>Question ${index + 1}: ${result.question}</h4>
            <p><strong>Your answer:</strong> ${userAnswerText}</p>
            <p><strong>Correct answer:</strong> ${correctAnswerText}</p>
            <p><strong>Result:</strong> ${result.isCorrect ? '✓ Correct' : '✗ Incorrect'}</p>
        `;
        
        detailedResultsDiv.appendChild(resultDiv);
    });
}

function restartQuiz() {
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
    
    // Reset answers array
    userAnswers = [];
}