const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

dotenv.config();
connectDB();

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'محاولات كتير، استنى 15 دقيقة' },
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ===== Routes =====
app.use('/api/auth/login', loginLimiter);
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/courses',  require('./routes/courses'));
app.use('/api/lessons',  require('./routes/lessons'));
app.use('/api/codes',    require('./routes/codes'));
app.use('/api/quizzes',  require('./routes/quizzes'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/enrollments', require('./routes/enrollments'));
app.use('/api/admin',    require('./routes/admin'));



app.get('/', (req, res) => {
  if (req.headers.accept && req.headers.accept.includes('application/json')) {
    return res.json({ success: true, message: 'Arabic Platform API is running!' });
  }
  res.sendFile(path.join(__dirname, 'public', 'pages', 'index.html'));
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
// بعد
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`البورت ${PORT} مشغول — شغّل الأمر ده:`);
    console.log(`taskkill /F /IM node.exe`);
    process.exit(1);
  }
});
