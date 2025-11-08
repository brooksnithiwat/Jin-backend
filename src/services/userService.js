import User from "../models/User.js";

export async function getUserFromToken(payload) {
  // payload = { id, role }
  if (!payload?.id) return null;
  const u = await User.findById(payload.id).select("-password -resetPasswordToken -resetPasswordExpires");
  return u;
}

export async function listPendingUsers() {
  return User.find({ status: "pending" }).select("-password");
}

export async function approveUserById(id) {
  const user = await User.findByIdAndUpdate(id, { status: "approved" }, { new: true }).select("-password");
  return user;
}

export async function getMe(userId) {
  return User.findById(userId).select("-password -resetPasswordToken -resetPasswordExpires");
}

export async function updateProfile(userId, body, file) {
  const {
    displayName,
    bio,
    contactEmail,
    phone,
    linkedin,
    github,
    facebook,
    website,
  } = body;

  const u = await User.findById(userId);
  if (!u) {
    const err = new Error("User not found");
    err.status = 404;
    throw err;
  }

  if (displayName !== undefined) u.displayName = displayName;
  if (bio !== undefined) u.bio = bio;
  if (contactEmail !== undefined) u.contactEmail = contactEmail;
  if (phone !== undefined) u.phone = phone;

  u.socialLinks = {
    linkedin: linkedin ?? u.socialLinks?.linkedin,
    github: github ?? u.socialLinks?.github,
    facebook: facebook ?? u.socialLinks?.facebook,
    website: website ?? u.socialLinks?.website,
  };

  if (file?.path) u.profileImageUrl = file.path;

  await u.save();

  const safe = u.toObject();
  delete safe.password;
  delete safe.resetPasswordToken;
  delete safe.resetPasswordExpires;
  return safe;
}
