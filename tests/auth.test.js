/**
 * @jest-environment node
 */
require('dotenv').config();

jest.mock('../backend/src/utils/logger');
const request = require('supertest');

// Import only app (server not started during tests)
const { app } = require('../backend/src/server');

describe('Admin Authentication API', () => {
  const testUser = {
    username: `admin_${Date.now()}`,
    password: 'StrongPass123!'
  };

  test('should register a new admin successfully', async () => {
    const res = await request(app)
      .post('/api/admin/register')
      .send(testUser);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('message', 'Admin registered successfully');
  });

  test('should allow admin login and return token', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send(testUser);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
  });
});

// No server.close() needed → prevents TypeError
afterAll(() => {
  // cleanup only if required in future
});
