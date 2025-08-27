const request = require('supertest');
const app = require('../server');

describe('Suiridle API Tests', () => {
  describe('GET /', () => {
    it('should return 200 and render index page', async () => {
      const response = await request(app).get('/');
      expect(response.status).toBe(200);
    });
  });

  describe('GET /api/games', () => {
    it('should return available games', async () => {
      const response = await request(app).get('/api/games');
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.games).toBeDefined();
      expect(Array.isArray(response.body.data.games)).toBe(true);
    });
  });

  describe('GET /api/sui/network', () => {
    it('should return network information', async () => {
      const response = await request(app).get('/api/sui/network');
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.network).toBeDefined();
    });
  });

  describe('GET /api/sui/contracts', () => {
    it('should return contract addresses', async () => {
      const response = await request(app).get('/api/sui/contracts');
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
    });
  });

  describe('Authentication', () => {
    describe('POST /api/auth/register', () => {
      it('should register a new user', async () => {
        const userData = {
          username: 'testuser',
          email: 'test@example.com',
          password: 'password123',
          suiAddress: '0x1234567890abcdef'
        };

        const response = await request(app)
          .post('/api/auth/register')
          .send(userData);

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.user).toBeDefined();
        expect(response.body.data.token).toBeDefined();
      });

      it('should reject invalid email', async () => {
        const userData = {
          username: 'testuser',
          email: 'invalid-email',
          password: 'password123',
          suiAddress: '0x1234567890abcdef'
        };

        const response = await request(app)
          .post('/api/auth/register')
          .send(userData);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });
    });

    describe('POST /api/auth/login', () => {
      it('should login with valid credentials', async () => {
        const loginData = {
          email: 'test@example.com',
          password: 'password123'
        };

        const response = await request(app)
          .post('/api/auth/login')
          .send(loginData);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.token).toBeDefined();
      });

      it('should reject invalid credentials', async () => {
        const loginData = {
          email: 'test@example.com',
          password: 'wrongpassword'
        };

        const response = await request(app)
          .post('/api/auth/login')
          .send(loginData);

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
      });
    });
  });
});
