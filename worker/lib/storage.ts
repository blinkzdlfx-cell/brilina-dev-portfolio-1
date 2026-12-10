import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { WorkerEnv } from '../types';

export function getStorageBucket(env: WorkerEnv): string {
  return env.NEON_STORAGE_BUCKET?.trim() || 'brilina-portfolio-media';
}

export function getStorageClient(env: WorkerEnv): S3Client {
  const accessKeyId = env.AWS_ACCESS_KEY_ID?.trim();
  const secretAccessKey = env.AWS_SECRET_ACCESS_KEY?.trim();
  const endpoint = env.AWS_ENDPOINT_URL_S3?.trim();
  const region = env.AWS_REGION?.trim();

  if (!accessKeyId || !secretAccessKey || !endpoint || !region) {
    throw new Error(
      'Neon Object Storage is not configured. Set AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, and AWS_REGION.'
    );
  }

  return new S3Client({
    region,
    endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });
}

export async function uploadStorageObject(
  env: WorkerEnv,
  key: string,
  body: Uint8Array,
  contentType: string
): Promise<void> {
  const client = getStorageClient(env);
  await client.send(
    new PutObjectCommand({
      Bucket: getStorageBucket(env),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: 'private, max-age=0, no-store',
    })
  );
}

export async function deleteStorageObject(env: WorkerEnv, key: string): Promise<void> {
  const client = getStorageClient(env);
  await client.send(
    new DeleteObjectCommand({
      Bucket: getStorageBucket(env),
      Key: key,
    })
  );
}

export async function getStorageObject(env: WorkerEnv, key: string) {
  const client = getStorageClient(env);
  return client.send(
    new GetObjectCommand({
      Bucket: getStorageBucket(env),
      Key: key,
    })
  );
}

export async function createStorageDownloadUrl(
  env: WorkerEnv,
  key: string,
  expiresIn = 3600
): Promise<string> {
  const client = getStorageClient(env);
  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: getStorageBucket(env),
      Key: key,
    }),
    { expiresIn }
  );
}
