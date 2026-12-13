import React, { useState } from 'react';

function OfferForm({ listingId, onSubmit, onCancel }) {
    const [buyerEmail, setBuyerEmail] = useState('');
    const [amount, setAmount] = useState('');
    const [message, setMessage] = useState('');

    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        setError('');
        setIsLoading(true);

        try {
            await onSubmit({
                listingId,
                buyerEmail: buyerEmail.trim(),
                amount: Number(amount),
                message: message.trim()
            });

            onCancel();
        } catch (error) {
            setError(error.message);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <form className="offer-form" onSubmit={handleSubmit}>
            <h3>Make an Offer</h3>

            <label htmlFor={`buyerEmail-${listingId}`}>Your Email</label>
            <input id={`buyerEmail-${listingId}`} type="email" value={buyerEmail} onChange={event => setBuyerEmail(event.target.value)} maxLength="254" required />

            <label htmlFor={`amount-${listingId}`}>
                Offer Amount ($)
            </label>
            <input
                id={`amount-${listingId}`}
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={event => setAmount(event.target.value)}
                required
            />

            <label htmlFor={`message-${listingId}`}>
                Message (Optional)
            </label>
            <textarea
                id={`message-${listingId}`}
                value={message}
                onChange={event => setMessage(event.target.value)}
                maxLength="500"
                rows="3"
            />

            {error && <p className="error">{error}</p>}

            <button type="submit" disabled={isLoading}>
                {isLoading ? 'Submitting...' : 'Submit Offer'}
            </button>

            <button
                type="button"
                onClick={onCancel}
                disabled={isLoading}
            >
                Cancel
            </button>
        </form>
    );
}

export default OfferForm;
