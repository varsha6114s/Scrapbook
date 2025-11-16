import AWS from 'aws-sdk';
import dotenv from 'dotenv';

dotenv.config();

// Configure AWS SDK
AWS.config.update({
  region: process.env.AWS_REGION || 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
});

// Create S3 instance
export const s3 = new AWS.S3({
  apiVersion: '2006-03-01',
  signatureVersion: 'v4',
});

// S3 bucket names
export const S3_BUCKET = process.env.S3_BUCKET_NAME || 'scrapbook-assets';
export const S3_PUBLIC_BUCKET = process.env.S3_PUBLIC_BUCKET || 'scrapbook-public';

// Test S3 connection
export const testS3Connection = async (): Promise<boolean> => {
  try {
    await s3.headBucket({ Bucket: S3_BUCKET }).promise();
    console.log('✅ S3 connection successful');
    return true;
  } catch (error) {
    console.error('❌ S3 connection failed:', error);
    return false;
  }
};

export default s3;
