import Task from "../models/Task.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [total, completed, statusBreakdown, priorityBreakdown, overdue] =
    await Promise.all([
      Task.countDocuments({ userId }),
      Task.countDocuments({ userId, status: "DONE" }),
      Task.aggregate([
        { $match: { userId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      Task.aggregate([
        { $match: { userId } },
        { $group: { _id: "$priority", count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      Task.countDocuments({
        userId,
        dueDate: { $lt: new Date() },
        status: { $ne: "DONE" }
      })
    ]);

  const pending = total - completed;
  const completionPercentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  const statuses = ["TODO", "IN_PROGRESS", "DONE"].map((status) => ({
    name: status,
    value: statusBreakdown.find((item) => item._id === status)?.count || 0
  }));

  const priorities = ["LOW", "MEDIUM", "HIGH"].map((priority) => ({
    name: priority,
    value: priorityBreakdown.find((item) => item._id === priority)?.count || 0
  }));

  res.json({
    success: true,
    analytics: {
      total,
      completed,
      pending,
      overdue,
      completionPercentage,
      statuses,
      priorities
    }
  });
});
