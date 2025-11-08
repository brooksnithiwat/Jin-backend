import * as svc from "../services/portfolioServiceV2.js";

export async function createDraftV2(req, res) {
  try {
    const portfolio = await svc.createDraftV2(req.user.id, req.body, req.files);
    return res.status(201).json({ message: "Draft saved", data: portfolio });
  } catch (err) {
    console.error("Create draft v2 error:", err);
    if (err instanceof Error && /Only image files/i.test(err.message)) {
      return res.status(400).json({ message: err.message });
    }
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "Each image must be ≤ 10MB" });
    }
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function submitV2(req, res) {
  try {
    const p = await svc.submitV2(req.params.id, req.user.id);
    return res.json({ message: "Submitted for review", data: p });
  } catch (err) {
    console.error("Submit v2 error:", err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}
