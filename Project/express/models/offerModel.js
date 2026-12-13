import { run, get, all } from '../db.js';
import { findOrCreateUser } from './userModel.js';

export async function createOffer(offer) {
    const { listingId, buyerEmail, amount, message = '' } = offer;
    const buyer = await findOrCreateUser(buyerEmail);

    const listing = await get(
        `SELECT seller_id
         FROM Listings
         WHERE listing_id = ?`,
        [listingId]
    );

    if (!listing) {
        return null;
    }

    if (listing.seller_id === buyer.user_id) {
        throw new Error('You cannot make an offer on your own listing.');
    }

    const result = await run(
        `INSERT INTO Offers
            (listing_id, buyer_id, amount, message)
         VALUES (?, ?, ?, ?)`,
        [listingId, buyer.user_id, Number(amount), message.trim()]
    );

    return getOfferById(result.lastID);
}

export async function getOfferById(id) {
    return get(
        `SELECT
            Offers.offer_id,
            Offers.listing_id,
            Offers.amount,
            Offers.message,
            Offers.status,
            Offers.created_at,
            Buyers.email AS buyer_email,
            Listings.title AS listing_title,
            Sellers.email AS seller_email
         FROM Offers
         JOIN Users AS Buyers ON Offers.buyer_id = Buyers.user_id
         JOIN Listings ON Offers.listing_id = Listings.listing_id
         JOIN Users AS Sellers ON Listings.seller_id = Sellers.user_id
         WHERE Offers.offer_id = ?`,
        [id]
    );
}

export async function getOffersForListing(listingId, sellerEmail) {
    return all(
        `SELECT
            Offers.offer_id,
            Offers.listing_id,
            Offers.amount,
            Offers.message,
            Offers.status,
            Offers.created_at,
            Buyers.email AS buyer_email,
            Listings.title AS listing_title
         FROM Offers
         JOIN Listings ON Offers.listing_id = Listings.listing_id
         JOIN Users AS Buyers ON Offers.buyer_id = Buyers.user_id
         JOIN Users AS Sellers ON Listings.seller_id = Sellers.user_id
         WHERE Offers.listing_id = ?
           AND Sellers.email = ?
         ORDER BY Offers.created_at DESC`,
        [listingId, sellerEmail.trim().toLowerCase()]
    );
}

export async function updateOfferStatus(offerId, sellerEmail, status) {
    const result = await run(
        `UPDATE Offers
         SET status = ?
         WHERE offer_id = ?
           AND status = 'Pending'
           AND listing_id IN (
               SELECT Listings.listing_id
               FROM Listings
               JOIN Users ON Listings.seller_id = Users.user_id
               WHERE Users.email = ?
           )`,
        [status, offerId, sellerEmail.trim().toLowerCase()]
    );

    if (result.changes === 0) {
        return null;
    }

    return getOfferById(offerId);
}
