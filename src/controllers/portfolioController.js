import * as portfolioService from "../services/portfolioService.js";

export async function createPortfolio(req, res) {
  try {
    const p = await portfolioService.createPortfolio(req.user.id, req.body);
    return res.status(201).json({ message: "Portfolio created", data: p });
  } catch (err) {
    console.error("Create portfolio error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function getMine(req, res) {
  try {
    const list = await portfolioService.getMyPortfolios(req.user.id);
    return res.json(list);
  } catch (err) {
    console.error("Get my portfolio error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function updateVisibility(req, res) {
  try {
    const portfolio = await portfolioService.updateVisibility(req.params.id, req.body.visibility, req.user.id);
    return res.json({ message: "Visibility updated", data: portfolio });
  } catch (err) {
    console.error("Update visibility error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function listPending(req, res) {
  try {
    const list = await portfolioService.listPendingForReview();
    return res.json(list);
  } catch (err) {
    console.error("review/pending error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function advisorApprove(req, res) {
  try {
    const portfolio = await portfolioService.advisorApprove(req.params.id, req.user.id, req.body?.comment);
    return res.json({ message: "Forwarded to SuperAdmin", portfolio });
  } catch (err) {
    console.error("review/approve error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function advisorReject(req, res) {
  try {
    const portfolio = await portfolioService.advisorReject(req.params.id, req.user.id, req.body?.comment);
    return res.json({ message: "Rejected", portfolio });
  } catch (err) {
    console.error("review/reject error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function finalApprove(req, res) {
  try {
    const portfolio = await portfolioService.finalApprove(req.params.id, req.body?.comment);
    return res.json({ message: "Final Approved", portfolio });
  } catch (err) {
    console.error("final/approve error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function finalReject(req, res) {
  try {
    const portfolio = await portfolioService.finalReject(req.params.id, req.body?.comment);
    return res.json({ message: "Final Rejected", portfolio });
  } catch (err) {
    console.error("final/reject error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function publicSearch(req, res) {
  try {
    const out = await portfolioService.searchPublic(req.query);
    return res.json(out);
  } catch (err) {
    console.error("public search error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function getPublicById(req, res) {
  try {
    const p = await portfolioService.getPublicById(req.params.id);
    return res.json(p);
  } catch (err) {
    console.error("get public by id error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function edit(req, res) {
  try {
    const p = await portfolioService.editPortfolio(req.params.id, req.user.id, req.body);
    return res.json({ message: "Updated draft", data: p });
  } catch (err) {
    console.error("edit error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function getUserPortfolios(req, res) {
  try {
    const items = await portfolioService.getUserPublicPortfolios(req.params.userId, req.user?.id, req.query);
    return res.json(items);
  } catch (err) {
    console.error("filter by user error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}
