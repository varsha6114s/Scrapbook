# Testing Guide

This document provides instructions for running all tests in the AI Scrapbook Builder application.

## Test Overview

The application includes comprehensive testing at multiple levels:

1. **Integration Tests** - End-to-end user flows
2. **Cross-Browser Tests** - Compatibility across Chrome, Firefox, Safari, Edge
3. **Performance Tests** - Load testing and performance benchmarks
4. **Backend API Tests** - API endpoint integration tests

## Prerequisites

### Frontend Testing (Playwright)

```bash
cd frontend
npm install
npx playwright install
```

### Backend Testing (Jest + Supertest)

```bash
cd backend
npm install
npm install --save-dev jest @jest/globals ts-jest supertest @types/jest @types/supertest
```

### Performance Testing (Artillery)

```bash
npm install -g artillery
```

## Running Tests

### Frontend E2E Tests

Run all E2E tests:
```bash
cd frontend
npx playwright test
```

Run specific test suite:
```bash
npx playwright test tests/e2e/user-flow.spec.ts
npx playwright test tests/e2e/ai-features.spec.ts
npx playwright test tests/e2e/autosave-sync.spec.ts
npx playwright test tests/e2e/version-history.spec.ts
npx playwright test tests/e2e/sharing.spec.ts
```

Run cross-browser tests:
```bash
npx playwright test tests/e2e/cross-browser.spec.ts --project=chromium
npx playwright test tests/e2e/cross-browser.spec.ts --project=firefox
npx playwright test tests/e2e/cross-browser.spec.ts --project=webkit
npx playwright test tests/e2e/cross-browser.spec.ts --project=edge
```

Run performance tests:
```bash
npx playwright test tests/e2e/performance.spec.ts
```

View test report:
```bash
npx playwright show-report
```

Run tests in UI mode (interactive):
```bash
npx playwright test --ui
```

### Backend Integration Tests

Run all backend tests:
```bash
cd backend
npm test
```

Run with coverage:
```bash
npm test -- --coverage
```

Run specific test file:
```bash
npm test tests/integration/api.test.ts
```

### Performance/Load Testing

Run load test with Artillery:
```bash
cd backend
artillery run tests/performance/load-test.yml
```

Generate HTML report:
```bash
artillery run tests/performance/load-test.yml --output report.json
artillery report report.json
```

## Test Configuration

### Environment Variables

Create `.env.test` files for test configuration:

**Frontend (.env.test):**
```env
BASE_URL=http://localhost:5173
API_URL=http://localhost:3000
TEST_EMAIL=test@example.com
TEST_PASSWORD=password123
TEST_SHARE_TOKEN=test-token-12
```

**Backend (.env.test):**
```env
NODE_ENV=test
DATABASE_URL=postgresql://user:pass@localhost:5432/scrapbook_test
REDIS_URL=redis://localhost:6379/1
JWT_SECRET=test-secret-key
AWS_ACCESS_KEY_ID=test-key
AWS_SECRET_ACCESS_KEY=test-secret
S3_BUCKET=test-bucket
OPENAI_API_KEY=test-openai-key
```

## Test Scenarios

### 29.1 Integration Testing

**Complete User Flow:**
- Register new user
- Create project
- Add elements (text, images)
- Autosave verification
- Manual save and cloud sync
- Export as PNG

**AI Features:**
- Layout generation with 3-6 images
- Caption generation with tone selection
- Sticker generation with themes
- Verify generation times meet requirements

**Autosave & Sync:**
- IndexedDB autosave (3-second debounce)
- Cloud sync after local save
- Retry logic on sync failure
- Maintain 10 autosave versions

**Version History:**
- Create version on manual save
- Maintain last 10 versions
- Restore previous version
- Display timeline with previews

**Sharing:**
- Generate 12-character shareable link
- Copy link to clipboard
- Track view count
- Revoke link
- Read-only public view

### 29.2 Cross-Browser Testing

Tests run on:
- Chrome (Chromium)
- Firefox
- Safari (WebKit)
- Edge

Verifies:
- Canvas rendering consistency
- IndexedDB functionality
- Animation performance (60fps target)
- Zoom and pan operations
- Drag and drop
- Filters and effects
- Text rendering

### 29.3 Performance Testing

**Load Testing:**
- 100 concurrent users
- Response time < 2 seconds
- Test scenarios: user flow, asset upload, export, public view

**Frontend Performance:**
- Time to Interactive < 5 seconds
- Canvas with 50+ elements at 30+ fps
- Large file upload (10MB) < 60 seconds
- Multiple concurrent uploads
- Export generation < 60 seconds
- Autosave performance
- Page navigation smoothness
- Memory usage monitoring

## Success Criteria

### Integration Tests
- ✅ All user flows complete successfully
- ✅ AI features generate within time limits
- ✅ Autosave and sync work reliably
- ✅ Version history maintains 10 versions
- ✅ Sharing and public view functional

### Cross-Browser Tests
- ✅ Canvas renders consistently across browsers
- ✅ IndexedDB works in all browsers
- ✅ Animations maintain 30+ fps
- ✅ All interactions work smoothly

### Performance Tests
- ✅ API response time < 2 seconds
- ✅ 100 concurrent users supported
- ✅ Canvas performs well with 50+ elements
- ✅ File uploads complete within limits
- ✅ Exports generate within 60 seconds
- ✅ Time to Interactive < 5 seconds

## Continuous Integration

Tests are automatically run in CI/CD pipeline:

```yaml
# .github/workflows/ci.yml
- name: Run Frontend Tests
  run: |
    cd frontend
    npm install
    npx playwright install
    npx playwright test

- name: Run Backend Tests
  run: |
    cd backend
    npm install
    npm test
```

## Troubleshooting

### Playwright Issues

If browsers fail to install:
```bash
npx playwright install --with-deps
```

### Database Connection Issues

Ensure test database is running:
```bash
docker-compose up -d postgres redis
```

### Port Conflicts

Check if ports are available:
```bash
lsof -i :3000  # Backend
lsof -i :5173  # Frontend
```

## Test Maintenance

- Update test data regularly
- Review and update timeouts as needed
- Add new tests for new features
- Keep test environment in sync with production
- Monitor test execution times
- Review and fix flaky tests

## Reporting Issues

When reporting test failures, include:
- Test name and file
- Error message and stack trace
- Browser/environment details
- Steps to reproduce
- Screenshots/videos if available

## Additional Resources

- [Playwright Documentation](https://playwright.dev)
- [Jest Documentation](https://jestjs.io)
- [Artillery Documentation](https://artillery.io/docs)
- [Testing Best Practices](./docs/testing-best-practices.md)
