import * as authService from "../services/authService.js";

export async function register(req, res) {
  try {
    const body = req.body || {};
    if (!body.email || !body.password) {
      console.warn('authController.register: missing email or password', { bodyKeys: Object.keys(body) });
      return res.status(400).json({ message: 'email and password are required' });
    }

    const result = await authService.register({
      email: body.email,
      password: body.password,
      displayName: body.displayName,
      role: body.role,
      files: req.files,
    });
    return res.status(201).json(result);
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function login(req, res) {
  try {
    const body = req.body || {};
    if (!body.email || !body.password) {
      console.warn('authController.login: missing email or password', { bodyKeys: Object.keys(body) });
      return res.status(400).json({ message: 'email and password are required' });
    }

    const result = await authService.login({ email: body.email, password: body.password });
    return res.json(result);
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export function logout(req, res) {
  return res.json({ message: "Logout successful — clear token on client." });
}

export async function forgotPassword(req, res) {
  try {
    const body = req.body || {};
    if (!body.email) {
      console.warn('authController.forgotPassword: missing email', { bodyKeys: Object.keys(body) });
      return res.status(400).json({ message: 'email is required' });
    }

    const result = await authService.forgotPassword({ email: body.email });
    return res.json(result);
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export async function resetPassword(req, res) {
  try {
    const body = req.body || {};
    if (!body.token || !body.newPassword) {
      console.warn('authController.resetPassword: missing token or newPassword', { bodyKeys: Object.keys(body) });
      return res.status(400).json({ message: 'token and newPassword are required' });
    }

    const result = await authService.resetPassword({ token: body.token, newPassword: body.newPassword });
    return res.json(result);
  } catch (err) {
    console.error(err);
    return res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}
