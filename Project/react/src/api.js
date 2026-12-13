const API_BASE_URL = '/api/v1';
async function request(endpoint, options = {}) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, 
        {...options,
            headers: {'Content-Type': 'application/json', ...options.headers}
    });
    let data;
    try {
        data = await response.json();
    } catch {
        throw new Error('The server returned an invalid response.');
    }
    if (!response.ok) {
        throw new Error(data.error || 'Something went wrong.');
    }
    
    return data;
}

export const api = {
    getCategories() {
        return request('/categories');
    },

    getListings(filters = {}) {
        const params = new URLSearchParams();

        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== '') {
                params.append(key, value);
            }
        });

        const query = params.toString();

        return request(`/listings${query ? `?${query}` : ''}`);
    },

    getListing(id) {
        return request(`/listings/${id}`);
    },

    getSellerListings(email) {
        return request(`/seller/listings?sellerEmail=${encodeURIComponent(email)}`);
    },

    createListing(listing) {
        return request('/listings', {
            method: 'POST',
            body: JSON.stringify(listing)
        });
    },

    getFavorites(email) {
        return request(`/favorites?email=${encodeURIComponent(email)}`);
    },

    addFavorite(email, listingId) {
        return request('/favorites', {
            method: 'POST',
            body: JSON.stringify({ email, listingId })
        });
    },

    removeFavorite(email, listingId) {
        return request(`/favorites/${listingId}`, {
            method: 'DELETE',
            body: JSON.stringify({ email })
        });
    },

    createOffer(offer) {
        return request('/offers', {
            method: 'POST',
            body: JSON.stringify(offer)
        });
    },

    getListingOffers(listingId, sellerEmail) {
        return request(
            `/listings/${listingId}/offers?sellerEmail=${encodeURIComponent(sellerEmail)}`
        );
    },

    updateOfferStatus(offerId, sellerEmail, status) {
        return request(`/offers/${offerId}`, {
            method: 'PATCH',
            body: JSON.stringify({ sellerEmail, status })
        });
    }
};
