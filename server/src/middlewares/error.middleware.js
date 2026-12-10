
const errorMiddleware = (err, req, res, next) => {
    console.error(err);

    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';

    // Mongoose invalid ObjectId
    if (err.name === 'CastError') {
        statusCode = 404;
        message = 'Resource not found';
    }

    // Mongoose duplicate key
    if (err.code === 11000) {
        statusCode = 400;
        message = 'Duplicate field value entered';
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = Object.values(err.errors)
            .map(error => error.message)
            .join(', ');
    }

    // Invalid JSON request body
    if (
        err instanceof SyntaxError &&
        err.status === 400 &&
        'body' in err
    ) {
        statusCode = 400;
        message = 'Invalid JSON request body';
    }

    // Hide internal error details in production
    if (statusCode >= 500 && process.env.NODE_ENV === 'production') {
        message = 'Internal Server Error';
    }

    res.status(statusCode).json({
        success: false,
        error: message,
    });
};

export default errorMiddleware;
