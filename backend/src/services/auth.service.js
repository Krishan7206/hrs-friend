const userRepository = require('../repositories/user.repository');
const { generateAccessToken, generateRefreshToken, generateResetToken, verifyResetToken } = require('../utils/jwt.util');
const { AppError } = require('../middlewares/errorHandler.middleware');
const logger = require('../config/logger');

class AuthService {
  async register(data) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) {
      throw new AppError('An account with this email already exists', 409);
    }

    const user = await userRepository.create(data);
    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id });

    // Store refresh token
    await userRepository.update(user._id, { refreshToken });

    return { user: this._sanitizeUser(user), accessToken, refreshToken };
  }

  async login(email, password) {
    const user = await userRepository.findByEmail(email, '+password');
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    if (!user.isActive) {
      throw new AppError('Your account has been deactivated. Contact your administrator.', 401);
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id });

    await userRepository.update(user._id, { refreshToken, lastLogin: new Date() });

    logger.info(`User logged in: ${user.email} (${user.role})`);

    return { user: this._sanitizeUser(user), accessToken, refreshToken };
  }

  async forgotPassword(email) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      // Security: don't reveal if email exists
      return { message: 'If an account exists with that email, a reset link has been sent.' };
    }

    const resetToken = generateResetToken({ id: user._id, email: user.email });
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await userRepository.update(user._id, {
      passwordResetToken: resetToken,
      passwordResetExpires: resetExpires,
    });

    logger.info(`Password reset requested for: ${email}`);

    // In production, send email with resetToken. For now return it.
    return {
      message: 'If an account exists with that email, a reset link has been sent.',
      resetToken, // Remove this in production
    };
  }

  async resetPassword(token, newPassword) {
    let decoded;
    try {
      decoded = verifyResetToken(token);
    } catch (err) {
      throw new AppError('Invalid or expired reset token', 400);
    }

    const user = await userRepository.findById(decoded.id, '+passwordResetToken +passwordResetExpires');
    if (!user || user.passwordResetToken !== token || user.passwordResetExpires < new Date()) {
      throw new AppError('Invalid or expired reset token', 400);
    }

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    logger.info(`Password reset successful for user: ${user.email}`);
    return { message: 'Password reset successful. You can now log in.' };
  }

  async refreshAccessToken(refreshToken) {
    const { verifyRefreshToken } = require('../utils/jwt.util');
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    const user = await userRepository.findById(decoded.id, '+refreshToken');
    if (!user || user.refreshToken !== refreshToken) {
      throw new AppError('Invalid refresh token', 401);
    }

    const newAccessToken = generateAccessToken({ id: user._id, role: user.role });
    return { accessToken: newAccessToken };
  }

  async updateProfile(userId, data) {
    const allowedFields = ['firstName', 'lastName', 'phone', 'department', 'avatar'];
    const filtered = Object.fromEntries(
      Object.entries(data).filter(([k]) => allowedFields.includes(k))
    );
    return userRepository.update(userId, filtered);
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await userRepository.findById(userId, '+password');
    const isValid = await user.comparePassword(currentPassword);
    if (!isValid) {
      throw new AppError('Current password is incorrect', 400);
    }
    user.password = newPassword;
    await user.save();
    return { message: 'Password changed successfully' };
  }

  _sanitizeUser(user) {
    const u = user.toObject ? user.toObject() : user;
    delete u.password;
    delete u.refreshToken;
    delete u.passwordResetToken;
    delete u.passwordResetExpires;
    return u;
  }
}

module.exports = new AuthService();
