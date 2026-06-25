import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { createUser, findUserByEmail, getUserById } from '../models/userModel.js';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export async function register(req, res, next) {
  try {
    const input = registerSchema.parse(req.body);
    const exists = await findUserByEmail(input.email);
    if (exists) return res.status(409).json({ message: 'Email already in use' });

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await createUser({
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'user',
    });
    const token = signToken(user);
    res.json({ token, user });
  } catch (e) {
    next(e);
  }
}

export async function login(req, res, next) {
  try {
    const input = loginSchema.parse(req.body);
    const userRow = await findUserByEmail(input.email);
    if (!userRow) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(input.password, userRow.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const user = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      role: userRow.role,
      created_at: userRow.created_at,
    };
    const token = signToken(user);
    res.json({ token, user });
  } catch (e) {
    next(e);
  }
}

export async function me(req, res, next) {
  try {
    const userId = Number(req.user?.sub);
    const user = await getUserById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (e) {
    next(e);
  }
}

