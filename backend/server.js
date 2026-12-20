require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

// Allow the deployed frontend (and localhost) to call this API
app.use(cors({ origin: (process.env.CLIENT_URL || '*').split(',') }));
// Images are sent as compressed base64 strings, so allow a larger body
app.use(express.json({ limit: '5mb' }));

app.get('/', (req, res) => res.send('Social API is running'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
});

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`Server on ${PORT}`)))
  .catch((e) => console.error('MongoDB connection failed:', e.message));
