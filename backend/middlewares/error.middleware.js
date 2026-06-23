const errorMiddleware = (err, req, res, next) => {
  console.error('Express Error interceptor:', err);
  
  let status = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Handle Mongoose CastError (e.g. invalid ObjectId)
  if (err.name === 'CastError') {
    status = 400;
    message = `Invalid format for field "${err.path}": "${err.value}". Expected ${err.kind}.`;
  }

  // Handle Mongoose Validation Error
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map(val => val.message).join(', ');
  }

  res.status(status).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
};

module.exports = errorMiddleware;
