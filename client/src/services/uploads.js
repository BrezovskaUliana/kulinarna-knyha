import { api } from './api.js';

export function uploadImage(file) {
  const formData = new FormData();
  formData.append('image', file);
  return api.post('/uploads/image', formData);
}
