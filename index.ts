router.post(
  '/projects/:projectId/tasks',
  requireAuth,
  requireProjectAccess,
  asyncHandler(tasks.createTask),
);

// =========================
// SECURITY FIX:
// Added requireTaskAccess middleware.
// Previously only authentication was checked,
// allowing any logged-in user to access tasks
// by guessing the task ID (IDOR vulnerability).
// =========================
router.get(
  '/tasks/:taskId',
  requireAuth,
  requireTaskAccess,
  asyncHandler(tasks.getTask),
);

router.patch(
  '/tasks/:taskId',
  requireAuth,
  requireTaskAccess,
  asyncHandler(tasks.updateTask),
);

router.delete(
  '/tasks/:taskId',
  requireAuth,
  requireTaskAccess,
  asyncHandler(tasks.deleteTask),
);