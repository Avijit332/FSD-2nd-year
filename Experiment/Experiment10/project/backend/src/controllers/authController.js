const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const CompanyProfile = require('../models/CompanyProfile');
const StudentProfile = require('../models/StudentProfile');
const { ApiError, asyncHandler } = require('../utils/apiHelpers');

function generateToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function formatSafeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

/**
 * POST /api/auth/register
 * Registers a new student or recruiter/TPO account.
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, companyName } = req.body;

  if (!name || !name.trim() || name.trim().length < 2) {
    throw new ApiError(400, 'Please enter your full name (at least 2 characters).');
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    throw new ApiError(400, 'Please enter a valid email address.');
  }
  if (!password || String(password).length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters long.');
  }
  if (!['student', 'recruiter'].includes(role)) {
    throw new ApiError(400, 'Role must be either "student" or "recruiter".');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  const passwordHash = await bcrypt.hash(String(password), 10);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role,
  });

  // Create a starter CompanyProfile for recruiters if company name was provided
  if (role === 'recruiter' && companyName && companyName.trim()) {
    await CompanyProfile.create({
      user: user._id,
      companyName: companyName.trim(),
      hrContactEmail: normalizedEmail,
    });
  }

  const token = generateToken(user);

  res.status(201).json({
    success: true,
    message: 'Account registered successfully.',
    data: {
      token,
      user: formatSafeUser(user),
    },
  });
});

/**
 * POST /api/auth/login
 * Authenticates an existing user and returns a signed JWT.
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, 'Please provide both email and password.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user || !user.isActive) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await bcrypt.compare(String(password), user.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = generateToken(user);

  let hasProfile = false;
  if (user.role === 'student') {
    hasProfile = Boolean(await StudentProfile.exists({ user: user._id }));
  } else if (user.role === 'recruiter') {
    hasProfile = Boolean(await CompanyProfile.exists({ user: user._id }));
  }

  res.json({
    success: true,
    message: 'Logged in successfully.',
    data: {
      token,
      user: { ...formatSafeUser(user), hasProfile },
    },
  });
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's safe profile summary.
 */
const getMe = asyncHandler(async (req, res) => {
  let hasProfile = false;
  if (req.user.role === 'student') {
    hasProfile = Boolean(await StudentProfile.exists({ user: req.user._id }));
  } else if (req.user.role === 'recruiter') {
    hasProfile = Boolean(await CompanyProfile.exists({ user: req.user._id }));
  }

  res.json({
    success: true,
    message: 'Authenticated user retrieved.',
    data: {
      user: { ...formatSafeUser(req.user), hasProfile },
    },
  });
});

/**
 * POST /api/auth/logout
 * Stateless JWT logout confirmation; client removes stored token.
 */
const logout = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully. Please clear your session token on the client.',
    data: {},
  });
});

module.exports = { register, login, getMe, logout };
