const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  // Internal details (SQL errors etc.) stay in the server log
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? 'Server Error' : err.message });
};

module.exports = errorHandler;
