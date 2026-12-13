const httpError = (status, message) => Object.assign(new Error(message), { status });

// Positive integer from a route parameter, or a 404
const parseId = (value) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 2147483647) throw httpError(404, 'Not found');
  return n;
};

module.exports = { httpError, parseId };
