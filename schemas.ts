import { z } from 'zod';

export const registerSchema = z.object({
  // ============================================================
  // SECURITY IMPROVEMENT:
  // Trim whitespace before validation.
  // ============================================================
  name: z.string().trim().min(2).max(80),

  email: z.string().trim().email(),

  password: z.string().min(8).max(128),
});

export const loginSchema = registerSchema.pick({
  email: true,
  password: true,
});

export const projectSchema = z.object({
  // ============================================================
  // SECURITY IMPROVEMENT:
  // Trim text inputs.
  // ============================================================
  name: z.string().trim().min(2).max(120),

  key: z.string().trim().regex(/^[A-Za-z][A-Za-z0-9]{1,9}$/),

  description: z.string().trim().max(2000).optional(),

  members: z.array(z.string()).optional(),
});

export const taskSchema = z.object({
  // ============================================================
  // SECURITY IMPROVEMENT:
  // Trim text inputs.
  // ============================================================
  title: z.string().trim().min(1).max(180),

  description: z.string().trim().max(10000).optional(),

  status: z.enum([
    'backlog',
    'todo',
    'in_progress',
    'done',
  ]).optional(),

  priority: z.enum([
    'low',
    'medium',
    'high',
    'urgent',
  ]).optional(),

  assignee: z.string().nullable().optional(),

  labels: z.array(
    z.string().trim().min(1).max(30),
  ).max(10).optional(),

  dueDate: z.coerce.date().nullable().optional(),
});

export const commentSchema = z.object({
  // ============================================================
  // SECURITY IMPROVEMENT:
  // Trim comments before validation.
  // ============================================================
  body: z.string().trim().min(1).max(5000),
});