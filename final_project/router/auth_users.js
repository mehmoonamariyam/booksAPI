const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

// Store registered users
let users = [];

// Check if username exists
const isValid = (username) => {
    return users.some(user => user.username === username);
}

// Check if username and password match
const authenticatedUser = (username, password) => {
    return users.some(user => user.username === username && user.password === password);
}

// REGISTER a new user (optional, if you want it here)
regd_users.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    if (isValid(username)) {
        return res.status(409).json({ message: "User already exists" });
    }

    users.push({ username, password });

    return res.status(200).json({ message: "User registered successfully", user: { username } });
});

// LOGIN
regd_users.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    if (!authenticatedUser(username, password)) {
        return res.status(401).json({ message: "Invalid username or password" });
    }

    // Create JWT token
    const accessToken = jwt.sign({ username }, "access", { expiresIn: 60 * 60 }); // 1 hour

    // Store username and token in session
    req.session.authorization = { accessToken, username };

    return res.status(200).json({ message: "Login successful", token: accessToken });
});

// ADD or MODIFY a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;

    // Check if user is logged in
    if (!req.session || !req.session.authorization) {
        return res.status(403).json({ message: "User not logged in" });
    }

    const username = req.session.authorization.username;
    const review = req.query.review;

    if (!books[isbn]) {
        return res.status(404).json({ message: "Book not found" });
    }

    if (!review) {
        return res.status(400).json({ message: "Review text is required as a query parameter" });
    }

    // Add or update review
    books[isbn].reviews[username] = review;

    return res.status(200).json({
        message: `Review added/updated for ISBN ${isbn} by user ${username}`,
        reviews: books[isbn].reviews
    });
});

// DELETE a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;

    // Check if user is logged in
    if (!req.session || !req.session.authorization) {
        return res.status(403).json({ message: "User not logged in" });
    }

    const username = req.session.authorization.username;

    if (!books[isbn]) {
        return res.status(404).json({ message: "Book not found" });
    }

    if (!books[isbn].reviews[username]) {
        return res.status(404).json({ message: "No review found for this user" });
    }

    // Delete the review
    delete books[isbn].reviews[username];

    return res.status(200).json({
        message: `Review by ${username} deleted successfully`,
        reviews: books[isbn].reviews
    });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
