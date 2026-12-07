import { saveImage } from '../services/uploads.service.js';

// req.file заповнює multer (middleware/upload.js); без файлу він undefined
export async function create(req, res) {
  res.status(201).json(await saveImage(req.file));
}
