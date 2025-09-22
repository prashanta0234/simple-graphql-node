import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'MY_SECRET_KEY';

const payload = {
  userId: "123",
  role: "tester"
};

const options = {
  expiresIn: '1h',
  issuer: 'graphql-api',
  audience: 'graphql-clients'
};

try {
  const token = jwt.sign(payload, JWT_SECRET, options);
  
  
  console.log("Your token is: ",token);
  console.log('\n Note: Token expires in 1 hour');
  
} catch (error) {
  console.error(' Error generating token:', error.message);
  process.exit(1);
}
