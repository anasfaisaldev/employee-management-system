export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  console.error(error);
  if (error.name === 'ValidationError') {
    const errors = Object.fromEntries(Object.entries(error.errors).map(([key, value]) => [key, value.message]));
    return res.status(400).json({ success: false, message: 'Please check the employee details.', errors });
  }
  res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
}
