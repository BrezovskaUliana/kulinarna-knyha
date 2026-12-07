import { z } from 'zod';
import { RECIPE_STATUS, ROLES } from '../constants.js';
import { optionalText } from './common.js';

/**
 * Зміни користувача, які вносить адміністратор.
 * @typedef {object} UserAdminPatch
 * @property {string} [role] нова роль (ROLES)
 * @property {boolean} [isBlocked] заблокувати чи розблокувати
 */

/**
 * Тіло запиту PATCH /admin/users/:id; результат — UserAdminPatch.
 * Правило: потрібно передати роль, блокування або обидва поля.
 */
export const userAdminPatchSchema = z
  .object({
    role: z.enum(ROLES, 'Невідома роль').optional(),
    isBlocked: z.boolean('Блокування має бути true або false').optional(),
  })
  .refine(
    (patch) => patch.role !== undefined || patch.isBlocked !== undefined,
    'Вкажіть роль або блокування',
  );

/**
 * Рішення модератора щодо рецепта.
 * @typedef {object} ModerationInput
 * @property {string} status PUBLISHED або REJECTED
 * @property {string} [reason] причина відхилення
 */

/**
 * Тіло запиту PATCH /admin/recipes/:id/status; результат — ModerationInput.
 * Правило: при відхиленні причина обов’язкова (щонайменше 3 символи, до 500).
 */
export const moderationSchema = z
  .object({
    status: z.enum(
      [RECIPE_STATUS.PUBLISHED, RECIPE_STATUS.REJECTED],
      'Оберіть статус: опублікувати або відхилити',
    ),
    reason: optionalText(500),
  })
  .refine(
    (decision) => decision.status !== RECIPE_STATUS.REJECTED || (decision.reason ?? '').length >= 3,
    { path: ['reason'], error: 'Вкажіть причину відхилення' },
  );
