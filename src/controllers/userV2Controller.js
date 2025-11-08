import * as userService from "../services/userService.js";

export async function patchMeV2(req, res) {
  try {
    const { displayName } = req.body;
    const u = await userService.getMe(req.user.id);
    if (!u) return res.status(404).json({ message: "User not found" });
    u.displayName = displayName ?? u.displayName;
    await u.save();
    return res.json({ message: "updated", user: u });
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function postAvatarV2(req, res) {
  try {
    const u = await userService.getMe(req.user.id);
    if (!u) return res.status(404).json({ message: "User not found" });
    u.avatar = req.file.path;
    await u.save();
    return res.json({ message: "avatar updated", user: u });
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}
