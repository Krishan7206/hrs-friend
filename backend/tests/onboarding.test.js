const request = require('supertest');
const app = require('../src/app');
require('./setup');

const getAdminToken = async () => {
  const res = await request(app).post('/api/v1/auth/register').send({
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@test.com',
    password: 'Password123',
    role: 'Admin',
  });
  return res.body.data.accessToken;
};

describe('Onboarding Workflow API', () => {
  let adminToken;
  let employeeId;
  let onboardingId;

  beforeEach(async () => {
    adminToken = await getAdminToken();

    // Create an employee
    const empRes = await request(app)
      .post('/api/v1/employees')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@company.com',
        department: 'Engineering',
        designation: 'Software Engineer',
        joiningDate: new Date().toISOString(),
      });

    employeeId = empRes.body.data._id;
  });

  describe('POST /api/v1/onboarding/employee/:employeeId', () => {
    it('should initiate onboarding and auto-complete Stage 1', async () => {
      const res = await request(app)
        .post(`/api/v1/onboarding/employee/${employeeId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(201);
      onboardingId = res.body.data._id;

      const stage1 = res.body.data.stages.find((s) => s.stageNumber === 1);
      expect(stage1.status).toBe('COMPLETED');

      const stage2 = res.body.data.stages.find((s) => s.stageNumber === 2);
      expect(stage2.status).toBe('PENDING');
    });

    it('should prevent duplicate onboarding for same employee', async () => {
      await request(app)
        .post(`/api/v1/onboarding/employee/${employeeId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      const res = await request(app)
        .post(`/api/v1/onboarding/employee/${employeeId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(409);
      expect(res.body.message).toContain('Duplicate onboarding prevented');
    });
  });

  describe('PATCH /api/v1/onboarding/:id/stage/:stageNumber/advance', () => {
    beforeEach(async () => {
      const res = await request(app)
        .post(`/api/v1/onboarding/employee/${employeeId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      onboardingId = res.body.data._id;
    });

    it('should advance stage 2 to COMPLETED', async () => {
      const res = await request(app)
        .patch(`/api/v1/onboarding/${onboardingId}/stage/2/advance`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ notes: 'Documents verified' });

      expect(res.statusCode).toBe(200);
      const stage2 = res.body.data.stages.find((s) => s.stageNumber === 2);
      expect(stage2.status).toBe('COMPLETED');
    });

    it('should not re-advance a COMPLETED stage', async () => {
      await request(app)
        .patch(`/api/v1/onboarding/${onboardingId}/stage/2/advance`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ notes: 'Documents verified' });

      const res = await request(app)
        .patch(`/api/v1/onboarding/${onboardingId}/stage/2/advance`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ notes: 'Duplicate advance' });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('RETRY LOGIC', () => {
    beforeEach(async () => {
      const res = await request(app)
        .post(`/api/v1/onboarding/employee/${employeeId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      onboardingId = res.body.data._id;

      // Complete stage 2
      await request(app)
        .patch(`/api/v1/onboarding/${onboardingId}/stage/2/advance`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ notes: 'Docs verified' });

      // Complete stage 3
      await request(app)
        .patch(`/api/v1/onboarding/${onboardingId}/stage/3/advance`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ notes: 'Department assigned' });

      // FAIL stage 4
      await request(app)
        .patch(`/api/v1/onboarding/${onboardingId}/stage/4/fail`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ failureReason: 'Equipment out of stock' });
    });

    it('should retry ONLY the failed stage (stage 4), not rerun stage 2 or 3', async () => {
      const res = await request(app)
        .patch(`/api/v1/onboarding/${onboardingId}/stage/4/retry`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ notes: 'Equipment restocked' });

      expect(res.statusCode).toBe(200);

      const stages = res.body.data.stages;

      // Stage 2 and 3 remain COMPLETED — NOT re-run
      expect(stages.find((s) => s.stageNumber === 2).status).toBe('COMPLETED');
      expect(stages.find((s) => s.stageNumber === 3).status).toBe('COMPLETED');

      // Stage 4 is now IN_PROGRESS (retry initiated)
      expect(stages.find((s) => s.stageNumber === 4).status).toBe('IN_PROGRESS');
      expect(stages.find((s) => s.stageNumber === 4).retryCount).toBe(1);
    });

    it('should NOT allow retrying a COMPLETED stage', async () => {
      const res = await request(app)
        .patch(`/api/v1/onboarding/${onboardingId}/stage/2/retry`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ notes: 'Should fail' });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toContain('Only FAILED stages can be retried');
    });

    it('should NOT allow retrying a PENDING stage', async () => {
      const res = await request(app)
        .patch(`/api/v1/onboarding/${onboardingId}/stage/5/retry`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});

      expect(res.statusCode).toBe(400);
    });
  });
});
