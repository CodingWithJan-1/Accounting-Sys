import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'change_me';
const SALT_ROUNDS = 10;

export const register = async (req, res) => {
  try {
    const { username, email, password, role = 'user' } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'username, email, and password are required' });
    }

    console.log('Password before hashing:', password); // Debugging

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS); // Hash the password
    console.log('Password after hashing:', passwordHash); // Debugging

    const user = await User.createUser({ username, email, password: passwordHash, role }); // Pass hashed password
    return res.status(201).json({ user });
  } catch (err) {
    console.error('register error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const login = async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ message: 'identifier and password required' });
    }

    const userRecord = await User.findUser(identifier); // Ensure this is correct
    if (!userRecord) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, userRecord.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const payload = { id: userRecord.id, username: userRecord.username, role: userRecord.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

    const user = { id: userRecord.id, username: userRecord.username, email: userRecord.email, role: userRecord.role, created_at: userRecord.created_at };
    return res.json({ token, user });
  } catch (err) {
    console.error('login error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};