import * as categoriesService from '../services/categories.service.js';
import { parseId } from '../utils/parseId.js';

export async function list(req, res) {
  res.json(await categoriesService.listCategories());
}

export async function create(req, res) {
  res.status(201).json(await categoriesService.createCategory(req.validated.body));
}

export async function update(req, res) {
  const category = await categoriesService.updateCategory(
    parseId(req.params.id),
    req.validated.body,
  );
  res.json(category);
}

export async function remove(req, res) {
  await categoriesService.deleteCategory(parseId(req.params.id));
  res.status(204).end();
}
