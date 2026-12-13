import { run, get, all } from '../db.js';
import { findOrCreateUser } from './userModel.js';

export async function getListings(filters = {}) {
    const {
        search = '',
        categoryId,
        condition,
        minPrice,
        maxPrice,
        limit = 10,
        offset = 0
    } = filters;

    let sql = `
        SELECT
            Listings.listing_id,
            Listings.title,
            Listings.description,
            Listings.price,
            Listings.condition,
            Listings.created_at,
            Users.email AS seller_email,
            Categories.category_id,
            Categories.name AS category_name
        FROM Listings
        JOIN Users
            ON Listings.seller_id = Users.user_id
        JOIN Categories
            ON Listings.category_id = Categories.category_id
        WHERE 1 = 1
    `;
    const params = [];
    if (search.trim()) {
        sql += `
            AND (
                Listings.title LIKE ?
                OR Listings.description LIKE ?
            )
        `;

        params.push(
            `%${search.trim()}%`,
            `%${search.trim()}%`
        );
    }

    if (categoryId !== undefined) {
        sql += ' AND Listings.category_id = ?';
        params.push(categoryId);
    }

    if (condition !== undefined) {
        sql += ' AND Listings.condition = ?';
        params.push(condition);
    }

    if (minPrice !== undefined) {
        sql += ' AND Listings.price >= ?';
        params.push(minPrice);
    }

    if (maxPrice !== undefined) {
        sql += ' AND Listings.price <= ?';
        params.push(maxPrice);
    }

    sql += `
        ORDER BY Listings.created_at DESC, Listings.listing_id DESC
        LIMIT ? OFFSET ?
    `;

    params.push(limit, offset);

    return all(sql, params);
}

export async function getListingById(id) {
    return get(
        `
        SELECT
            Listings.listing_id,
            Listings.title,
            Listings.description,
            Listings.price,
            Listings.condition,
            Listings.created_at,
            Users.email AS seller_email,
            Categories.category_id,
            Categories.name AS category_name
        FROM Listings
        JOIN Users
            ON Listings.seller_id = Users.user_id
        JOIN Categories
            ON Listings.category_id = Categories.category_id
        WHERE Listings.listing_id = ?
        `,
        [id]
    );
}

export async function getListingsForSeller(email) {
    return all(
        `SELECT Listings.listing_id, Listings.title, Listings.created_at
         FROM Listings
         JOIN Users ON Listings.seller_id = Users.user_id
         WHERE Users.email = ?
         ORDER BY Listings.created_at DESC, Listings.listing_id DESC`,
        [email.trim().toLowerCase()]
    );
}

export async function createListing(listing) {
    const {
        sellerEmail,
        categoryId,
        title,
        description,
        price,
        condition
    } = listing;

    const seller = await findOrCreateUser(sellerEmail);

    const result = await run(
        `
        INSERT INTO Listings (
            seller_id,
            category_id,
            title,
            description,
            price,
            condition
        )
        VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
            seller.user_id,
            categoryId,
            title.trim(),
            description.trim(),
            price,
            condition
        ]
    );

    return getListingById(result.lastID);
}
