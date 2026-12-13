import { getListings, getListingById, getListingsForSeller, createListing} from '../models/listingModel.js';
export async function listSellerListings(req, res, next) {
    try {
        const listings = await getListingsForSeller(req.validatedSellerEmail);
        res.status(200).json({ data: listings });
    } catch (error) {
        next(error);
    }
}

export async function listListings(req, res, next) {
    try {
        const filters = req.listingFilters;
        const listings = await getListings(filters);

        const nextOffset = filters.offset + filters.limit;
        const nextParams = new URLSearchParams();
        for (const [key, value] of Object.entries(req.query)) {
            if (key !== 'offset') nextParams.set(key, value);
        }
        nextParams.set('offset', String(nextOffset));

        res.status(200).json({
            data: listings,
            pagination: {
                limit: filters.limit,
                offset: filters.offset,
                count: listings.length
            },
            links: {self: req.originalUrl, next: listings.length === filters.limit ? 
                `/api/v1/listings?${nextParams.toString()}`: null}
        });
    } catch (error) {
        next(error);
    }
}

export async function showListing(req, res, next) {
    try {
        const listing = await getListingById(req.params.id);

        if (!listing) {
            return res.status(404).json({
                error: 'Listing not found.'
            });
        }

        res.status(200).json({
            data: listing,
            links: {self: `/api/v1/listings/${listing.listing_id}`, collection: '/api/v1/listings'}
        });
    } catch (error) {
        next(error);
    }
}

export async function addListing(req, res, next) {
    try {
        const listing = await createListing(req.body);

        res.status(201).json({
            data: listing,
            links: {
                self: `/api/v1/listings/${listing.listing_id}`,
                collection: '/api/v1/listings'}
        });
    } catch (error) {
        if (error.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
            return res.status(400).json({
                error: 'The selected category does not exist.'
            });
        }

        next(error);
    }
}
