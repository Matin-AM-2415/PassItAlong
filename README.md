# PassItAlong

PassItAlong is a small marketplace for students to buy, sell, and exchange academic materials. Students can browse listings, search for items, save favorites, submit offers, and manage offers on their own listings.

## Requirements

- Node.js 22.5 or newer (the app uses Node's built-in `node:sqlite` module)
- npm

## Run the app locally

Install dependencies in both app folders:

```sh
cd express
npm install
```

Open a second terminal and install the frontend dependencies, then start Parcel:

```sh
cd react
npm install
npm start
```

Parcel watches the React source and writes the compiled files into `express/public`. In the first terminal, start the Express server:

```sh
cd express
npm start
```

Open [http://localhost:3000](http://localhost:3000). Keep both terminals running while you use the app.

The server creates or updates the SQLite database at `express/database/passitalong.db` when it starts. The schema and sample data are in `express/database-setup.sql`; a matching copy is provided at the project root.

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
