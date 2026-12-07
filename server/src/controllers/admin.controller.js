import * as adminService from '../services/admin.service.js';
import { parseId } from '../utils/parseId.js';
import { parsePagination } from '../utils/pagination.js';

export async function listRecipes(req, res) {
  const { status } = req.query;
  res.json(await adminService.listRecipes({ status, ...parsePagination(req.query) }));
}

export async function setRecipeStatus(req, res) {
  res.json(await adminService.setRecipeStatus(parseId(req.params.id), req.validated.body));
}

export async function listUsers(req, res) {
  const { q } = req.query;
  res.json(await adminService.listUsers({ q, ...parsePagination(req.query) }));
}

export async function updateUser(req, res) {
  const user = await adminService.updateUser(
    req.user.id,
    parseId(req.params.id),
    req.validated.body,
  );
  res.json(user);
}

export async function stats(req, res) {
  res.json(await adminService.getStats());
}
