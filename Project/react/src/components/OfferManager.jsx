import React, { useState } from 'react';

function OfferManager({ offers, onUpdateStatus, isLoading }) {
    const [sellerEmail, setSellerEmail] = useState('');
    const [listings, setListings] = useState([]);
    const [listingId, setListingId] = useState('');
    const [hasSearched, setHasSearched] = useState(false);
    const [hasLoadedOffers, setHasLoadedOffers] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    async function handleFindListings(event) {
        event.preventDefault();

        setError('');
        setSuccess('');
        setListings([]);
        setListingId('');
        setHasSearched(true);
        setHasLoadedOffers(false);

        try {
            const sellerListings = await onUpdateStatus('listings', {
                sellerEmail: sellerEmail.trim()
            });
            setListings(sellerListings);
        } catch (error) {
            setError(error.message);
        }
    }

    async function handleLoadOffers(event) {
        event.preventDefault();
        setError('');
        setSuccess('');
        setHasLoadedOffers(false);
        try {
            await onUpdateStatus('load', {
                listingId: Number(listingId),
                sellerEmail: sellerEmail.trim()
            });
            setHasLoadedOffers(true);
        } catch (error) {
            setError(error.message);
        }
    }

    async function handleStatusChange(offerId, status) {
        setError('');
        setSuccess('');

        try {
            await onUpdateStatus('update', {
                offerId,
                listingId: Number(listingId),
                sellerEmail: sellerEmail.trim(),
                status
            });

            setSuccess(`Offer ${status.toLowerCase()} successfully.`);
        } catch (error) {
            setError(error.message);
        }
    }

    return (
        <section className="offer-manager">
            <h2>Manage Offers</h2>

            <form onSubmit={handleFindListings}>
                <label htmlFor="sellerEmail">Your Email</label>
                <input id="sellerEmail" type="email" value={sellerEmail} onChange={event => setSellerEmail(event.target.value)} maxLength="254" required />
                <button type="submit" disabled={isLoading}>
                    {isLoading ? 'Finding Listings...' : 'Find My Listings'}
                </button>
            </form>

            {listings.length > 0 && (
                <form onSubmit={handleLoadOffers}>
                    <label htmlFor="listingId">Choose Your Listing</label>
                    <select id="listingId" value={listingId} onChange={event => setListingId(event.target.value)} required>
                        <option value="">Select a listing</option>
                        {listings.map(listing => (
                            <option key={listing.listing_id} value={listing.listing_id}>
                                {listing.title}
                            </option>
                        ))}
                    </select>
                    <button type="submit" disabled={isLoading || !listingId}>
                        {isLoading ? 'Loading...' : 'Load Offers'}
                    </button>
                </form>
            )}

            {hasSearched && listings.length === 0 && !isLoading && (
                <p>No listings found for this email. Check the address used when creating your listing.</p>
            )}

            {error && <p className="error">{error}</p>}
            {success && <p className="success">{success}</p>}

            {offers.map(offer => (
                <article className="offer-card" key={offer.offer_id}>
                    <h3>{offer.listing_title}</h3>

                    <p>Buyer: {offer.buyer_email}</p>

                    <p>
                        Amount: ${Number(offer.amount).toFixed(2)}
                    </p>

                    <p>
                        Message: {offer.message || 'No message provided.'}
                    </p>

                    <p>Status: {offer.status}</p>

                    {offer.status === 'Pending' && (
                        <div className="offer-actions">
                            <button
                                type="button"
                                disabled={isLoading}
                                onClick={() =>
                                    handleStatusChange(
                                        offer.offer_id,
                                        'Accepted'
                                    )
                                }
                            >
                                Accept
                            </button>

                            <button
                                type="button"
                                disabled={isLoading}
                                onClick={() =>
                                    handleStatusChange(
                                        offer.offer_id,
                                        'Rejected'
                                    )
                                }
                            >
                                Reject
                            </button>
                        </div>
                    )}
                </article>
            ))}

            {hasLoadedOffers && !isLoading && offers.length === 0 && (
                <p>No offers yet for this listing. Buyers can make an offer from its listing card.</p>
            )}
        </section>
    );
}

export default OfferManager;
