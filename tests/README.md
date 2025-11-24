# Calendar App Test Suite

Industry-grade testing infrastructure for the Calendar application backend and frontend.

## Overview

This test suite provides comprehensive testing coverage including:

- **Unit Tests** - Test individual functions and components
- **Integration Tests** - Test API endpoints and database interactions
- **Load Tests** - Performance and stress testing
- **Security Scans** - Vulnerability detection
- **Git Hooks** - Automated testing on commit/push
- **CI/CD Pipeline** - GitHub Actions for automated testing

## Getting Started

### Prerequisites

- Node.js 18.x or 20.x
- npm or yarn
- Git

### Setup

1. **Clone and setup the project:**
   ```bash
   git clone <repository-url>
   cd scaler_assignment
   chmod +x .githooks/setup.sh
   ./.githooks/setup.sh
   ```

2. **Install test dependencies:**
   ```bash
   cd tests/backend
   npm install
   ```

## Test Structure

```
tests/
├── backend/
│   ├── __tests__/
│   │   ├── integration/     # API integration tests
│   │   └── unit/           # Unit tests for business logic
│   ├── package.json        # Test dependencies and scripts
│   ├── jest.setup.js       # Jest configuration
│   ├── tsconfig.json       # TypeScript configuration
│   └── load-tests.yml      # Artillery load testing config
└── README.md              # This file
```

## Running Tests

### Local Development

```bash
# Navigate to test directory
cd tests/backend

# Run all tests
npm test

# Run specific test types
npm run test:unit          # Unit tests only
npm run test:integration   # Integration tests only
npm run test:watch         # Watch mode for development
npm run test:coverage      # With coverage report

# Load testing
npm run test:load          # Performance/stress tests

# Linting
npm run lint              # Check code style
npm run lint:fix          # Fix lint issues
```

### Test Categories

#### 1. Unit Tests (`__tests__/unit/`)

Test individual functions and business logic:

- **Validation logic** - Event data validation
- **Data formatting** - Date parsing, JSON handling
- **Utility functions** - Helper methods

```bash
npm run test:unit
```

#### 2. Integration Tests (`__tests__/integration/`)

Test complete API workflows:

- **CRUD operations** - Create, read, update, delete events
- **Authentication** - If implemented
- **Error handling** - Invalid requests and edge cases
- **Database interactions** - Data persistence

```bash
# Start backend server first
cd ../../backend
npm run dev

# In another terminal
cd tests/backend
npm run test:integration
```

#### 3. Load Tests

Performance testing with Artillery:

```bash
npm run test:load
```

**Test scenarios:**
- Health check endpoint
- Get events with various filters
- Create/update/delete operations
- Concurrent user simulation

## Git Hooks

Automated testing is integrated into your Git workflow:

### Pre-commit Hook
Runs on every commit:
- ESLint code style checks
- Unit tests
- Commit message format validation
- Sensitive data detection
- Large file detection

### Pre-push Hook
Runs when pushing to main branch:
- Full integration test suite
- Performance tests
- Coverage analysis

### Setup Git Hooks
```bash
git config core.hooksPath .githooks
chmod +x .githooks/pre-commit .githooks/pre-push
```

## CI/CD Pipeline

GitHub Actions workflows provide automated testing:

### Backend Tests Workflow (`.github/workflows/backend-tests.yml`)

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop`
- Changes to backend or test files

**Jobs:**
1. **Unit Tests** - Run on Node.js 18.x and 20.x
2. **Integration Tests** - Full API testing with PostgreSQL
3. **Load Tests** - Performance validation (main branch only)
4. **Security Scan** - Vulnerability detection with Trivy
5. **Code Quality** - ESLint analysis

**Coverage:**
- Codecov integration for coverage tracking
- Minimum 80% coverage threshold
- Coverage reports uploaded as artifacts

### Frontend Tests Workflow (`.github/workflows/frontend-tests.yml`)

**Jobs:**
1. **Linting and Build** - Next.js build validation
2. **E2E Tests** - Full application testing (placeholder)

## Test Configuration

### Jest Configuration
```javascript
// jest.setup.js
module.exports = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testTimeout: 10000,
  verbose: true,
  forceExit: true,
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};
```

### ESLint Rules
- No console.log statements in production
- Unused variable detection
- TypeScript recommended rules

## Environment Variables

### Test Environment
```bash
# tests/backend/.env.test
API_URL=http://localhost:5000
NODE_ENV=test
DATABASE_URL=file:./test.db
```

### CI Environment
- `DATABASE_URL` - PostgreSQL connection for integration tests
- `API_URL` - Backend API endpoint
- `CODECOV_TOKEN` - Coverage reporting

## Writing Tests

### Unit Test Example
```typescript
// __tests__/unit/validation.test.ts
import { validateEventData } from '../../src/validation';

describe('Event Validation', () => {
  test('should validate required fields', () => {
    const eventData = {
      title: 'Test Event',
      start: '2025-11-26T10:00:00Z',
      end: '2025-11-26T11:00:00Z'
    };
    
    const errors = validateEventData(eventData);
    expect(errors).toHaveLength(0);
  });
});
```

### Integration Test Example
```typescript
// __tests__/integration/api.test.ts
import request from 'supertest';

describe('Events API', () => {
  test('should create new event', async () => {
    const eventData = {
      title: 'Test Meeting',
      start: '2025-11-26T10:00:00Z',
      end: '2025-11-26T11:00:00Z'
    };
    
    const response = await request('http://localhost:5000')
      .post('/api/events')
      .send(eventData)
      .expect(201);
      
    expect(response.body.title).toBe('Test Meeting');
  });
});
```

## Performance Benchmarks

### Load Test Thresholds
- **Response Time**: < 200ms for 95% of requests
- **Throughput**: > 100 requests/second
- **Error Rate**: < 1%
- **Concurrent Users**: Support for 50+ simultaneous users

### Database Performance
- Event creation: < 50ms
- Event queries: < 100ms
- Bulk operations: < 500ms

## Debugging Tests

### Common Issues

1. **Server not starting:**
   ```bash
   # Check if port is in use
   lsof -i :5000
   # Kill existing process
   kill -9 <PID>
   ```

2. **Database connection issues:**
   ```bash
   # Reset test database
   cd backend
   npx prisma db push --force-reset
   ```

3. **Test timeouts:**
   ```bash
   # Increase timeout in jest.setup.js
   testTimeout: 30000
   ```

### Debug Mode
```bash
# Run tests with debugging
npm test -- --verbose --detectOpenHandles

# Run specific test file
npm test -- validation.test.ts

# Run tests matching pattern
npm test -- --testNamePattern="should create event"
```

## Coverage Reports

Coverage reports are generated in `coverage/` directory:
- **HTML Report**: `coverage/lcov-report/index.html`
- **LCOV Format**: `coverage/lcov.info`
- **JSON Summary**: `coverage/coverage-summary.json`

View coverage report:
```bash
npm run test:coverage
open coverage/lcov-report/index.html
```

## Best Practices

### Test Organization
- Group related tests in `describe` blocks
- Use descriptive test names
- Follow AAA pattern: Arrange, Act, Assert
- Mock external dependencies

### Test Data Management
- Use factories for test data generation
- Clean up after tests (database, files)
- Use unique identifiers to avoid conflicts

### Performance
- Run unit tests in parallel
- Use setup/teardown hooks efficiently
- Mock heavy operations in unit tests

### Security
- Test authentication and authorization
- Validate input sanitization
- Check for common vulnerabilities (XSS, SQL injection)

## Reporting and Monitoring

### Test Results
- GitHub Actions provide detailed test reports
- Codecov tracks coverage trends
- Artillery generates performance reports

### Alerts
- Failed CI builds trigger notifications
- Coverage drops below threshold alert
- Performance degradation detection

## Contributing

When adding new features:

1. **Write tests first** (TDD approach)
2. **Maintain coverage** above 80%
3. **Update documentation** for new test scenarios
4. **Follow naming conventions** for test files and functions
5. **Add integration tests** for new API endpoints

### Code Review Checklist
- [ ] Unit tests for new functions
- [ ] Integration tests for API changes
- [ ] Performance impact considered
- [ ] Security implications reviewed
- [ ] Documentation updated

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Supertest API](https://github.com/visionmedia/supertest)
- [Artillery Load Testing](https://artillery.io/docs)
- [GitHub Actions Guide](https://docs.github.com/en/actions)