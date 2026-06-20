 const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const crypto = require('crypto');

const app = express();
app.use(bodyParser.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

let blockchain = {};

// Generate hash for each block
function generateHash(data) {
    return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
}

// Create Product
app.post('/createProduct', (req, res) => {
    const { productId, name, owner } = req.body;

    if (blockchain[productId]) {
        return res.status(400).json({ message: "Product already exists" });
    }

    const firstBlock = {
        blockNumber: 1,
        owner: owner,
        status: "Created",
        location: "Factory",
        timestamp: new Date(),
        previousHash: "0",
    };

    firstBlock.hash = generateHash(firstBlock);

    const product = {
        productId,
        name,
        currentOwner: owner,
        currentStatus: "Created",
        currentLocation: "Factory",
        createdAt: new Date(),
        history: [firstBlock]
    };

    blockchain[productId] = product;
    res.json(product);
});

// Update Product
app.post('/updateProduct', (req, res) => {
    const { productId, owner, location, status } = req.body;

    if (!blockchain[productId]) {
        return res.status(404).json({ message: "Product not found" });
    }

    const product = blockchain[productId];
    const lastBlock = product.history[product.history.length - 1];

    const newBlock = {
        blockNumber: product.history.length + 1,
        owner,
        location,
        status,
        timestamp: new Date(),
        previousHash: lastBlock.hash
    };

    newBlock.hash = generateHash(newBlock);

    product.currentOwner = owner;
    product.currentLocation = location;
    product.currentStatus = status;
    product.history.push(newBlock);

    res.json(product);
});

// Track Product
app.get('/trackProduct/:id', (req, res) => {
    const product = blockchain[req.params.id];

    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
});

// Get all products
app.get('/allProducts', (req, res) => {
    res.json(Object.values(blockchain));
});

// Home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(3000, () => console.log("Server running on port 3000"));