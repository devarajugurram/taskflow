import mongoose from "mongoose";
import Task from "../models/Task.js";
import { AppError } from "../utils/appError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const VALID_STATUS = ["TODO", "IN_PROGRESS", "DONE"];
const VALID_PRIORITY = ["LOW", "MEDIUM", "HIGH"];

function validateTaskPayload(body, partial = false) {
  const { title, description, status, priority, dueDate } = body;

  if (!partial || title !== undefined) {
    if (!title?.trim()) throw new AppError("Title is required", 400);
  }

  if (!partial || dueDate !== undefined) {
    if (!dueDate || Number.isNaN(new Date(dueDate).getTime())) {
      throw new AppError("A valid due date is required", 400);
    }
  }

  if (status !== undefined && !VALID_STATUS.includes(status)) {
    throw new AppError("Invalid status", 400);
  }

  if (priority !== undefined && !VALID_PRIORITY.includes(priority)) {
    throw new AppError("Invalid priority", 400);
  }

  if (description !== undefined && description.length > 1000) {
    throw new AppError("Description must be at most 1000 characters", 400);
  }
}

export const createTask = asyncHandler(async (req, res) => {
  validateTaskPayload(req.body);

  const task = await Task.create({
    userId: req.user._id,
    title: req.body.title.trim(),
    description: req.body.description?.trim() || "",
    status: req.body.status || "TODO",
    priority: req.body.priority || "MEDIUM",
    dueDate: new Date(req.body.dueDate)
  });

  res.status(201).json({ success: true, task });
});

export const getTasks = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 8, 1), 50);
  const { search, status, priority, sortBy = "createdAt", sortOrder = "desc" } = req.query;

  const filter = { userId: req.user._id };

  if (status && status !== "ALL") {
    if (!VALID_STATUS.includes(status)) throw new AppError("Invalid status filter", 400);
    filter.status = status;
  }

  if (priority && priority !== "ALL") {
    if (!VALID_PRIORITY.includes(priority)) throw new AppError("Invalid priority filter", 400);
    filter.priority = priority;
  }

  if (search?.trim()) {
    filter.title = { $regex: search.trim(), $options: "i" };
  }

  const allowedSortFields = ["dueDate", "priority", "createdAt"];
  const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
  const safeSortOrder = sortOrder === "asc" ? 1 : -1;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort({ [safeSortBy]: safeSortOrder })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Task.countDocuments(filter)
  ]);

  res.json({
    success: true,
    tasks,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
});

export const getTask = asyncHandler(async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError("Invalid task id", 400));
  }

  const task = await Task.findOne({
    _id: req.params.id,
    userId: req.user._id
  });

  if (!task) return next(new AppError("Task not found", 404));

  res.json({ success: true, task });
});

export const updateTask = asyncHandler(async (req, res, next) => {
  validateTaskPayload(req.body, true);

  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError("Invalid task id", 400));
  }

  const update = {};

  if (req.body.title !== undefined) update.title = req.body.title.trim();
  if (req.body.description !== undefined) update.description = req.body.description.trim();
  if (req.body.status !== undefined) update.status = req.body.status;
  if (req.body.priority !== undefined) update.priority = req.body.priority;
  if (req.body.dueDate !== undefined) update.dueDate = new Date(req.body.dueDate);

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    update,
    { new: true, runValidators: true }
  );

  if (!task) return next(new AppError("Task not found", 404));

  res.json({ success: true, task });
});

export const deleteTask = asyncHandler(async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError("Invalid task id", 400));
  }

  const task = await Task.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id
  });

  if (!task) return next(new AppError("Task not found", 404));

  res.json({ success: true, message: "Task deleted successfully" });
});

export const updateTaskStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;

  if (!VALID_STATUS.includes(status)) {
    return next(new AppError("Invalid status", 400));
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError("Invalid task id", 400));
  }

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { status },
    { new: true, runValidators: true }
  );

  if (!task) return next(new AppError("Task not found", 404));

  res.json({ success: true, task });
});
