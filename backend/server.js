const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database');

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/auth');
const kelasRoutes = require('./routes/kelas');
const absensiRoutes = require('./routes/absensi');
const userRoutes = require('./routes/user');

app.use('/api/auth', authRoutes);
app.use('/api/kelas', kelasRoutes);
app.use('/api/absensi', absensiRoutes);
app.use('/api/user', userRoutes);

// Cek server berjalan
app.get('/', (req, res) => {
  res.json({ message: '🚀 Server Absensi berjalan!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
});