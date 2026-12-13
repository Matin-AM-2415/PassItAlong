import { getFavorites, addFavorite, removeFavorite } from '../models/favoriteModel.js';
import { getListingById } from '../models/listingModel.js';

export async function listFavorites(req, res, next) {
    try {
        const email = req.validatedEmail;
        const favorites = await getFavorites(email);

        res.status(200).json({
            data: favorites,
            links: {self: `/api/v1/favorites?email=${encodeURIComponent(email)}`}
        });
        
    } catch (error) {
        next(error);
    }
}

export async function createFavorite(req, res, next) {
    try {
        const { email, listingId } = req.body;
        const listing = await getListingById(listingId);

        if (!listing) {
            return res.status(404).json({error: 'Listing not found.'});
        }
        await addFavorite(email, listingId);

        res.status(201).json({
            message: 'Listing added to favorites.',
            links: {favorites: `/api/v1/favorites?email=${encodeURIComponent(email)}`}
        });

    } catch (error) {
        next(error);
    }
}

export async function deleteFavorite(req, res, next) {
    try {
        const { email } = req.body;
        const listingId = req.params.id;
        await removeFavorite(email, listingId);

        res.status(200).json({message: 'Favorite removed successfully.'});

    } catch (error) {
        next(error);
    }
}
