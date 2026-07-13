import type { Request, Response } from 'express';
import { ProjectModel } from '../models/project.js';
import { TaskModel } from '../models/task.js';
import { ActivityLogModel } from '../models/activity-log.js';
import { respond } from '../utils/api.js';

export const dashboard = async (req: Request, res: Response) => {
  const userId = req.user!.id;

  // ============================================================
  // PERFORMANCE FIX:
  // Use .lean() because these documents are only being read.
  // This avoids creating full Mongoose document instances.
  // ============================================================
  const projects = await ProjectModel.find({
    $or: [{ owner: userId }, { members: userId }],
    archivedAt: null,
  })
    .sort({ updatedAt: -1 })
    .limit(6)
    .lean();

  const projectIds = projects.map((project) => project._id);

  // ============================================================
  // PERFORMANCE FIX:
  // Replace N+1 countDocuments() calls with a single aggregation.
  // ============================================================
  const completedCounts = await TaskModel.aggregate([
    {
      $match: {
        project: { $in: projectIds },
        status: 'done',
      },
    },
    {
      $group: {
        _id: '$project',
        count: { $sum: 1 },
      },
    },
  ]);

  const completedTaskCount = completedCounts.reduce(
    (total, item) => total + item.count,
    0,
  );

  const [assignedTasks, activity] = await Promise.all([
    TaskModel.find({
      assignee: userId,
      status: { $ne: 'done' },
    })
      .populate('project', 'name key')
      .sort({ dueDate: 1 })
      .limit(8)
      .lean(),

    ActivityLogModel.find({
      project: { $in: projectIds },
    })
      .populate('actor', 'name avatarUrl')
      .populate('project', 'name key')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),
  ]);

  return respond(res, 200, 'Dashboard retrieved', {
    statistics: {
      projects: projects.length,
      assignedTasks: assignedTasks.length,
      completedTasks: completedTaskCount,
    },

    projects,
    assignedTasks,
    activity,
  });
};