require('dotenv').config();
const request = require('supertest');
const { app, server } = require('../src/server'); // Import app and server

// Mock user credentials
const testUser = {
  username: `admin_${Date.now()}`, // Unique username for each test run
  password: 'Password123!',
};
let testToken = ''; // To store the token for protected route tests

// After all tests, close the server to prevent Jest from hanging
afterAll((done) => {
  server.close(done);
});

describe('Admin Authentication API', () => {
  
  // Test 1: Register a new user (to have a user to log in with)
  it('should register a new admin user', async () => {
    const res = await request(app)
      .post('/api/admin/register')
      .send(testUser);
    
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('username', testUser.username);
  });

  // Test 2: Fail to register the same user twice
  it('should fail to register a duplicate user', async () => {
    const res = await request(app)
      .post('/api/admin/register')
      .send(testUser);
    
    expect(res.statusCode).toEqual(409);
    expect(res.body).toHaveProperty('message', 'Username already exists');
  });

  // Test 3: Fail login with wrong password
  it('should fail to login with an incorrect password', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send({
        username: testUser.username,
        password: 'WrongPassword!',
      });
    
    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'Invalid credentials');
  });

  // Test 4: Fail login with a non-existent user
  it('should fail to login with a non-existent user', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send({
        username: 'nobody@example.com',
        password: 'Password123!',
      });
    
    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'Invalid credentials');
  });

  // Test 5: Successful login
  it('should login successfully with correct credentials and return a JWT', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send(testUser);
    
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
    testToken = res.body.token; // Save the token for the next test
  });

  // Test 6: Fail to access protected route without a token
  it('should fail to access a protected route without a token', async () => {
    const res = await request(app).get('/api/admin/dashboard');
    
    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'No token, authorization denied');
  });

  // Test 7: Fail to access protected route with an invalid token
  it('should fail to access a protected route with an invalid token', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', 'Bearer invalidtoken123');
    
    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'Token is not valid');
  });

  // Test 8: Successfully access protected route with a valid token
  it('should successfully access a protected route with a valid token', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${testToken}`); // Use the token from the login test
    
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('message');
    expect(res.body.message).toContain(testUser.username);
  });
});