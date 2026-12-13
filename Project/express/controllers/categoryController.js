
import { getAllCategories } from '../models/categoryModel.js';

export async function getCategories(req, res, next) {
    try {
        const categories = await getAllCategories();

        res.status(200).json({
            data: categories,
            links: {self: '/api/v1/categories'}
        });
    } catch (error) {
        next(error);
    }
}
