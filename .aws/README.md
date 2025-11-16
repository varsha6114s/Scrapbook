# AWS Configuration Files

This directory contains AWS ECS task definitions for deploying the application.

## Task Definitions

- `task-definition-backend-staging.json` - Backend service for staging environment
- `task-definition-frontend-staging.json` - Frontend service for staging environment
- `task-definition-backend-production.json` - Backend service for production environment
- `task-definition-frontend-production.json` - Frontend service for production environment

## Setup Instructions

### 1. Replace Placeholder Values

Before using these task definitions, replace the following placeholders:

- `ACCOUNT_ID` - Your AWS account ID
- Secret ARNs - Update with your actual AWS Secrets Manager ARNs

### 2. Create Secrets in AWS Secrets Manager

```bash
# Database URL
aws secretsmanager create-secret \
  --name scrapbook/production/database-url \
  --secret-string "postgresql://user:pass@host:5432/db"

# Redis URL
aws secretsmanager create-secret \
  --name scrapbook/production/redis-url \
  --secret-string "redis://host:6379"

# JWT Secret
aws secretsmanager create-secret \
  --name scrapbook/production/jwt-secret \
  --secret-string "$(openssl rand -base64 32)"

# JWT Refresh Secret
aws secretsmanager create-secret \
  --name scrapbook/production/jwt-refresh-secret \
  --secret-string "$(openssl rand -base64 32)"

# AWS Access Key
aws secretsmanager create-secret \
  --name scrapbook/production/aws-access-key \
  --secret-string "YOUR_ACCESS_KEY"

# AWS Secret Key
aws secretsmanager create-secret \
  --name scrapbook/production/aws-secret-key \
  --secret-string "YOUR_SECRET_KEY"

# OpenAI API Key
aws secretsmanager create-secret \
  --name scrapbook/production/openai-api-key \
  --secret-string "YOUR_OPENAI_KEY"
```

Repeat for staging environment by replacing `production` with `staging`.

### 3. Create IAM Roles

#### ECS Task Execution Role

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "ecs-tasks.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

Attach policies:
- `AmazonECSTaskExecutionRolePolicy`
- Custom policy for Secrets Manager access

#### ECS Task Role

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::scrapbook-assets-prod/*"
    }
  ]
}
```

### 4. Create CloudWatch Log Groups

```bash
# Staging
aws logs create-log-group --log-group-name /ecs/scrapbook-backend-staging
aws logs create-log-group --log-group-name /ecs/scrapbook-frontend-staging

# Production
aws logs create-log-group --log-group-name /ecs/scrapbook-backend-production
aws logs create-log-group --log-group-name /ecs/scrapbook-frontend-production
```

### 5. Register Task Definitions

```bash
# Staging
aws ecs register-task-definition \
  --cli-input-json file://.aws/task-definition-backend-staging.json

aws ecs register-task-definition \
  --cli-input-json file://.aws/task-definition-frontend-staging.json

# Production
aws ecs register-task-definition \
  --cli-input-json file://.aws/task-definition-backend-production.json

aws ecs register-task-definition \
  --cli-input-json file://.aws/task-definition-frontend-production.json
```

## Resource Requirements

### Staging
- Backend: 1 vCPU, 2 GB RAM
- Frontend: 0.5 vCPU, 1 GB RAM

### Production
- Backend: 2 vCPU, 4 GB RAM
- Frontend: 1 vCPU, 2 GB RAM

## Health Checks

Both services include health check configurations:
- Interval: 30 seconds
- Timeout: 5 seconds
- Retries: 3
- Start period: 30-60 seconds

## Logging

All containers log to CloudWatch Logs with the following configuration:
- Log driver: awslogs
- Log group: `/ecs/scrapbook-{service}-{environment}`
- Stream prefix: ecs

## Updating Task Definitions

When making changes to task definitions:

1. Update the JSON file
2. Register the new task definition:
   ```bash
   aws ecs register-task-definition --cli-input-json file://.aws/task-definition-backend-production.json
   ```
3. Update the service to use the new task definition:
   ```bash
   aws ecs update-service \
     --cluster scrapbook-production \
     --service scrapbook-backend-production \
     --task-definition scrapbook-backend-production:NEW_REVISION
   ```

## Troubleshooting

### Task fails to start

1. Check CloudWatch logs
2. Verify secrets exist in Secrets Manager
3. Verify IAM roles have correct permissions
4. Check security group rules

### Health check failures

1. Verify the health endpoint is accessible
2. Check application logs
3. Verify database and Redis connectivity
4. Increase start period if needed

## Additional Resources

- [ECS Task Definitions](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_definitions.html)
- [Secrets Manager](https://docs.aws.amazon.com/secretsmanager/)
- [CloudWatch Logs](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/)
