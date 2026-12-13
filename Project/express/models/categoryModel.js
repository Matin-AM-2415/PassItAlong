import { all } from '../db.js';

export async function getAllCategories() {
    return all(
        `SELECT category_id, name
         FROM Categories
         ORDER BY name`
    );
}
