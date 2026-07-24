const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const { seedAdmin, loginUser } = require('./controllers/auth.controller');
const { getContentBySlug, getAllContent, upsertContent } = require('./controllers/content.controller');
const { protect } = require('./middleware/auth.middleware');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

connectDB().then(async () => {
  await seedAdmin();
  
  app.post('/api/auth/login', loginUser);
  app.get('/api/content/:slug', getContentBySlug);
  app.get('/api/content', protect, getAllContent);
  app.post('/api/content', protect, upsertContent);

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Backend server running on port ${PORT} with SQLite`));
});