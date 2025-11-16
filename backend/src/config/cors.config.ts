import { CorsOptions } from 'cors';

/**
 * CORS configuration for Express server
 * Implements whitelist-based CORS for security
 */

// Allowed origins from environment or defaults
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : [
      'http://localhost:5173', // Vite dev server
      'http://localhost:3000', // Alternative dev port
      'http://localhost:4173', // Vite preview
    ];

// Add production domain if specified
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

/**
 * CORS options for Express
 */
export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) {
      callback(null, true);
      return;
    }

    // Check if origin is in whitelist
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`CORS blocked request from origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true, // Allow cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-CSRF-Token',
    'X-Requested-With',
    'Accept',
    'Origin',
  ],
  exposedHeaders: [
    'X-CSRF-Token',
    'RateLimit-Limit',
    'RateLimit-Remaining',
    'RateLimit-Reset',
  ],
  maxAge: 86400, // 24 hours
  optionsSuccessStatus: 200,
};

/**
 * CORS configuration for S3 bucket
 * 
 * To apply this configuration to your S3 bucket, use the AWS CLI:
 * 
 * aws s3api put-bucket-cors --bucket YOUR_BUCKET_NAME --cors-configuration file://cors-config.json
 * 
 * Or use the AWS Console:
 * 1. Go to S3 bucket
 * 2. Navigate to Permissions tab
 * 3. Scroll to Cross-origin resource sharing (CORS)
 * 4. Add the configuration below
 */

export const s3CorsConfiguration = [
  {
    AllowedHeaders: ['*'],
    AllowedMethods: ['GET', 'PUT', 'POST', 'DELETE', 'HEAD'],
    AllowedOrigins: allowedOrigins,
    ExposeHeaders: ['ETag', 'x-amz-request-id'],
    MaxAgeSeconds: 3600,
  },
];

/**
 * Example CORS configuration JSON for AWS CLI:
 * 
 * {
 *   "CORSRules": [
 *     {
 *       "AllowedHeaders": ["*"],
 *       "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
 *       "AllowedOrigins": [
 *         "http://localhost:5173",
 *         "http://localhost:3000",
 *         "https://yourdomain.com"
 *       ],
 *       "ExposeHeaders": ["ETag", "x-amz-request-id"],
 *       "MaxAgeSeconds": 3600
 *     }
 *   ]
 * }
 */

/**
 * S3 Bucket Policy for public read access (optional, for public bucket)
 * 
 * {
 *   "Version": "2012-10-17",
 *   "Statement": [
 *     {
 *       "Sid": "PublicReadGetObject",
 *       "Effect": "Allow",
 *       "Principal": "*",
 *       "Action": "s3:GetObject",
 *       "Resource": "arn:aws:s3:::YOUR_PUBLIC_BUCKET_NAME/*"
 *     }
 *   ]
 * }
 */
