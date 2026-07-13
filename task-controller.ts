export const updateTask = async (req: Request, res: Response) => {

  // ==============================
  // SECURITY FIX:
  // Validate incoming data using the existing Zod schema.
  // This prevents Mass Assignment attacks by allowing only
  // fields defined in taskSchema.
  // ==============================
  const values = taskSchema.partial().parse(req.body);

  const task = await TaskModel.findByIdAndUpdate(
    req.params.taskId,
    values,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!task)
    return respond(res, 404, 'Task not found');

  await recordActivity(req.user!.id, 'task.updated', {
    project: task.project.toString(),
    task: task.id,
    metadata: {
      fields: Object.keys(values),
    },
  });

  if (
    typeof values.assignee === 'string' &&
    values.assignee !== req.user!.id
  ) {
    await notify(
      values.assignee,
      'assignment',
      `You were assigned "${task.title}"`,
      `/tasks/${task.id}`,
    );
  }

  return respond(res, 200, 'Task updated', task);
};