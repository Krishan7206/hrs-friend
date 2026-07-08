const authService = require('../services/auth.service');
const { successResponse } = require('../utils/apiResponse.util');
const logger = require('../config/logger');

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    res.cookie('accessToken', result.accessToken, COOKIE_OPTIONS);
    res.cookie('refreshToken', result.refreshToken, { ...COOKIE_OPTIONS, maxAge: 30 * 24 * 60 * 60 * 1000 });
    return successResponse(res, {
      statusCode: 201,
      message: 'Registration successful',
      data: { user: result.user, accessToken: result.accessToken },
    });
  } catch (err) { next(err); }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body.email, req.body.password);
    res.cookie('accessToken', result.accessToken, COOKIE_OPTIONS);
    res.cookie('refreshToken', result.refreshToken, { ...COOKIE_OPTIONS, maxAge: 30 * 24 * 60 * 60 * 1000 });
    return successResponse(res, {
      message: 'Login successful',
      data: { user: result.user, accessToken: result.accessToken },
    });
  } catch (err) { next(err); }
};

const logout = async (req, res, next) => {
  try {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    return successResponse(res, { message: 'Logged out successfully' });
  } catch (err) { next(err); }
};

const getMe = async (req, res, next) => {
  try {
    return successResponse(res, { message: 'User profile fetched', data: req.user });
  } catch (err) { next(err); }
};

const forgotPassword = async (req, res, next) => {
  try {
    const result = await authService.forgotPassword(req.body.email);
    return successResponse(res, { message: result.message, data: result });
  } catch (err) { next(err); }
};

const resetPassword = async (req, res, next) => {
  try {
    const result = await authService.resetPassword(req.body.token, req.body.password);
    return successResponse(res, { message: result.message });
  } catch (err) { next(err); }
};

const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    const result = await authService.refreshAccessToken(token);
    res.cookie('accessToken', result.accessToken, COOKIE_OPTIONS);
    return successResponse(res, { message: 'Token refreshed', data: result });
  } catch (err) { next(err); }
};

const updateProfile = async (req, res, next) => {
  try {
    const user = await authService.updateProfile(req.user._id, req.body);
    return successResponse(res, { message: 'Profile updated', data: user });
  } catch (err) { next(err); }
};

const changePassword = async (req, res, next) => {
  try {
    const result = await authService.changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
    return successResponse(res, { message: result.message });
  } catch (err) { next(err); }
};

module.exports = { register, login, logout, getMe, forgotPassword, resetPassword, refreshToken, updateProfile, changePassword };
