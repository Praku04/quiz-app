# Production-Ready Quiz App

A comprehensive, full-stack quiz application built with Node.js, Express, MongoDB, and vanilla JavaScript. Features user authentication, quiz creation, real-time scoring, and detailed analytics.

## 🚀 Features

### Core Features
- **User Authentication**: Secure registration and login with JWT tokens
- **Quiz Creation**: Create custom quizzes with multiple-choice questions
- **Quiz Taking**: Interactive quiz interface with real-time feedback
- **Results Tracking**: Detailed results with explanations and statistics
- **User Profiles**: Personal dashboards with quiz history and stats
- **Leaderboards**: Compare scores with other users
- **Rating System**: Rate and review quizzes

### Technical Features
- **Production Ready**: Docker containerization with MongoDB
- **Security**: Rate limiting, input validation, password hashing
- **Performance**: Database indexing, compression, caching headers
- **Monitoring**: Health checks, logging, error handling
- **Responsive Design**: Mobile-friendly interface
- **API Documentation**: RESTful API with comprehensive endpoints

## 🛠 Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, bcryptjs, express-rate-limit
- **Validation**: express-validator
- **Frontend**: Vanilla JavaScript, CSS3, HTML5
- **Containerization**: Docker, Docker Compose
- **Development**: Nodemon, Morgan logging

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5.0 or higher) OR Docker
- npm or yarn package manager

## 🚀 Quick Start

### ⚡ One-Command Setup & Run

**Windows:**
```cmd
run.bat
```

**Linux/Mac:**
```bash
./run.sh
```

**Cross-Platform:**
```bash
npm run quick-start
```

### 🛠️ Manual Setup

1. **Quick Setup (Recommended)**
   ```bash
   npm run quick-setup
   ```
   This will:
   - Create `.env` file with secure values
   - Install all dependencies
   - Check system requirements
   - Provide run commands

2. **Start the Application**
   ```bash
   # Option 1: Auto-setup MongoDB + Start
   npm run app
   
   # Option 2: Development mode with auto-restart
   npm run app dev
   
   # Option 3: Docker (includes MongoDB)
   npm run docker
   
   # Option 4: Manual start (requires MongoDB running)
   npm start
   ```

3. **Seed Database (Important!)**
   ```bash
   npm run seed
   ```

4. **Access the App**
   - Open: http://localhost:5000
   - Login: admin@quizapp.com / Admin123!

### 🐳 Docker Quick Start

```bash
# Start everything (app + database)
docker-compose up -d

# Seed the database
docker-compose exec app npm run seed

# View logs
docker-compose logs -f

# Stop everything
docker-compose down
```

### 📋 All Available Commands

| Command | Description |
|---------|-------------|
| `npm run quick-setup` | Create .env, install dependencies |
| `npm run quick-start` | Setup + start in one command |
| `npm run app` | Smart start (auto-setup MongoDB) |
| `npm run app dev` | Development mode with auto-restart |
| `npm run docker` | Start with Docker (production) |
| `npm run docker-dev` | Start with Docker (development) |
| `npm run seed` | Create sample users and quizzes |
| `npm test` | Run API tests |
| `npm start` | Start app (requires MongoDB) |
| `npm run dev` | Development mode |

## 🔧 Configuration

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/quizapp

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Server
PORT=5000
NODE_ENV=development

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
AUTH_RATE_LIMIT_MAX=5

# CORS
FRONTEND_URL=http://localhost:3000
```

### Default Users

After seeding, you can log in with:

- **Admin**: admin@quizapp.com / Admin123!
- **User**: john@example.com / Password123!
- **User**: jane@example.com / Password123!

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/profile` | Get user profile |
| PUT | `/api/auth/profile` | Update user profile |
| GET | `/api/auth/verify` | Verify JWT token |

### Quiz Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/quizzes` | Get all public quizzes |
| GET | `/api/quizzes/:id` | Get quiz for taking |
| GET | `/api/quizzes/:id/full` | Get quiz with answers (creator only) |
| POST | `/api/quizzes` | Create new quiz |
| PUT | `/api/quizzes/:id` | Update quiz |
| DELETE | `/api/quizzes/:id` | Delete quiz |
| POST | `/api/quizzes/:id/submit` | Submit quiz answers |
| POST | `/api/quizzes/:id/rate` | Rate a quiz |
| GET | `/api/quizzes/user/my-quizzes` | Get user's created quizzes |

### Results Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/results/my-results` | Get user's quiz results |
| GET | `/api/results/:id` | Get specific result |
| GET | `/api/results/quiz/:quizId/leaderboard` | Get quiz leaderboard |
| GET | `/api/results/quiz/:quizId/stats` | Get quiz statistics |
| DELETE | `/api/results/:id` | Delete result |

### System Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/status` | API status and info |

## 🐳 Docker Commands

### Basic Operations
```bash
# Build and start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild services
docker-compose up -d --build
```

### Development Environment
```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up -d

# View app logs
docker-compose -f docker-compose.dev.yml logs -f app

# Access MongoDB Express
open http://localhost:8081
```

### Database Operations
```bash
# Seed database
docker-compose exec app npm run seed

# Access MongoDB shell
docker-compose exec mongo mongosh quizapp

# Backup database
docker-compose exec mongo mongodump --db quizapp --out /data/backup

# Restore database
docker-compose exec mongo mongorestore /data/backup
```

## 🧪 Testing

```bash
# Run API tests
npm test

# Test specific endpoints
curl -X GET http://localhost:5000/api/health
curl -X GET http://localhost:5000/api/status
```

## 📊 Monitoring and Logging

### Health Checks
- Application: `GET /api/health`
- Database connectivity included in health check
- Docker health checks configured

### Logging
- Request logging with Morgan
- Error logging to console
- Custom log levels based on environment

### Performance Monitoring
- Response time tracking
- Memory usage monitoring
- Database query optimization

## 🔒 Security Features

- **Authentication**: JWT-based with secure token handling
- **Password Security**: bcrypt hashing with salt rounds
- **Rate Limiting**: Configurable limits for API endpoints
- **Input Validation**: Comprehensive validation with express-validator
- **CORS Protection**: Configurable cross-origin resource sharing
- **Security Headers**: Helmet.js for security headers
- **Data Sanitization**: Input sanitization and validation

## 🎨 Frontend Features

- **Responsive Design**: Mobile-first approach
- **Interactive UI**: Real-time feedback and animations
- **Accessibility**: ARIA labels and keyboard navigation
- **Progressive Enhancement**: Works without JavaScript
- **Print Styles**: Optimized for printing results
- **Dark Mode Support**: Respects user preferences

## 📱 Mobile Support

- Responsive design for all screen sizes
- Touch-friendly interface
- Optimized performance for mobile devices
- Progressive Web App features ready

## 🚀 Deployment

### Production Deployment

1. **Environment Setup**
   ```bash
   # Set production environment variables
   export NODE_ENV=production
   export MONGODB_URI=mongodb://your-production-db
   export JWT_SECRET=your-production-secret
   ```

2. **Docker Production**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Manual Deployment**
   ```bash
   npm install --production
   npm start
   ```

### Cloud Deployment Options

- **MongoDB Atlas**: For managed MongoDB hosting
- **Heroku**: Easy deployment with MongoDB add-on
- **AWS/GCP/Azure**: Container deployment options
- **DigitalOcean**: App Platform or Droplet deployment

## 🔧 Development

### Project Structure
```
quiz-app/
├── config/
│   └── database.js          # Database configuration
├── middleware/
│   ├── auth.js              # Authentication middleware
│   └── validation.js        # Input validation
├── models/
│   ├── User.js              # User model
│   ├── Quiz.js              # Quiz model
│   └── QuizResult.js        # Quiz result model
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── quizzes.js           # Quiz routes
│   └── results.js           # Results routes
├── public/
│   ├── index.html           # Frontend HTML
│   ├── script.js            # Frontend JavaScript
│   └── style.css            # Frontend CSS
├── scripts/
│   └── seed.js              # Database seeding
├── mongo-init/
│   └── init.js              # MongoDB initialization
├── server.js                # Main server file
├── package.json             # Dependencies
└── docker-compose.yml       # Docker configuration
```

### Adding New Features

1. **Backend**: Add routes in `/routes`, models in `/models`
2. **Frontend**: Update `/public` files
3. **Database**: Add migrations in `/scripts`
4. **Tests**: Add tests in `/test` directory

### Code Style
- ESLint configuration for consistent code style
- Prettier for code formatting
- JSDoc comments for documentation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Add tests for new features
5. Run tests: `npm test`
6. Commit changes: `git commit -am 'Add feature'`
7. Push to branch: `git push origin feature-name`
8. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   ```bash
   # Check if MongoDB is running
   docker-compose ps
   
   # Restart MongoDB service
   docker-compose restart mongo
   ```

2. **Port Already in Use**
   ```bash
   # Find process using port 5000
   lsof -i :5000
   
   # Kill process or change port in .env
   ```

3. **Authentication Issues**
   ```bash
   # Clear browser localStorage
   localStorage.clear()
   
   # Check JWT secret in .env
   ```

4. **Database Seeding Fails**
   ```bash
   # Ensure MongoDB is running
   # Check database connection string
   # Run seed script manually
   npm run seed
   ```

### Getting Help

- Check the [Issues](https://github.com/your-repo/issues) page
- Review the API documentation above
- Check Docker logs: `docker-compose logs`
- Verify environment variables in `.env`

## 🔮 Future Enhancements

- [ ] Real-time multiplayer quizzes
- [ ] Advanced analytics dashboard
- [ ] Quiz categories and tags system
- [ ] File upload for images in questions
- [ ] Email notifications
- [ ] Social sharing features
- [ ] Quiz templates and themes
- [ ] Advanced user roles and permissions
- [ ] API rate limiting per user
- [ ] Caching layer with Redis
- [ ] Full-text search capabilities
- [ ] Export quiz results to PDF/CSV
- [ ] Integration with external quiz platforms

---

**Built with ❤️ for the developer community**