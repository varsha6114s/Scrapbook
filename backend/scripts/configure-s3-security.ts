#!/usr/bin/env tsx

/**
 * Script to configure S3 bucket security settings
 * 
 * This script applies security best practices to S3 buckets:
 * - Enable versioning for asset recovery
 * - Apply bucket policies for access control
 * - Enable server-side encryption
 * - Block public access for private buckets
 * - Configure lifecycle rules
 * 
 * Usage:
 *   npm run configure-s3
 *   or
 *   tsx scripts/configure-s3-security.ts
 */

import dotenv from 'dotenv';
import {
  enableBucketVersioning,
  getBucketVersioning,
  applyBucketPolicy,
  enableBucketEncryption,
  blockPublicAccess,
  configureBucketLifecycle,
} from '../src/utils/s3.util.js';
import { S3_BUCKET, S3_PUBLIC_BUCKET } from '../src/config/aws.config.js';

dotenv.config();

async function configureS3Security() {
  console.log('🔒 Configuring S3 bucket security...\n');

  // Configure private bucket
  console.log(`📦 Configuring private bucket: ${S3_BUCKET}`);
  console.log('─────────────────────────────────────────');

  // Enable versioning
  console.log('1. Enabling versioning...');
  await enableBucketVersioning(S3_BUCKET);
  const versioningStatus = await getBucketVersioning(S3_BUCKET);
  console.log(`   Status: ${versioningStatus}\n`);

  // Apply private bucket policy
  console.log('2. Applying private bucket policy...');
  await applyBucketPolicy(S3_BUCKET, false);
  console.log('');

  // Enable encryption
  console.log('3. Enabling server-side encryption...');
  await enableBucketEncryption(S3_BUCKET);
  console.log('');

  // Block public access
  console.log('4. Blocking public access...');
  await blockPublicAccess(S3_BUCKET);
  console.log('');

  // Configure lifecycle rules
  console.log('5. Configuring lifecycle rules...');
  await configureBucketLifecycle(S3_BUCKET);
  console.log('');

  // Configure public bucket (if different)
  if (S3_PUBLIC_BUCKET && S3_PUBLIC_BUCKET !== S3_BUCKET) {
    console.log(`\n📦 Configuring public bucket: ${S3_PUBLIC_BUCKET}`);
    console.log('─────────────────────────────────────────');

    // Enable versioning
    console.log('1. Enabling versioning...');
    await enableBucketVersioning(S3_PUBLIC_BUCKET);
    const publicVersioningStatus = await getBucketVersioning(S3_PUBLIC_BUCKET);
    console.log(`   Status: ${publicVersioningStatus}\n`);

    // Apply public bucket policy
    console.log('2. Applying public bucket policy...');
    await applyBucketPolicy(S3_PUBLIC_BUCKET, true);
    console.log('');

    // Enable encryption
    console.log('3. Enabling server-side encryption...');
    await enableBucketEncryption(S3_PUBLIC_BUCKET);
    console.log('');

    // Configure lifecycle rules
    console.log('4. Configuring lifecycle rules...');
    await configureBucketLifecycle(S3_PUBLIC_BUCKET);
    console.log('');
  }

  console.log('✅ S3 security configuration complete!\n');
  console.log('Security measures applied:');
  console.log('  ✓ Versioning enabled for asset recovery');
  console.log('  ✓ Bucket policies configured for access control');
  console.log('  ✓ Server-side encryption enabled (AES-256)');
  console.log('  ✓ Public access blocked for private bucket');
  console.log('  ✓ Lifecycle rules configured for cleanup');
  console.log('  ✓ Presigned URLs limited to 15-minute expiration\n');
}

// Run the configuration
configureS3Security()
  .then(() => {
    console.log('Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error configuring S3 security:', error);
    process.exit(1);
  });
