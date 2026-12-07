import * as shoppingListsService from '../services/shoppingLists.service.js';
import { parseId } from '../utils/parseId.js';

// GET /shopping-lists — списки користувача з кількістю пунктів
export async function listShoppingLists(req, res) {
  res.json(await shoppingListsService.listShoppingLists(req.user));
}

// POST /shopping-lists — новий список з обраних рецептів
export async function createShoppingList(req, res) {
  const list = await shoppingListsService.createShoppingList(req.validated.body, req.user);
  res.status(201).json(list);
}

// GET /shopping-lists/:id — список з пунктами
export async function getShoppingList(req, res) {
  res.json(await shoppingListsService.getShoppingList(parseId(req.params.id), req.user));
}

// PATCH /shopping-lists/:id/items/:itemId — позначити пункт купленим або зняти позначку
export async function updateItem(req, res) {
  const id = parseId(req.params.id);
  const itemId = parseId(req.params.itemId);
  res.json(await shoppingListsService.updateItem(id, itemId, req.validated.body, req.user));
}

// DELETE /shopping-lists/:id — видалити список
export async function deleteShoppingList(req, res) {
  await shoppingListsService.deleteShoppingList(parseId(req.params.id), req.user);
  res.status(204).end();
}
