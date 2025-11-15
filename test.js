const jwt = require('jsonwebtoken');

const userInformation = {
  id: 'user123', // Moodle user ID or unique identifier
  email: 'user@example.com', // User email
};

const secretKey = 'yourSecretKey'; // Keep this key secure and consistent between the systems

const token = jwt.sign(userInformation, secretKey, { expiresIn: '1h' }); // Token expires in 1 hour

