import multer from 'multer';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { Router } from 'express';

// Uploaded files are stored in MongoDB (GridFS), so they survive restarts on hosts with
// a temporary disk (Render, Railway …) and are included in database backups.

const IMAGE_TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const PDF_TYPES = { 'application/pdf': '.pdf' };

const bucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' });

function makeUpload(types, maxMb) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxMb * 1024 * 1024, files: 10 },
    fileFilter: (req, file, cb) =>
      types[file.mimetype] ? cb(null, true) : cb(Object.assign(new Error('File type not allowed'), { status: 400 })),
  });
}

// Saves files kept in memory by multer to GridFS and sets file.filename on each.
function persist(types) {
  return async (req, res, next) => {
    try {
      const files = req.files || (req.file ? [req.file] : []);
      for (const file of files) {
        file.filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${types[file.mimetype]}`;
        await new Promise((resolve, reject) => {
          bucket()
            .openUploadStream(file.filename, { metadata: { contentType: file.mimetype } })
            .on('finish', resolve)
            .on('error', reject)
            .end(file.buffer);
        });
        file.buffer = undefined;
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

const images = makeUpload(IMAGE_TYPES, 10);
const pdfs = makeUpload(PDF_TYPES, 20);

export const imageUpload = {
  single: (field) => [images.single(field), persist(IMAGE_TYPES)],
  array: (field, max) => [images.array(field, max), persist(IMAGE_TYPES)],
};
export const pdfUpload = {
  single: (field) => [pdfs.single(field), persist(PDF_TYPES)],
};

export const fileUrl = (file) => `/uploads/${file.filename}`;

// Stores a file under a fixed name (used for the seed photos) and returns its URL.
export async function saveFile(filename, buffer, contentType) {
  if (!(await bucket().find({ filename }).limit(1).hasNext())) {
    await new Promise((resolve, reject) => {
      bucket().openUploadStream(filename, { metadata: { contentType } }).on('finish', resolve).on('error', reject).end(buffer);
    });
  }
  return `/uploads/${filename}`;
}

export async function removeUpload(url) {
  if (!url?.startsWith('/uploads/')) return;
  const name = url.slice('/uploads/'.length);
  // Seed files can be shared by gallery, dishes and page content, so they are kept.
  if (name.startsWith('seed-')) return;
  const files = await bucket().find({ filename: name }).toArray();
  await Promise.all(files.map((f) => bucket().delete(f._id).catch(() => {})));
}

// Serves /uploads/<filename> from GridFS.
export const uploadsRouter = Router().get('/:name', async (req, res, next) => {
  try {
    const [file] = await bucket().find({ filename: req.params.name }).limit(1).toArray();
    if (!file) return res.status(404).end();
    res.set({
      'Content-Type': file.metadata?.contentType || 'application/octet-stream',
      'Content-Length': file.length,
      'Cache-Control': 'public, max-age=604800, immutable',
    });
    bucket().openDownloadStream(file._id).on('error', next).pipe(res);
  } catch (err) {
    next(err);
  }
});
