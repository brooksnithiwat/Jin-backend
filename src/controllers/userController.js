import * as userService from "../services/userService.js";

export async function getRoot(req, res) {
  return res.json(req.user);
}

export async function listPending(req, res) {
  try {
    const users = await userService.listPendingUsers();
    return res.json(users);
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function approveUser(req, res) {
  try {
    const user = await userService.approveUserById(req.params.id);
    return res.json({ message: "User approved", user });
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function getMe(req, res) {
  try {
    const me = await userService.getMe(req.user.id);
    return res.json(me);
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function updateProfile(req, res) {
  try {
    const updated = await userService.updateProfile(req.user.id, req.body, req.file);
    return res.json({ message: "Profile updated", user: updated });
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}
