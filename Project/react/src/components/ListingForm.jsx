import React, { useState } from 'react';

function ListingForm({ categories, onSubmit, isLoading }) {
    const [sellerEmail, setSellerEmail] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [condition, setCondition] = useState('Good');

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    async function handleSubmit(event) {
        event.preventDefault();

        setError('');
        setSuccess('');

        try {
            await onSubmit({
                sellerEmail: sellerEmail.trim(),
                categoryId: Number(categoryId),
                title: title.trim(),
                description: description.trim(),
                price: Number(price),
                condition
            });

            setSellerEmail('');
            setCategoryId('');
            setTitle('');
            setDescription('');
            setPrice('');
            setCondition('Good');

            setSuccess('Your listing was created successfully.');
        } catch (error) {
            setError(error.message);
        }
    }

    return (
        <section className="listing-form-section">
            <h2>Sell an Academic Item</h2>

            <form onSubmit={handleSubmit}>
                <label htmlFor="sellerEmail">Your Email</label>
                <input id="sellerEmail" type="email" value={sellerEmail} onChange={event => setSellerEmail(event.target.value)} maxLength="254" required />

                <label htmlFor="categoryId">Category</label>
                <select
                    id="categoryId"
                    value={categoryId}
                    onChange={event => setCategoryId(event.target.value)}
                    required
                >
                    <option value="">Select a category</option>
                    {categories.map(category => (
                        <option
                            key={category.category_id}
                            value={category.category_id}
                        >
                            {category.name}
                        </option>
                    ))}
                </select>

                <label htmlFor="title">Item Title</label>
                <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={event => setTitle(event.target.value)}
                    maxLength="100"
                    required
                />

                <label htmlFor="description">Description</label>
                <textarea
                    id="description"
                    value={description}
                    onChange={event => setDescription(event.target.value)}
                    maxLength="1000"
                    rows="4"
                    required
                />

                <label htmlFor="price">Price ($)</label>
                <input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={event => setPrice(event.target.value)}
                    required
                />

                <label htmlFor="condition">Condition</label>
                <select
                    id="condition"
                    value={condition}
                    onChange={event => setCondition(event.target.value)}
                    required
                >
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                </select>

                {error && <p className="error">{error}</p>}
                {success && <p className="success">{success}</p>}

                <button type="submit" disabled={isLoading}>
                    {isLoading ? 'Creating Listing...' : 'Create Listing'}
                </button>
            </form>
        </section>
    );
}

export default ListingForm;
