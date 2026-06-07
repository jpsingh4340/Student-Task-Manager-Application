const jwt = require('jsonwebtoken');

// Middleware to verify the user's token
const protect = (req, res, next) => {
  try {
    // Check if token is in the headers
    let token = req.headers.authorization;
    
    if (token && token.startsWith('Bearer')) {
      // Get token from header
      token = token.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Add user ID to request object so controllers can use it
      req.user = decoded.userId;
      next(); // Move to the next function
    } else {
      res.status(401).json({ message: 'Not authorized, no token provided' });
    }
  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

module.exports = { protect };
