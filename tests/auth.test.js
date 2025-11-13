require('dotenv').config();

const request = require('supertest');
const { app, server } = require('../src/server');

// Mock user credentials
const testUser = {
  username: `admin_${Date.now()}`,
  password: 'Password123!',
};

let testToken = '';

// After all tests, close the server
afterAll((done) => {
  server.close(done);
});

describe('Admin Authentication API', () => {
  
  test('should register a new admin user', async () => {
    const res = await request(app)
      .post('/api/admin/register')
      .send(testUser);

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('username', testUser.username);
  });

  test('should fail to register a duplicate user', async () => {
    const res = await request(app)
      .post('/api/admin/register')
      .send(testUser);

    expect(res.statusCode).toEqual(409);
    expect(res.body).toHaveProperty('message', 'Username already exists');
  });

  test('should fail to login with incorrect password', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send({
        username: testUser.username,
        password: 'WrongPassword!',
      });

    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'Invalid credentials');
  });

  test('should fail to login with non-existent user', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send({
        username: 'nobody@example.com',
        password: 'Password123!',
      });

    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'Invalid credentials');
  });

  test('should login successfully with correct credentials and return JWT', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send(testUser);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
    expect(typeof res.body.token).toBe('string');
    
    testToken = res.body.token;
  });

  test('should fail to access protected route without token', async () => {
    const res = await request(app).get('/api/admin/dashboard');

    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'No token, authorization denied');
  });

  test('should fail to access protected route with invalid token', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', 'Bearer invalidtoken123');

    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'Token is not valid');
  });

  test('should successfully access protected route with valid token', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${testToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('message');
    expect(res.body.message).toContain(testUser.username);
  });
});
