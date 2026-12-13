
import { run, get } from '../db.js';

export async function findOrCreateUser(email) {
    const normalizedEmail = email.trim().toLowerCase();

    await run(
        `INSERT OR IGNORE INTO Users (email)
         VALUES (?)`,
        [normalizedEmail]
    );

    return findUserByEmail(normalizedEmail);
}

export async function findUserByEmail(email) {
    return get(
        `SELECT user_id, email, created_at
         FROM Users
         WHERE email = ?`,
        [email.trim().toLowerCase()]
    );
}
