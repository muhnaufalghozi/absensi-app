const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      message: 'Akses ditolak. Hanya admin yang bisa melakukan ini',
    });
  }
  next();
};

const isGuru = (req, res, next) => {
  if (req.user.role !== 'guru' && req.user.role !== 'admin') {
    return res.status(403).json({
      message: 'Akses ditolak. Hanya guru yang bisa melakukan ini',
    });
  }
  next();
};

module.exports = { isAdmin, isGuru };