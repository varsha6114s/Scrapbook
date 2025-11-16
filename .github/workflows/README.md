# GitHub Actions Workflows

This directory contains CI/CD workflows for the AI-Powered Scrapbook Builder.

## Workflows

### 1. CI (Continuous Integration) - `ci.yml`

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop` branches

**Jobs:**
- **Lint and Type Check** - Runs ESLint and TypeScript checks
- **Test Frontend** - Runs frontend unit tests with coverage
- **Test Backend** - Runs backend unit tests with coverage (with PostgreSQL and Redis services)
- **Build** - Builds Docker images for both frontend and backend
- **Security** - Runs Trivy vulnerability scanner and npm audit

**Required Secrets:**
None (runs on public data)

---

### 2. Deploy to Staging - `cd-staging.yml`

**Triggers:**
- Push to `develop` branch
- Manual workflow dispatch

**Jobs:**
1. **Test** - Runs full CI pipeline
2. **Build and Push** - Builds and pushes Docker images to ECR
3. **Deploy** - Deploys to ECS staging cluster
4. **E2E Tests** - Runs Playwright end-to-end tests
5. **Health Check** - Verifies deployment health
6. **Notify** - Sends Slack notification

**Required Secrets:**
- `AWS_ACCESS_KEY_ID` - AWS access key
- `AWS_SECRET_ACCESS_KEY` - AWS secret key
- `STAGING_URL` - Staging frontend URL
- `STAGING_API_URL` - Staging backend API URL
- `SLACK_WEBHOOK` - Slack webhook URL for notifications

**Environment Variables:**
- `AWS_REGION` - AWS region (default: us-east-1)
- `ECR_REPOSITORY_FRONTEND` - ECR repository name for frontend
- `ECR_REPOSITORY_BACKEND` - ECR repository name for backend
- `ECS_CLUSTER` - ECS cluster name for staging
- `ECS_SERVICE_FRONTEND` - ECS service name for frontend
- `ECS_SERVICE_BACKEND` - ECS service name for backend

---

### 3. Deploy to Production - `cd-production.yml`

**Triggers:**
- Push to `main` branch
- Push tags matching `v*` pattern
- Manual workflow dispatch

**Jobs:**
1. **Test** - Runs full CI pipeline
2. **Build and Push** - Builds and pushes Docker images to ECR with version tags
3. **Manual Approval** - Requires manual approval before deployment
4. **Deploy** - Deploys to ECS production cluster
5. **Smoke Tests** - Runs critical endpoint tests
6. **Health Check** - Verifies deployment health
7. **Release** - Creates GitHub release (for tagged commits)
8. **Notify** - Sends Slack and email notifications
9. **Rollback** - Automatically rolls back on failure

**Required Secrets:**
- `AWS_ACCESS_KEY_ID` - AWS access key
- `AWS_SECRET_ACCESS_KEY` - AWS secret key
- `PRODUCTION_URL` - Production frontend URL
- `PRODUCTION_API_URL` - Production backend API URL
- `SLACK_WEBHOOK` - Slack webhook URL for notifications
- `EMAIL_USERNAME` - SMTP username for email notifications
- `EMAIL_PASSWORD` - SMTP password for email notifications
- `ALERT_EMAIL` - Email address for failure alerts

**Environment Variables:**
Same as staging, but with production values

---

## Setup Instructions

### 1. Configure GitHub Secrets

Go to your repository settings → Secrets and variables → Actions, and add:

```bash
# AWS Credentials
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...

# URLs
STAGING_URL=https://staging.scrapbook-builder.com
STAGING_API_URL=https://api-staging.scrapbook-builder.com
PRODUCTION_URL=https://scrapbook-builder.com
PRODUCTION_API_URL=https://api.scrapbook-builder.com

# Notifications
SLACK_WEBHOOK=https://hooks.slack.com/services/...
EMAIL_USERNAME=notifications@example.com
EMAIL_PASSWORD=...
ALERT_EMAIL=team@example.com
```

### 2. Configure GitHub Environments

Create two environments in repository settings:

#### Staging Environment
- No protection rules needed
- Add environment-specific secrets if needed

#### Production Environment
- Enable "Required reviewers" (at least 1 reviewer)
- Add environment-specific secrets
- Optional: Add deployment branch restrictions

### 3. Set Up AWS Resources

Before running workflows, ensure you have:

1. **ECR Repositories:**
   ```bash
   aws ecr create-repository --repository-name scrapbook-frontend
   aws ecr create-repository --repository-name scrapbook-backend
   ```

2. **ECS Clusters:**
   ```bash
   aws ecs create-cluster --cluster-name scrapbook-staging
   aws ecs create-cluster --cluster-name scrapbook-production
   ```

3. **ECS Services:**
   - Create services using the task definitions in `.aws/` directory
   - Configure load balancers and target groups

4. **IAM Roles:**
   - ECS task execution role
   - ECS task role with S3 permissions

### 4. Configure Slack Notifications

1. Create a Slack app
2. Enable Incoming Webhooks
3. Add webhook URL to GitHub secrets

### 5. Test Workflows

Test workflows manually:

```bash
# Trigger staging deployment
gh workflow run cd-staging.yml

# Trigger production deployment
gh workflow run cd-production.yml
```

---

## Workflow Customization

### Modify Test Commands

Edit the test jobs in `ci.yml`:

```yaml
- name: Run frontend tests
  run: npm test --workspace=frontend -- --run --coverage
```

### Change Deployment Strategy

Modify the ECS deployment in CD workflows:

```yaml
- name: Deploy backend to ECS
  uses: aws-actions/amazon-ecs-deploy-task-definition@v1
  with:
    task-definition: ${{ steps.backend-task-def.outputs.task-definition }}
    service: ${{ env.ECS_SERVICE_BACKEND }}
    cluster: ${{ env.ECS_CLUSTER }}
    wait-for-service-stability: true
    wait-for-minutes: 10  # Adjust timeout
```

### Add Additional Checks

Add custom health checks:

```yaml
- name: Check API endpoints
  run: |
    curl -f ${{ secrets.PRODUCTION_API_URL }}/api/projects || exit 1
    curl -f ${{ secrets.PRODUCTION_API_URL }}/api/assets || exit 1
```

---

## Monitoring Workflows

### View Workflow Runs

```bash
# List recent workflow runs
gh run list

# View specific run
gh run view <run-id>

# View logs
gh run view <run-id> --log
```

### Workflow Status Badge

Add to README.md:

```markdown
![CI](https://github.com/username/repo/workflows/CI/badge.svg)
![Deploy to Production](https://github.com/username/repo/workflows/Deploy%20to%20Production/badge.svg)
```

---

## Troubleshooting

### Workflow Fails at Build Step

1. Check Docker build logs
2. Verify Dockerfile syntax
3. Ensure all dependencies are installed

### Workflow Fails at Deploy Step

1. Verify AWS credentials are correct
2. Check ECS service exists
3. Verify task definition is valid
4. Check IAM permissions

### E2E Tests Fail

1. Verify staging URL is accessible
2. Check if deployment completed successfully
3. Review Playwright test logs
4. Increase test timeout if needed

### Health Check Fails

1. Check application logs in CloudWatch
2. Verify health endpoint returns 200
3. Check database and Redis connectivity
4. Increase health check start period

---

## Best Practices

1. **Always run tests before deployment**
   - CI workflow runs on every PR
   - CD workflows depend on CI passing

2. **Use manual approval for production**
   - Configured in production environment settings
   - Requires at least one reviewer

3. **Monitor deployments**
   - Check Slack notifications
   - Review CloudWatch logs
   - Monitor application metrics

4. **Keep secrets secure**
   - Never commit secrets to repository
   - Rotate secrets regularly
   - Use AWS Secrets Manager for sensitive data

5. **Test rollback procedures**
   - Verify rollback workflow works
   - Practice rollback in staging first
   - Document rollback steps

---

## Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [AWS ECS Deploy Action](https://github.com/aws-actions/amazon-ecs-deploy-task-definition)
- [Docker Build Push Action](https://github.com/docker/build-push-action)
- [Playwright Documentation](https://playwright.dev/)
