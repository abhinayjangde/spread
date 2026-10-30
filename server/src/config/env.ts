import dotenv from 'dotenv';
import type { SignOptions } from 'jsonwebtoken';
dotenv.config({
    path: "./.env"
});

const _env = {
    port: process.env.PORT || 9000,
    jwtSecret: process.env.JWT_SECRET,
    aws: {
        s3AccessKeyId: process.env.AWS_S3_ACCESS_KEY_ID,
        s3SecretAccessKey: process.env.AWS_S3_SECRET_ACCESS_KEY,
        s3Region: process.env.AWS_S3_REGION,
        s3BucketName: process.env.AWS_S3_BUCKET_NAME,
    },
    redisUrl: process.env.REDIS_URL,
    databaseUrl: process.env.DATABASE_URL,
    googleClientId: process.env.GOOGLE_CLIENT_ID,
    jwtExpirationTime: (process.env.JWT_EXPIRATION_TIME || "7d") as NonNullable<SignOptions["expiresIn"]>
}

const env = Object.freeze(_env);

export default env;