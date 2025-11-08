import Portfolio from "../models/Portfolio.js";

export async function createDraftV2(userId, { title, description, year, category }, files) {
  if (!title) {
    const err = new Error("Title is required");
    err.status = 400;
    throw err;
  }
  if (!year) {
    const err = new Error("Year is required");
    err.status = 400;
    throw err;
  }
  if (!category) {
    const err = new Error("Category is required");
    err.status = 400;
    throw err;
  }

  const yearNum = Number(year);
  if (!Number.isInteger(yearNum) || yearNum < 1900 || yearNum > 3000) {
    const err = new Error("Year must be a valid year");
    err.status = 400;
    throw err;
  }

  const imgFiles = files?.images || [];
  if (imgFiles.length < 1) {
    const err = new Error("At least one image is required");
    err.status = 400;
    throw err;
  }
  if (imgFiles.length > 10) {
    const err = new Error("Maximum 10 images allowed");
    err.status = 400;
    throw err;
  }

  const images = imgFiles.map((f) => `uploads/portfolio_v2/${f.filename}`);

  const portfolio = await Portfolio.create({
    owner: userId,
    title,
    description: description || "",
    year: yearNum,
    category,
    images,
    coverImageUrl: images[0],
    statusV2: "Draft",
    visibility: "private",
  });

  return portfolio;
}

export async function submitV2(id, userId) {
  const p = await Portfolio.findById(id);
  if (!p) {
    const err = new Error("Portfolio not found");
    err.status = 404;
    throw err;
  }

  if (p.owner.toString() !== userId) {
    const err = new Error("Not your portfolio");
    err.status = 403;
    throw err;
  }

  if (!["Draft", "Rejected"].includes(p.statusV2)) {
    const err = new Error("Only Draft/Rejected can be submitted");
    err.status = 400;
    throw err;
  }

  if (!Array.isArray(p.images) || p.images.length < 1) {
    const err = new Error("At least one image is required before submit");
    err.status = 400;
    throw err;
  }

  if (p.statusV2 === "Rejected") p.revision = (p.revision ?? 0) + 1;

  p.statusV2 = "Pending";
  p.reviewComment = "";
  await p.save();

  return p;
}
