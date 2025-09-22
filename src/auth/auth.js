import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'MY_SECRET_KEY';


export const authenticateToken = (req) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    throw new Error('Missing authorization header');
  }
  
  if (!authHeader.startsWith('Bearer ')) {
    throw new Error('Invalid authorization header format. Expected: Bearer <token>');
  }
  
  const token = authHeader.substring(7);
  
  if (!token) {
    throw new Error('Missing token in authorization header');
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token has expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    } else {
      throw new Error('Token verification failed');
    }
  }
};


export const createAuthContext = (req) => {
  try {
    const user = authenticateToken(req);
    return {
      user,
      authenticated: true
    };
  } catch (error) {
    throw new Error(`Authentication failed: ${error.message}`);
  }
};

export default {
  authenticateToken,
  createAuthContext
};
