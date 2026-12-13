PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS Users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (length(email) <= 254 AND instr(email, '@') > 1)
);

CREATE TABLE IF NOT EXISTS Categories (
    category_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS Listings (
    listing_id INTEGER PRIMARY KEY AUTOINCREMENT,
    seller_id INTEGER NOT NULL,
    category_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price REAL NOT NULL,
    condition TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (seller_id) REFERENCES Users(user_id),
    FOREIGN KEY (category_id) REFERENCES Categories(category_id),

    CHECK (length(trim(title)) BETWEEN 1 AND 100),
    CHECK (length(trim(description)) BETWEEN 1 AND 1000),
    CHECK (price >= 0),
    CHECK (condition IN ('New', 'Like New', 'Good', 'Fair'))
);

CREATE TABLE IF NOT EXISTS Favorites (
    favorite_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    listing_id INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (listing_id) REFERENCES Listings(listing_id) ON DELETE CASCADE,

    UNIQUE (user_id, listing_id)
);

CREATE TABLE IF NOT EXISTS Offers (
    offer_id INTEGER PRIMARY KEY AUTOINCREMENT,
    listing_id INTEGER NOT NULL,
    buyer_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    message TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (listing_id) REFERENCES Listings(listing_id) ON DELETE CASCADE,
    FOREIGN KEY (buyer_id) REFERENCES Users(user_id) ON DELETE CASCADE,

    CHECK (amount > 0),
    CHECK (status IN ('Pending', 'Accepted', 'Rejected'))
);

-- Insert categories if they do not already exist.
INSERT OR IGNORE INTO Categories (name) VALUES
    ('Textbooks'),
    ('Calculators'),
    ('Lab Equipment'),
    ('Electronics'),
    ('Other');

-- Insert sample users if they do not already exist.
INSERT OR IGNORE INTO Users (email) VALUES
    ('alex@example.com'),
    ('sam@example.com');

-- Insert sample listings only if they do not already exist.
INSERT INTO Listings (
    seller_id,
    category_id,
    title,
    description,
    price,
    condition
)
SELECT
    Users.user_id,
    Categories.category_id,
    'Introduction to Programming',
    'Programming textbook in good condition.',
    35.00,
    'Good'
FROM Users
JOIN Categories ON Categories.name = 'Textbooks'
WHERE Users.email = 'alex@example.com'
AND NOT EXISTS (
    SELECT 1
    FROM Listings
    WHERE title = 'Introduction to Programming'
      AND seller_id = Users.user_id
);

INSERT INTO Listings (
    seller_id,
    category_id,
    title,
    description,
    price,
    condition
)
SELECT
    Users.user_id,
    Categories.category_id,
    'Scientific Calculator',
    'Scientific calculator, fully functional.',
    20.00,
    'Like New'
FROM Users
JOIN Categories ON Categories.name = 'Calculators'
WHERE Users.email = 'sam@example.com'
AND NOT EXISTS (
    SELECT 1
    FROM Listings
    WHERE title = 'Scientific Calculator'
      AND seller_id = Users.user_id
);
