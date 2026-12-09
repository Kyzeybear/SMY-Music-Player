const path = require('path')
const crypto = require('crypto')
require('dotenv').config({ path: path.join(__dirname, 'creds.env') })
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3')

const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
})

// Uploads one multer file and returns its key (its "path" inside the bucket)
async function uploadFile(file, folder) {
  const key = `${folder}/${crypto.randomUUID()}${path.extname(file.originalname)}`
  await r2.send(new PutObjectCommand({
    Bucket: process.env.R2_BUCKET,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
  }))
  return key
}

async function deleteFile(key) {
  await r2.send(new DeleteObjectCommand({
    Bucket: process.env.R2_BUCKET,
    Key: key,
  }))
}

function publicUrl(key) {
  return key ? `${process.env.R2_PUBLIC_URL}/${key}` : null
}

module.exports = { uploadFile, deleteFile, publicUrl }