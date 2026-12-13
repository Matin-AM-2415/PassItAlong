import express from 'express';
import { validateListing, validateOffer, validateId, validateListingQuery, validateEmailQuery, validateSellerEmailQuery, validateFavoriteBody, validateFavoriteDelete, validateOfferStatus} from '../middleware/validate.js';
import { listListings, listSellerListings, showListing, addListing } from '../controllers/listingController.js';
import { getCategories } from '../controllers/categoryController.js';
import { listFavorites, createFavorite, deleteFavorite } from '../controllers/favoriteController.js';
import { addOffer, listListingOffers, changeOfferStatus } from '../controllers/offerController.js';

const router = express.Router();

// Categories
router.get('/categories', getCategories);

// Listings
router.get('/seller/listings', validateSellerEmailQuery, listSellerListings);
router.get('/listings', validateListingQuery, listListings);
router.get('/listings/:id', validateId, showListing);
router.post('/listings', validateListing, addListing);

// Favorites
router.get('/favorites', validateEmailQuery, listFavorites);
router.post('/favorites', validateFavoriteBody, createFavorite);
router.delete( '/favorites/:id', validateId, validateFavoriteDelete, deleteFavorite );

// Offers
router.post( '/offers', validateOffer, addOffer );

router.get( '/listings/:id/offers', validateId, validateSellerEmailQuery, listListingOffers );

router.patch( '/offers/:id', validateId, validateOfferStatus, changeOfferStatus );

export default router;
