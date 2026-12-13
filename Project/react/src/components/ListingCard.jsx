import React, { useState } from 'react';
import OfferForm from './OfferForm.jsx';

function ListingCard({
    listing,
    isFavorite,
    onAddFavorite,
    onRemoveFavorite,
    onCreateOffer
}) {
    const [showOfferForm, setShowOfferForm] = useState(false);
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    async function handleFavorite() {
        setMessage('');
        setIsLoading(true);

        try {
            if (isFavorite) {
                await onRemoveFavorite(listing.listing_id);
                setMessage('Removed from favorites.');
            } else {
                await onAddFavorite(listing.listing_id);
                setMessage('Added to favorites.');
            }
        } catch (error) {
            setMessage(error.message);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleOffer(offer) {
        await onCreateOffer(offer);
        setMessage('Your offer was submitted successfully.');
        setShowOfferForm(false);
    }

    return (
        <article className="listing-card">
            <h3>{listing.title}</h3>

            <p>{listing.description}</p>

            <p>
                <strong>Price:</strong> ${Number(listing.price).toFixed(2)}
            </p>

            <p>
                <strong>Category:</strong> {listing.category_name}
            </p>

            <p>
                <strong>Condition:</strong> {listing.condition}
            </p>

            <p>
                <strong>Seller:</strong> {listing.seller_email}
            </p>

            <div className="listing-actions">
                <button
                    type="button"
                    onClick={handleFavorite}
                    disabled={isLoading}
                >
                    {isLoading
                        ? 'Please wait...'
                        : isFavorite
                            ? 'Remove Favorite'
                            : 'Add to Favorites'}
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setMessage('');
                        setShowOfferForm(!showOfferForm);
                    }}
                >
                    {showOfferForm ? 'Cancel Offer' : 'Make an Offer'}
                </button>
            </div>

            {message && <p className="success">{message}</p>}

            {showOfferForm && (
                <OfferForm
                    listingId={listing.listing_id}
                    onSubmit={handleOffer}
                    onCancel={() => setShowOfferForm(false)}
                />
            )}
        </article>
    );
}

export default ListingCard;