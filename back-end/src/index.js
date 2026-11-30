const express = require('express');

const app = express();
const PORT = process.env.PORT || 7600;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Enjoy-Mart API 🛒' });
});
app.put('/', (req, res) => {
  res.json({ message: 'Welcome to this major' })

})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

module.exports = app;