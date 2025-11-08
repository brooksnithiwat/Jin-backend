import Portfolio from "../models/Portfolio.js";
import mongoose from "mongoose";

function normalizeV2Status(p) {
  if (p.statusV2) return;
  if (p.status === "approved") p.statusV2 = "Approved";
  else if (p.status === "rejected") p.statusV2 = "Rejected";
  else p.statusV2 = "Pending";
}

export async function createPortfolio(ownerId, { title, desc, fileUrl, visibility }) {
  const portfolio = await Portfolio.create({
    owner: ownerId,
    title,
    description: desc,
    fileUrl: fileUrl || null,
    visibility: visibility || "private",
    status: "submitted",
    statusV2: "Draft",
  });
  return portfolio;
}

export async function getMyPortfolios(ownerId) {
  return Portfolio.find({ owner: ownerId }).sort({ createdAt: -1 });
}

export async function updateVisibility(portfolioId, visibility, userId) {
  if (!["public", "private"].includes(visibility)) {
    const err = new Error("Invalid visibility value");
    err.status = 400;
    throw err;
  }

  const portfolio = await Portfolio.findById(portfolioId);
  if (!portfolio) {
    const err = new Error("Portfolio not found");
    err.status = 404;
    throw err;
  }

  if (portfolio.owner.toString() !== userId) {
    const err = new Error("You cannot change this portfolio");
    err.status = 403;
    throw err;
  }

  if (visibility === "public" && portfolio.statusV2 !== "Approved") {
    const err = new Error("Only Approved portfolios can be set to public");
    err.status = 400;
    throw err;
  }

  portfolio.visibility = visibility;
  await portfolio.save();
  return portfolio;
}

export async function listPendingForReview() {
  return Portfolio.find({ statusV2: "Pending" }).populate("owner", "displayName email");
}

export async function advisorApprove(id, reviewerId, comment) {
  const portfolio = await Portfolio.findById(id);
  if (!portfolio) {
    const err = new Error("Not found");
    err.status = 404;
    throw err;
  }
  normalizeV2Status(portfolio);
  if (portfolio.statusV2 !== "Pending") {
    const err = new Error("Only Pending allowed");
    err.status = 400;
    throw err;
  }
  portfolio.statusV2 = "InProcess";
  portfolio.reviewer = reviewerId;
  portfolio.reviewComment = comment || "";
  await portfolio.save();
  return portfolio;
}

export async function advisorReject(id, reviewerId, comment) {
  const portfolio = await Portfolio.findById(id);
  if (!portfolio) {
    const err = new Error("Not found");
    err.status = 404;
    throw err;
  }
  normalizeV2Status(portfolio);
  portfolio.statusV2 = "Rejected";
  portfolio.reviewer = reviewerId;
  portfolio.reviewComment = comment || "No comment";
  portfolio.revision = (portfolio.revision ?? 0) + 1;
  await portfolio.save();
  return portfolio;
}

export async function finalApprove(id, comment) {
  const portfolio = await Portfolio.findById(id);
  if (!portfolio) {
    const err = new Error("Not found");
    err.status = 404;
    throw err;
  }
  normalizeV2Status(portfolio);
  if (!["InProcess", "Pending"].includes(portfolio.statusV2)) {
    const err = new Error("Only InProcess/Pending can be approved");
    err.status = 400;
    throw err;
  }
  portfolio.statusV2 = "Approved";
  portfolio.reviewComment = comment || "";
  await portfolio.save();
  return portfolio;
}

export async function finalReject(id, comment) {
  const portfolio = await Portfolio.findById(id);
  if (!portfolio) {
    const err = new Error("Not found");
    err.status = 404;
    throw err;
  }
  normalizeV2Status(portfolio);
  portfolio.statusV2 = "Rejected";
  portfolio.reviewComment = comment || "";
  portfolio.revision = (portfolio.revision ?? 0) + 1;
  await portfolio.save();
  return portfolio;
}

export async function searchPublic({ q, year, category, page = 1, limit = 12 }) {
  const filter = { visibility: "public", statusV2: "Approved" };
  if (year) filter.year = Number(year);
  if (category) filter.category = String(category).trim();
  if (q) {
    const regex = new RegExp(String(q).trim(), "i");
    filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
  }
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Portfolio.find(filter).populate("owner", "displayName email university role").sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Portfolio.countDocuments(filter),
  ]);
  return { page: Number(page), limit: Number(limit), total, items };
}

export async function getPublicById(id) {
  const p = await Portfolio.findOne({ _id: id, visibility: "public", statusV2: "Approved" }).populate("owner", "displayName email role");
  if (!p) {
    const err = new Error("Not found or not public");
    err.status = 404;
    throw err;
  }
  return p;
}

export async function editPortfolio(id, userId, { title, description, year, category }) {
  const p = await Portfolio.findById(id);
  if (!p) {
    const err = new Error("Not found");
    err.status = 404;
    throw err;
  }
  if (p.owner.toString() !== userId) {
    const err = new Error("Not yours");
    err.status = 403;
    throw err;
  }
  if (!["Draft", "Rejected"].includes(p.statusV2)) {
    const err = new Error("Only Draft/Rejected can be edited");
    err.status = 400;
    throw err;
  }

  if (title !== undefined) p.title = title;
  if (description !== undefined) p.description = description;
  if (category !== undefined) p.category = category;
  if (year !== undefined) {
    const y = Number(year);
    if (!Number.isInteger(y) || y < 1900 || y > 3000) {
      const err = new Error("Year must be a valid year");
      err.status = 400;
      throw err;
    }
    p.year = y;
  }

  p.reviewComment = "";
  await p.save();
  return p;
}

export async function getUserPublicPortfolios(userId, reqUserId, { q, year, category }) {
  const filter = { owner: userId, statusV2: "Approved" };
  if (!reqUserId || reqUserId !== userId) filter.visibility = "public";
  if (year) filter.year = Number(year);
  if (category) filter.category = String(category).trim();
  if (q) {
    const regex = new RegExp(String(q).trim(), "i");
    filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
  }
  const items = await Portfolio.find(filter).populate("owner", "displayName email university role").sort({ createdAt: -1 });
  return items;
}
