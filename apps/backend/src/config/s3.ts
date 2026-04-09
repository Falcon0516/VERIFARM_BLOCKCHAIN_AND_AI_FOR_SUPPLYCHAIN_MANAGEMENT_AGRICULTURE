import { S3Client } from '@aws-sdk/client-s3';

export const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'ap-south-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'dummy',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'dummy',
  },
  // If using MinIO locally, pass endpoint: 'http://localhost:9000'
  endpoint: process.env.AWS_S3_ENDPOINT,
  forcePathStyle: process.env.NODE_ENV === 'development', // Required for MinIO
});

export const S3_BUCKET = process.env.AWS_S3_BUCKET || 'verifarm-assets';
