const validConditions = ['New', 'Like New', 'Good', 'Fair'];

function isValidEmail(email) {
    return (
        typeof email === 'string' &&
        email.length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    );
}

function isObjectBody(body) {
    return body !== null && typeof body === 'object' && !Array.isArray(body);
}

function hasOnlyKeys(value, allowedKeys) {
    return Object.keys(value).every(key => allowedKeys.includes(key));
}

function isNumericInput(value) {
    return (
        (typeof value === 'number' || typeof value === 'string') &&
        value !== '' &&
        Number.isFinite(Number(value))
    );
}

export function validateListing(req, res, next) {
    if (!isObjectBody(req.body)) {
        return res.status(400).json({
            error: 'Listing information must be a JSON object.'
        });
    }
    const {
        sellerEmail,
        categoryId,
        title,
        description,
        price,
        condition
    } = req.body;

    if (
        !hasOnlyKeys(req.body, [
            'sellerEmail',
            'categoryId',
            'title',
            'description',
            'price',
            'condition'
        ]) ||
        !isValidEmail(sellerEmail) ||
        !isNumericInput(categoryId) ||
        !Number.isInteger(Number(categoryId)) ||
        Number(categoryId) < 1 ||
        typeof title !== 'string' ||
        title.trim().length < 1 ||
        title.trim().length > 100 ||
        typeof description !== 'string' ||
        description.trim().length < 1 ||
        description.trim().length > 1000 ||
        !isNumericInput(price) ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 0 ||
        !validConditions.includes(condition)
    ) {
        return res.status(400).json({
            error: 'Invalid listing information.'
        });
    }

    req.body.categoryId = Number(categoryId);
    req.body.price = Number(price);
    req.body.sellerEmail = sellerEmail.trim().toLowerCase();

    next();
}

export function validateOffer(req, res, next) {
    if (!isObjectBody(req.body)) {
        return res.status(400).json({
            error: 'Offer information must be a JSON object.'
        });
    }
    const { listingId, buyerEmail, amount, message = '' } = req.body;

    if (
        !hasOnlyKeys(req.body, ['listingId', 'buyerEmail', 'amount', 'message']) ||
        !isNumericInput(listingId) ||
        !Number.isInteger(Number(listingId)) ||
        Number(listingId) < 1 ||
        !isValidEmail(buyerEmail) ||
        !isNumericInput(amount) ||
        Number(amount) <= 0 ||
        typeof message !== 'string' ||
        message.length > 500
    ) {
        return res.status(400).json({
            error: 'Invalid offer information.'
        });
    }

    req.body.listingId = Number(listingId);
    req.body.amount = Number(amount);
    req.body.message = message.trim();
    req.body.buyerEmail = buyerEmail.trim().toLowerCase();

    next();
}

export function validateListingQuery(req, res, next) {
    const allowed = new Set([
        'search',
        'categoryId',
        'condition',
        'minPrice',
        'maxPrice',
        'limit',
        'offset'
    ]);
    const query = req.query;
    const {
        search = '',
        categoryId,
        condition,
        minPrice,
        maxPrice,
        limit = '10',
        offset = '0'
    } = query;
    const invalid =
        Object.keys(query).some(key => !allowed.has(key)) ||
        typeof search !== 'string' || search.length > 200 ||
        (categoryId !== undefined && (
            typeof categoryId !== 'string' ||
            !Number.isInteger(Number(categoryId)) ||
            Number(categoryId) < 1
        )) ||
        (condition !== undefined && (
            typeof condition !== 'string' || !validConditions.includes(condition)
        )) ||
        (minPrice !== undefined && (
            typeof minPrice !== 'string' ||
            minPrice === '' ||
            !Number.isFinite(Number(minPrice)) ||
            Number(minPrice) < 0
        )) ||
        (maxPrice !== undefined && (
            typeof maxPrice !== 'string' ||
            maxPrice === '' ||
            !Number.isFinite(Number(maxPrice)) ||
            Number(maxPrice) < 0
        )) ||
        typeof limit !== 'string' ||
        !Number.isInteger(Number(limit)) ||
        Number(limit) < 1 ||
        Number(limit) > 50 ||
        typeof offset !== 'string' ||
        !Number.isInteger(Number(offset)) ||
        Number(offset) < 0 ||
        (minPrice !== undefined && maxPrice !== undefined &&
            Number(minPrice) > Number(maxPrice));

    if (invalid) {
        return res.status(400).json({
            error: 'Invalid listing search or filter parameters.'
        });
    }
    req.listingFilters = {
        search,
        categoryId: categoryId === undefined ? undefined : Number(categoryId),
        condition,
        minPrice: minPrice === undefined ? undefined : Number(minPrice),
        maxPrice: maxPrice === undefined ? undefined : Number(maxPrice),
        limit: Number(limit),
        offset: Number(offset)
    };
    next();
}

export function validateEmailQuery(req, res, next) {
    if (
        Object.keys(req.query).some(key => key !== 'email') ||
        !isValidEmail(req.query.email)
    ) {
        return res.status(400).json({
            error: 'A valid email address is required.'
        });
    }
    req.validatedEmail = req.query.email.trim().toLowerCase();
    next();
}

export function validateSellerEmailQuery(req, res, next) {
    if (
        Object.keys(req.query).some(key => key !== 'sellerEmail') ||
        !isValidEmail(req.query.sellerEmail)
    ) {
        return res.status(400).json({
            error: 'A valid seller email address is required.'
        });
    }
    req.validatedSellerEmail = req.query.sellerEmail.trim().toLowerCase();
    next();
}

export function validateFavoriteBody(req, res, next) {
    if (!isObjectBody(req.body)) {
        return res.status(400).json({ error: 'Favorite information must be a JSON object.' });
    }
    const { email, listingId } = req.body;
    if (
        !hasOnlyKeys(req.body, ['email', 'listingId']) ||
        !isValidEmail(email) ||
        !isNumericInput(listingId) ||
        !Number.isInteger(Number(listingId)) ||
        Number(listingId) < 1
    ) {
        return res.status(400).json({
            error: 'A valid email and listing ID are required.'
        });
    }
    req.body.email = email.trim().toLowerCase();
    req.body.listingId = Number(listingId);
    next();
}

export function validateFavoriteDelete(req, res, next) {
    if (!isObjectBody(req.body)) {
        return res.status(400).json({ error: 'Favorite information must be a JSON object.' });
    }
    const { email } = req.body;
    if (!hasOnlyKeys(req.body, ['email']) || !isValidEmail(email)) {
        return res.status(400).json({
            error: 'A valid email address is required.'
        });
    }
    req.body.email = email.trim().toLowerCase();
    next();
}

export function validateOfferStatus(req, res, next) {
    if (!isObjectBody(req.body)) {
        return res.status(400).json({ error: 'Offer status information must be a JSON object.' });
    }
    const { sellerEmail, status } = req.body;
    if (
        !hasOnlyKeys(req.body, ['sellerEmail', 'status']) ||
        !isValidEmail(sellerEmail) ||
        !['Accepted', 'Rejected'].includes(status)
    ) {
        return res.status(400).json({
            error: 'A valid seller email and offer status are required.'
        });
    }
    req.body.sellerEmail = sellerEmail.trim().toLowerCase();
    next();
}

export function validateId(req, res, next) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: 'A valid ID is required.'
        });
    }

    req.params.id = id;

    next();
}
