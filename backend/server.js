const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./db');

dotenv.config();

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection at:', err.stack || err);
  // process.exit(1); 
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.stack || err);
  // process.exit(1);
});

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

connectDB();

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/mood', require('./routes/mood'));
app.use('/api/journal', require('./routes/journal'));
app.use('/api/quiz', require('./routes/quiz'));
app.use('/api/resources', require('./routes/resources'));
app.use('/api/appointment', require('./routes/appointment'));
app.use('/api/companion', require('./routes/companion'));
app.use('/api/dashboard', require('./routes/dashboard'));

app.get('/', (req, res) => {
  res.send('Mindshare AI API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
