import { createOffer, getOffersForListing, updateOfferStatus } from '../models/offerModel.js';
export async function addOffer(req, res, next) {
    try {
        const offer = await createOffer(req.body);

        if (!offer) {
            return res.status(404).json({ error: 'Listing not found.'});
        }

        res.status(201).json({
            data: offer,
            links: {
                self: `/api/v1/offers/${offer.offer_id}`,
                listing: `/api/v1/listings/${offer.listing_id}`
            }
        });
    } catch (error) {
        if (error.message === 'You cannot make an offer on your own listing.') {
            return res.status(400).json({ error: error.message });
        }
        next(error);
    }
}
export async function listListingOffers(req, res, next) {
    try {
        const offers = await getOffersForListing(req.params.id, req.validatedSellerEmail);

        res.status(200).json({
            data: offers,
            links: {
                self: req.originalUrl,
                listing: `/api/v1/listings/${req.params.id}`
            }
        });
    } catch (error) {
        next(error);
    }
}

export async function changeOfferStatus(req, res, next) {
    try {
        const { sellerEmail, status } = req.body;
        const offer = await updateOfferStatus(req.params.id,sellerEmail,status);

        if (!offer) {
            return res.status(404).json({
                error: 'Offer not found, already processed, or you are not the listing owner.'
            });
        }

        res.status(200).json({
            data: offer,
            links: {
                self: `/api/v1/offers/${offer.offer_id}`,
                listing: `/api/v1/listings/${offer.listing_id}`
            }
        });
    } catch (error) {
        next(error);
    }
}
