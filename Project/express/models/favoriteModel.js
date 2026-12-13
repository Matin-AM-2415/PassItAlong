import { run, all } from '../db.js';
import { findOrCreateUser, findUserByEmail } from './userModel.js';

export async function getFavorites(email) {
    const user = await findUserByEmail(email);
    if (!user) return [];
    return all(
        `SELECT
            Listings.listing_id,
            Listings.title,
            Listings.description,
            Listings.price,
            Listings.condition,
            Listings.created_at,
            Users.email AS seller_email,
            Categories.name AS category_name
         FROM Favorites
         JOIN Listings ON Favorites.listing_id = Listings.listing_id
         JOIN Users ON Listings.seller_id = Users.user_id
         JOIN Categories ON Listings.category_id = Categories.category_id
         WHERE Favorites.user_id = ?
         ORDER BY Favorites.created_at DESC`,
        [user.user_id]
    );
}

export async function addFavorite(email, listingId) {
    const user = await findOrCreateUser(email);
    return run(
        `INSERT OR IGNORE INTO Favorites (user_id, listing_id)
         VALUES (?, ?)`,
        [user.user_id, listingId]
    );
}

export async function removeFavorite(email, listingId) {
    const user = await findUserByEmail(email);
    if (!user) return { changes: 0 };
    return run(
        `DELETE FROM Favorites
         WHERE user_id = ? AND listing_id = ?`,
        [user.user_id, listingId]
    );
}
