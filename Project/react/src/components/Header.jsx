
import React from 'react';

function Header({ activePage, setActivePage }) {
    return (
        <header className="header">
            <div className="header-content">
                <h1>PassItAlong</h1>
                <p>Buy, sell, and exchange academic materials.</p>
            </div>

            <nav className="navigation">
                <button
                    className={activePage === 'browse' ? 'active' : ''}
                    onClick={() => setActivePage('browse')}
                >
                    Browse Listings
                </button>

                <button
                    className={activePage === 'create' ? 'active' : ''}
                    onClick={() => setActivePage('create')}
                >
                    Sell an Item
                </button>

                <button
                    className={activePage === 'favorites' ? 'active' : ''}
                    onClick={() => setActivePage('favorites')}
                >
                    Favorites
                </button>

                <button
                    className={activePage === 'offers' ? 'active' : ''}
                    onClick={() => setActivePage('offers')}
                >
                    Manage Offers
                </button>
            </nav>
        </header>
    );
}

export default Header;

