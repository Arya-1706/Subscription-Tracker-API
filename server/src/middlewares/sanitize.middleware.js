const sanitizeValue = (value) => {
    if (Array.isArray(value)) {
        value.forEach(sanitizeValue);
        return;
    }

    if (value !== null && typeof value === 'object') {
        Object.keys(value).forEach((key) => {
            if (key.startsWith('$') || key.includes('.')) {
                delete value[key];
            } else {
                sanitizeValue(value[key]);
            }
        });
    }
};

const sanitize = (req, res, next) => {
    sanitizeValue(req.body);
    next();
};

export default sanitize;