import request from 'supertest';
import { createApp } from '../src/app';
import { RefreshToken } from '../src/models/RefreshToken';

describe('Auth API', () => {
  const app = createApp();
  const credentials = {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    password: 'Password123',
  };

  it('registers a user and returns tokens', async () => {
    const response = await request(app).post('/api/v1/auth/register').send(credentials);
    expect(response.status).toBe(201);
    expect(response.body.data.user.email).toBe(credentials.email);
    expect(response.body.data.user.passwordHash).toBeUndefined();
    expect(typeof response.body.data.tokens.accessToken).toBe('string');
    expect(typeof response.body.data.tokens.refreshToken).toBe('string');
  });

  it('rejects weak passwords', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...credentials, password: 'short' });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects duplicate registration', async () => {
    await request(app).post('/api/v1/auth/register').send(credentials);
    const response = await request(app).post('/api/v1/auth/register').send(credentials);
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('CONFLICT');
  });

  it('logs in with valid credentials', async () => {
    await request(app).post('/api/v1/auth/register').send(credentials);
    const response = await request(app).post('/api/v1/auth/login').send({
      email: credentials.email,
      password: credentials.password,
    });
    expect(response.status).toBe(200);
    expect(response.body.data.tokens.accessToken).toBeDefined();
  });

  it('rejects invalid login', async () => {
    await request(app).post('/api/v1/auth/register').send(credentials);
    const response = await request(app).post('/api/v1/auth/login').send({
      email: credentials.email,
      password: 'WrongPassword1',
    });
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rotates refresh tokens and rejects reuse', async () => {
    const registered = await request(app).post('/api/v1/auth/register').send(credentials);
    const originalRefresh = registered.body.data.tokens.refreshToken as string;

    const rotated = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: originalRefresh });
    expect(rotated.status).toBe(200);
    expect(rotated.body.data.tokens.refreshToken).not.toBe(originalRefresh);

    const reuse = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: originalRefresh });
    expect(reuse.status).toBe(401);

    const activeTokens = await RefreshToken.countDocuments({ revokedAt: null });
    expect(activeTokens).toBe(0);
  });

  it('logs out and revokes the refresh token', async () => {
    const registered = await request(app).post('/api/v1/auth/register').send(credentials);
    const refreshToken = registered.body.data.tokens.refreshToken as string;

    const logout = await request(app).post('/api/v1/auth/logout').send({ refreshToken });
    expect(logout.status).toBe(200);

    const refresh = await request(app).post('/api/v1/auth/refresh').send({ refreshToken });
    expect(refresh.status).toBe(401);
  });
});
