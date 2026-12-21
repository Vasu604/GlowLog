import request from 'supertest';
import { createApp } from '../src/app';
import { Product } from '../src/models/Product';
import { Remedy } from '../src/models/Remedy';

async function register(app: ReturnType<typeof createApp>) {
  const response = await request(app).post('/api/v1/auth/register').send({
    name: 'Riya',
    email: `riya-${Date.now()}@example.com`,
    password: 'Password123',
  });
  return response.body.data.tokens.accessToken as string;
}

describe('GlowLog authenticated API', () => {
  const app = createApp();

  beforeEach(async () => {
    await Remedy.create({
      slug: 'oatmeal-mask',
      name: 'Oatmeal mask, 2x weekly',
      ingredients: ['colloidal oatmeal'],
      steps: ['Mix'],
      warnings: ['Patch test 24h first'],
      concerns: ['dullness'],
      skinTypes: ['combination'],
      sampleData: true,
    });
    await Product.create({
      slug: 'budget-gentle-cleanser',
      name: 'Gentle cleanser',
      brand: 'GlowLog Sample',
      tier: 'budget',
      category: 'cleanser',
      priceINR: 349,
      ingredients: ['glycerin'],
      skinTypes: ['combination'],
      concerns: ['dullness'],
      finish: 'n/a',
      licenseSource: 'original-sample',
      sampleData: true,
    });
  });

  it('stores consent with disclaimer timestamp', async () => {
    const token = await register(app);
    const response = await request(app)
      .post('/api/v1/consent')
      .set('Authorization', `Bearer ${token}`)
      .send({
        photoStorage: true,
        cloudAnalysis: false,
        deleteMyDataAcknowledged: true,
        disclaimerAccepted: true,
        disclaimerVersion: '2026-12-01',
      });
    expect(response.status).toBe(201);
    expect(response.body.data.disclaimerAccepted).toBe(true);
  });

  it('scores a quiz and returns remedies', async () => {
    const token = await register(app);
    const quiz = await request(app)
      .post('/api/v1/quiz')
      .set('Authorization', `Bearer ${token}`)
      .send({
        answers: ['combination-cheeks', 'shiny-tzone', 'often-tzone', 'mild', 'large-tzone'],
      });
    expect(quiz.status).toBe(201);
    expect(quiz.body.data.skinType).toBe('combination');

    await request(app)
      .post('/api/v1/concerns')
      .set('Authorization', `Bearer ${token}`)
      .send({ concerns: ['dullness'] });

    const remedies = await request(app)
      .get('/api/v1/remedies')
      .set('Authorization', `Bearer ${token}`);
    expect(remedies.status).toBe(200);
    expect(remedies.body.data.items.length).toBeGreaterThan(0);
  });

  it('returns budget products with INR total', async () => {
    const token = await register(app);
    const response = await request(app)
      .get('/api/v1/products?tier=budget')
      .set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.data.totalINR).toBeGreaterThan(0);
  });

  it('upserts a habit log', async () => {
    const token = await register(app);
    const response = await request(app)
      .post('/api/v1/habits')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: '2026-12-21',
        sleepHours: 7,
        waterGlasses: 5,
        stress: 2,
        sunMinutes: 20,
      });
    expect(response.status).toBe(200);
    expect(response.body.data.sleepHours).toBe(7);
  });

  it('analyzes an ingredient list', async () => {
    const token = await register(app);
    const response = await request(app)
      .post('/api/v1/ingredients/analyze')
      .set('Authorization', `Bearer ${token}`)
      .send({ text: 'Aqua, Glycerin, Parfum', productName: 'Fragrance mist' });
    expect(response.status).toBe(200);
    expect(response.body.data.fit).toBe('Caution');
  });

  it('logs a breakout as a pattern, not a cause', async () => {
    const token = await register(app);
    const response = await request(app)
      .post('/api/v1/breakouts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        date: '2026-12-21',
        area: 'chin',
        severity: 2,
        triggers: ['poor-sleep', 'dairy'],
        redFlags: ['pain'],
      });
    expect(response.status).toBe(201);
    expect(response.body.data.showDermatologistCard).toBe(true);
  });
});
