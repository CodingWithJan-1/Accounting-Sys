export const authorizeRole = (roles) => (req, res, next) => {
  const { role } = req.user; // Extract role from the decoded JWT
  if (!roles.includes(role)) {
    return res.status(403).json({ message: 'Forbidden: You do not have access to this resource' });
  }
  next();
};