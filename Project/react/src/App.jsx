import React, { useEffect, useState } from 'react';
import { api } from './api.js';
import Header from './components/Header.jsx';
import ListingForm from './components/ListingForm.jsx';
import ListingCard from './components/ListingCard.jsx';
import OfferManager from './components/OfferManager.jsx';

function App() {
    const [activePage, setActivePage] = useState('browse');
    const [listings, setListings] = useState([]);
    const [categories, setCategories] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [favoritesForEmail, setFavoritesForEmail] = useState('');
    const [offers, setOffers] = useState([]);
    const [favoriteEmail, setFavoriteEmail] = useState('');
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadInitialData();
    }, []);

    async function loadInitialData() {
        setIsLoading(true);
        setError('');

        try {
            const [listingResponse, categoryResponse] = await Promise.all([
                api.getListings(),
                api.getCategories()
            ]);

            setListings(listingResponse.data);
            setCategories(categoryResponse.data);
        } catch (error) {
            setError(error.message);
        } finally {
            setIsLoading(false);
        }
    }

    async function loadListings(searchTerm = '') {
        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await api.getListings({
                search: searchTerm
            });

            setListings(response.data);
        } catch (error) {
            setError(error.message);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleCreateListing(listing) {
        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            await api.createListing(listing);

            const response = await api.getListings({
                search
            });

            setListings(response.data);
            setSuccess('Your listing was created successfully.');
            setActivePage('browse');
        } catch (error) {
            setError(error.message);
            throw error;
        } finally {
            setIsLoading(false);
        }
    }

    async function handleAddFavorite(listingId) {
        const email = favoriteEmail.trim().toLowerCase();
        if (!email) throw new Error('Enter your email address before adding favorites.');
        await api.addFavorite(email, listingId);

        const response = await api.getFavorites(email);
        setFavorites(response.data);
        setFavoritesForEmail(email);
    }

    async function handleRemoveFavorite(listingId) {
        const email = favoriteEmail.trim().toLowerCase();
        if (!email) throw new Error('Enter your email address before removing favorites.');
        await api.removeFavorite(email, listingId);

        const response = await api.getFavorites(email);
        setFavorites(response.data);
        setFavoritesForEmail(email);
    }

    async function handleCreateOffer(offer) {
        await api.createOffer(offer);
    }

    async function loadFavorites() {
        const email = favoriteEmail.trim().toLowerCase();
        if (!email) {
            setError('Enter your email address to load your favorites.');
            return;
        }
        setIsLoading(true);
        setError('');
        setSuccess('');
        try {
            const response = await api.getFavorites(email);
            setFavorites(response.data);
            setFavoritesForEmail(email);
        } catch (loadError) {
            setError(loadError.message);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleOfferManager(action, data) {
        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            if (action === 'listings') {
                const response = await api.getSellerListings(data.sellerEmail);
                return response.data;
            }

            if (action === 'load') {
                const response = await api.getListingOffers(
                    data.listingId,
                    data.sellerEmail
                );

                setOffers(response.data);
            }

            if (action === 'update') {
                await api.updateOfferStatus(
                    data.offerId,
                    data.sellerEmail,
                    data.status
                );

                const response = await api.getListingOffers(
                    data.listingId,
                    data.sellerEmail
                );

                setOffers(response.data);
            }
        } catch (error) {
            setError(error.message);
            throw error;
        } finally {
            setIsLoading(false);
        }
    }

    const normalizedFavoriteEmail = favoriteEmail.trim().toLowerCase();
    const favoriteIds = (favoritesForEmail === normalizedFavoriteEmail ? favorites : []).map(
        favorite => favorite.listing_id
    );

    return (
        <div className="app">
            <Header
                activePage={activePage}
                setActivePage={setActivePage}
            />

            <main className="main-content">
                {error && <p className="error">{error}</p>}
                {success && <p className="success">{success}</p>}

                {activePage === 'browse' && (
                    <section>
                        <h2>Browse Academic Materials</h2>

                        <div className="search-form">
                            <input type="email" placeholder="Your email (for favorites)" value={favoriteEmail}
                                onChange={event => { setFavoriteEmail(event.target.value); setFavorites([]); setFavoritesForEmail(''); }} />
                        </div>

                        <form
                            className="search-form"
                            onSubmit={event => {
                                event.preventDefault();
                                loadListings(search);
                            }}
                        >
                            <input
                                type="search"
                                placeholder="Search listings..."
                                value={search}
                                onChange={event =>
                                    setSearch(event.target.value)
                                }
                            />

                            <button
                                type="submit"
                                disabled={isLoading}
                            >
                                Search
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    loadListings('');
                                }}
                                disabled={isLoading}
                            >
                                Clear
                            </button>
                        </form>

                        {isLoading ? (
                            <p>Loading listings...</p>
                        ) : listings.length === 0 ? (
                            <p>No listings found.</p>
                        ) : (
                            <div className="listing-grid">
                                {listings.map(listing => (
                                    <ListingCard
                                        key={listing.listing_id}
                                        listing={listing}
                                        isFavorite={favoriteIds.includes(
                                            listing.listing_id
                                        )}
                                        onAddFavorite={handleAddFavorite}
                                        onRemoveFavorite={handleRemoveFavorite}
                                        onCreateOffer={handleCreateOffer}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {activePage === 'create' && (
                    <ListingForm
                        categories={categories}
                        onSubmit={handleCreateListing}
                        isLoading={isLoading}
                    />
                )}

                {activePage === 'favorites' && (
                    <section>
                        <h2>My Favorites</h2>

                        <form className="search-form" onSubmit={event => { event.preventDefault(); loadFavorites(); }}>
                            <input type="email" placeholder="Enter your email address" value={favoriteEmail}
                                onChange={event => { setFavoriteEmail(event.target.value); setFavorites([]); setFavoritesForEmail(''); }} required />
                            <button type="submit" disabled={isLoading}>Load Favorites</button>
                        </form>

                        {favoritesForEmail !== normalizedFavoriteEmail ? (
                            <p>Load favorites using the email address associated with them.</p>
                        ) : isLoading ? (
                            <p>Loading favorites...</p>
                        ) : favorites.length === 0 ? (
                            <p>No favorites found.</p>
                        ) : (
                            <div className="listing-grid">
                                {favorites.map(listing => (
                                    <ListingCard
                                        key={listing.listing_id}
                                        listing={listing}
                                        isFavorite={true}
                                        onAddFavorite={handleAddFavorite}
                                        onRemoveFavorite={handleRemoveFavorite}
                                        onCreateOffer={handleCreateOffer}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {activePage === 'offers' && (
                    <OfferManager
                        offers={offers}
                        onUpdateStatus={handleOfferManager}
                        isLoading={isLoading}
                    />
                )}
            </main>

            <footer className="footer">
                <p>PassItAlong — A marketplace for students.</p>
            </footer>
        </div>
    );
}

export default App;
