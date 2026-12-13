# PassItAlong

PassItAlong is a small marketplace for students to buy, sell, and exchange academic materials. Students can browse listings, search for items, save favorites, submit offers, and manage offers on their own listings.

## Main features

- Browse, search, and filter academic item listings.
- Create a listing with a title, description, category, price, condition, and seller email.
- Save and remove favorites using an email address.
- Submit an offer on another seller's listing.
- Find your listings by seller email and accept or reject pending offers.

Email addresses are used as identifiers. The app does not include account passwords or verify email ownership.

## Project layout

- `express/` — Express API, SQLite database, validation, and static frontend hosting.
- `react/` — React interface and Parcel scripts.
- `database-setup.sql` — SQL to create and seed the database.

The database file is included so the app has sample data. Do not commit `node_modules`, Parcel's cache, or private `.env` files; these are covered by `.gitignore`.
