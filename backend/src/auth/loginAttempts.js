const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

const attempts = new Map();

export function isLoginBlocked(email) {
    const key = email.trim().toLowerCase();
    const record = attempts.get(key);

    if (!record) {
        return false;
    }

    if (Date.now() - record.firstAttemptAt >= WINDOW_MS) {
        attempts.delete(key);
        return false;
    }

    return record.count >= MAX_FAILED_ATTEMPTS;
}

export function recordFailedLogin(email) {
    const key = email.trim().toLowerCase();
    const now = Date.now();
    let record = attempts.get(key);

    if (!record || now - record.firstAttemptAt >= WINDOW_MS) {
        record = {
            count: 0,
            firstAttemptAt: now
        };
    }

    record.count += 1;
    attempts.set(key, record);

    return record.count;
}

export function resetLoginAttempts(email) {
    attempts.delete(email.trim().toLowerCase());
}

export function clearLoginAttempts() {
    attempts.clear();
}
