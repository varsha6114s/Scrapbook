import request from 'supertest';
import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';

/**
 * Backend Integration Tests
 * Tests complete API flows with real database
 */

const API_URL = process.env.API_URL || 'http://localhost:3000';
let authToken: string;
let projectId: string;
let assetId: string;

describe('Backend API Integration Tests', () => {
  
  describe('Authentication Flow', () => {
    const testEmail = `test-${Date.now()}@example.com`;
    const testPassword = 'TestPassword123!';

    it('should register a new user', async () => {
      const response = await request(API_URL)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: testEmail,
          password: testPassword
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(testEmail);
    });

    it('should login with credentials', async () => {
      const response = await request(API_URL)
        .post('/api/auth/login')
        .send({
          email: testEmail,
          password: testPassword
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      authToken = response.body.token;
    });

    it('should get current user with token', async () => {
      const response = await request(API_URL)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.email).toBe(testEmail);
    });

    it('should reject invalid token', async () => {
      const response = await request(API_URL)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
    });
  });

  describe('Project Management Flow', () => {
    it('should create a new project', async () => {
      const response = await request(API_URL)
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Integration Test Project',
          description: 'Test project for integration testing',
          tags: ['test', 'integration'],
          projectData: {
            pages: [{
              id: 'page-1',
              order: 0,
              width: 800,
              height: 600,
              backgroundColor: '#ffffff',
              elements: []
            }]
          }
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe('Integration Test Project');
      projectId = response.body.id;
    });

    it('should list user projects', async () => {
      const response = await request(API_URL)
        .get('/api/projects')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should get project by ID', async () => {
      const response = await request(API_URL)
        .get(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(projectId);
      expect(response.body.title).toBe('Integration Test Project');
    });

    it('should update project', async () => {
      const response = await request(API_URL)
        .put(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Updated Project Title',
          projectData: {
            pages: [{
              id: 'page-1',
              order: 0,
              width: 800,
              height: 600,
              backgroundColor: '#f0f0f0',
              elements: [{
                id: 'elem-1',
                type: 'text',
                x: 100,
                y: 100,
                width: 200,
                height: 50
              }]
            }]
          }
        });

      expect(response.status).toBe(200);
      expect(response.body.title).toBe('Updated Project Title');
    });

    it('should duplicate project', async () => {
      const response = await request(API_URL)
        .post(`/api/projects/${projectId}/duplicate`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(201);
      expect(response.body.title).toContain('Copy');
      expect(response.body.id).not.toBe(projectId);
    });
  });

  describe('Version History Flow', () => {
    it('should create version on save', async () => {
      const response = await request(API_URL)
        .post(`/api/projects/${projectId}/versions`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          projectData: {
            pages: [{
              id: 'page-1',
              order: 0,
              width: 800,
              height: 600,
              backgroundColor: '#ffffff',
              elements: []
            }]
          }
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('versionNumber');
    });

    it('should list project versions', async () => {
      const response = await request(API_URL)
        .get(`/api/projects/${projectId}/versions`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should restore previous version', async () => {
      const versionsResponse = await request(API_URL)
        .get(`/api/projects/${projectId}/versions`)
        .set('Authorization', `Bearer ${authToken}`);

      const versionId = versionsResponse.body[0].id;

      const response = await request(API_URL)
        .post(`/api/projects/${projectId}/versions/${versionId}/restore`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message');
    });
  });

  describe('Asset Management Flow', () => {
    it('should upload asset', async () => {
      const response = await request(API_URL)
        .post('/api/assets/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', Buffer.from('test-image-data'), 'test.png')
        .field('projectId', projectId);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('url');
      assetId = response.body.id;
    });

    it('should list user assets', async () => {
      const response = await request(API_URL)
        .get('/api/assets')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should get presigned URL', async () => {
      const response = await request(API_URL)
        .post('/api/assets/presigned-url')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          filename: 'test-upload.png',
          contentType: 'image/png'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('uploadUrl');
      expect(response.body).toHaveProperty('key');
    });
  });

  describe('Sharing Flow', () => {
    let shareToken: string;

    it('should create shareable link', async () => {
      const response = await request(API_URL)
        .post('/api/share/create')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ projectId });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('token');
      expect(response.body.token).toHaveLength(12);
      shareToken = response.body.token;
    });

    it('should view shared project (public)', async () => {
      const response = await request(API_URL)
        .get(`/api/share/${shareToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('project');
      expect(response.body.project.id).toBe(projectId);
    });

    it('should track view count', async () => {
      // View again
      await request(API_URL).get(`/api/share/${shareToken}`);

      const response = await request(API_URL)
        .get(`/api/share/${shareToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('viewCount');
      expect(response.body.viewCount).toBeGreaterThan(0);
    });

    it('should revoke shareable link', async () => {
      const response = await request(API_URL)
        .delete(`/api/share/${shareToken}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);

      // Try to access revoked link
      const accessResponse = await request(API_URL)
        .get(`/api/share/${shareToken}`);

      expect(accessResponse.status).toBe(404);
    });
  });

  describe('Export Flow', () => {
    it('should export project as PDF', async () => {
      const response = await request(API_URL)
        .post('/api/export/pdf')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ projectId })
        .responseType('blob');

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toBe('application/pdf');
    });

    it('should export project as ZIP', async () => {
      const response = await request(API_URL)
        .post('/api/export/zip')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ projectId })
        .responseType('blob');

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toBe('application/zip');
    });

    it('should export page as PNG', async () => {
      const response = await request(API_URL)
        .post('/api/export/png')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ projectId, pageIndex: 0 })
        .responseType('blob');

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toBe('image/png');
    });
  });

  describe('Cleanup', () => {
    it('should delete asset', async () => {
      if (assetId) {
        const response = await request(API_URL)
          .delete(`/api/assets/${assetId}`)
          .set('Authorization', `Bearer ${authToken}`);

        expect(response.status).toBe(200);
      }
    });

    it('should delete project', async () => {
      const response = await request(API_URL)
        .delete(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
    });
  });
});
