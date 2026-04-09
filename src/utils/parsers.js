export const parseBoolean = (value) => {
    if (typeof value === 'boolean') {
        return value;
    }
    if (typeof value === 'string') {
        const normalized = value.trim().toLowerCase();
        if (normalized === 'true' || normalized === 'on' || normalized === '1') {
            return true;
        }
        if (normalized === 'false' || normalized === 'off' || normalized === '0') {
            return false;
        }
    }
    return Boolean(value);
};
