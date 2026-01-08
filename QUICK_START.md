# 🚀 Quiz App - Quick Start Guide

## ⚡ Fastest Way to Run

### Windows Users
```cmd
run.bat
```

### Linux/Mac Users
```bash
./run.sh
```

### Cross-Platform
```bash
npm run quick-start
```

## 📋 What These Commands Do

1. ✅ Check system requirements (Node.js, npm)
2. 📝 Create `.env` file with secure configuration
3. 📦 Install all dependencies
4. 🗄️ Start MongoDB (Docker if needed)
5. 🚀 Start the Quiz App
6. 🌐 Open http://localhost:5000

## 🔑 Default Login Credentials

After running `npm run seed`:

- **Admin**: admin@quizapp.com / Admin123!
- **User**: john@example.com / Password123!
- **User**: jane@example.com / Password123!

## 🛠️ Alternative Methods

### Method 1: Docker (Complete Setup)
```bash
# Start app + MongoDB
docker-compose up -d

# Seed database
docker-compose exec app npm run seed

# Access: http://localhost:5000
```

### Method 2: Manual Setup
```bash
# 1. Setup
npm run quick-setup

# 2. Start (auto-handles MongoDB)
npm run app

# 3. Seed database (new terminal)
npm run seed
```

### Method 3: Development Mode
```bash
# Start with auto-restart
npm run app dev

# Or with Docker
npm run docker-dev
# Includes MongoDB Express UI: http://localhost:8081
```

## 🔧 Troubleshooting

### MongoDB Issues
```bash
# Start MongoDB with Docker
docker run -d --name quiz-mongo -p 27017:27017 mongo:7.0

# Or use Docker Compose
docker-compose up -d mongo
```

### Port 5000 Busy
```bash
# Change port in .env file
echo "PORT=3000" >> .env
```

### Permission Issues (Linux/Mac)
```bash
# Make script executable
chmod +x run.sh

# Or use npm commands
npm run quick-start
```

## 📊 Verify Installation

1. **Health Check**: http://localhost:5000/api/health
2. **API Status**: http://localhost:5000/api/status
3. **Run Tests**: `npm test`

## 🎯 Next Steps

1. 🔐 **Login** with admin credentials
2. 📝 **Create** your first quiz
3. 🎮 **Take** existing quizzes
4. 📊 **View** results and statistics
5. ⭐ **Rate** quizzes you've taken

## 💡 Tips

- Use `npm run app dev` for development with auto-restart
- Use `npm run docker` for production-like environment
- Check `npm run app help` for all available commands
- MongoDB Express (dev mode): http://localhost:8081

## 🆘 Need Help?

- Check the main [README.md](README.md) for detailed documentation
- Run `npm run app help` for command options
- Ensure Node.js >= 16.0.0 is installed
- Make sure ports 5000 and 27017 are available

---

**🎉 You're ready to start creating and taking quizzes!**