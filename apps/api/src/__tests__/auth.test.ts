import request from 'supertest';
import express from 'express';
import authRoutes from '../routes/authRoutes';
import { PrismaClient } from '@prisma/client';

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

const prisma = new PrismaClient();

// Test ke baad database connection band karne ke liye
afterAll(async () => {
  await prisma.$disconnect();
});

describe('Auth API Tests', () => {
  // Test 1: Signup Fail (Invalid Input)
  it('should fail if email is invalid', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ email: 'not-an-email', password: 'password123' });
    
    expect(res.statusCode).toEqual(400);
    expect(res.body).toHaveProperty('error');
  });

  // Test 2: Login Fail (Wrong Password)
  it('should fail login with wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@marketsphere.com', password: 'wrongpassword' });
    
    expect(res.statusCode).toEqual(401);
    expect(res.body.error).toEqual('Invalid email or password');
  });
});