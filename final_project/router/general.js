const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();

// Function to check if user exists
const doesExist = (username) => {
    return users.some((user) => user.username === username);
};

// ------------------ REGISTER ROUTE ------------------
public_users.post('/register', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    if (doesExist(username)) {
        return res.status(409).json({ message: "User already exists" });
    }

    users.push({ username, password });

    return res.status(200).json({ message: "User registered successfully", user: { username } });
});

// ------------------ GET ALL BOOKS ------------------
// Using Promise
public_users.get('/books-promise', (req, res) => {
    const getBooks = () => {
        return new Promise((resolve, reject) => {
            if (books) resolve(books);
            else reject("No books available");
        });
    };

    getBooks()
        .then(data => res.status(200).json(data))
        .catch(err => res.status(500).json({ message: err }));
});

// Using async/await
public_users.get('/books-async', async (req, res) => {
    try {
        const fetchBooks = () => new Promise((resolve, reject) => {
            if (books) resolve(books);
            else reject("No books found");
        });

        const data = await fetchBooks();
        return res.status(200).json(data);
    } catch (err) {
        return res.status(500).json({ message: err });
    }
});

// ------------------ GET BOOK BY ISBN ------------------
// Promise
public_users.get('/isbn-promise/:isbn', (req, res) => {
    const { isbn } = req.params;

    const getBookByISBN = (isbn) => new Promise((resolve, reject) => {
        if (books[isbn]) resolve(books[isbn]);
        else reject("Book not found");
    });

    getBookByISBN(isbn)
        .then(book => res.status(200).json(book))
        .catch(err => res.status(404).json({ message: err }));
});

// Async/await
public_users.get('/isbn-async/:isbn', async (req, res) => {
    const { isbn } = req.params;
    const fetchBook = () => new Promise((resolve, reject) => {
        if (books[isbn]) resolve(books[isbn]);
        else reject("Book not found");
    });

    try {
        const book = await fetchBook();
        return res.status(200).json(book);
    } catch (err) {
        return res.status(404).json({ message: err });
    }
});

// ------------------ GET BOOKS BY AUTHOR ------------------
// Promise
public_users.get('/author-promise/:author', (req, res) => {
    const author = req.params.author.toLowerCase().trim();

    const getBooksByAuthor = () => new Promise((resolve, reject) => {
        const filteredBooks = Object.entries(books)
            .filter(([isbn, book]) => book.author.toLowerCase().trim() === author)
            .map(([isbn, book]) => ({ isbn, ...book }));

        filteredBooks.length > 0 ? resolve(filteredBooks) : reject("No books found for this author");
    });

    getBooksByAuthor()
        .then(data => res.status(200).json(data))
        .catch(err => res.status(404).json({ message: err }));
});

// Async/await
public_users.get('/author-async/:author', async (req, res) => {
    const author = req.params.author.toLowerCase().trim();

    const fetchBooksByAuthor = () => new Promise((resolve, reject) => {
        const filteredBooks = Object.entries(books)
            .filter(([isbn, book]) => book.author.toLowerCase().trim() === author)
            .map(([isbn, book]) => ({ isbn, ...book }));

        filteredBooks.length > 0 ? resolve(filteredBooks) : reject("No books found for this author");
    });

    try {
        const data = await fetchBooksByAuthor();
        res.status(200).json(data);
    } catch (err) {
        res.status(404).json({ message: err });
    }
});

// ------------------ GET BOOKS BY TITLE ------------------
// Promise
public_users.get('/title-promise/:title', (req, res) => {
    const title = req.params.title.toLowerCase().trim();

    const getBooksByTitle = () => new Promise((resolve, reject) => {
        const filteredBooks = Object.entries(books)
            .filter(([isbn, book]) => book.title.toLowerCase().trim() === title)
            .map(([isbn, book]) => ({ isbn, ...book }));

        filteredBooks.length > 0 ? resolve(filteredBooks) : reject("No books found with this title");
    });

    getBooksByTitle()
        .then(data => res.status(200).json(data))
        .catch(err => res.status(404).json({ message: err }));
});

// Async/await
public_users.get('/title-async/:title', async (req, res) => {
    const title = req.params.title.toLowerCase().trim();

    const fetchBooksByTitle = () => new Promise((resolve, reject) => {
        const filteredBooks = Object.entries(books)
            .filter(([isbn, book]) => book.title.toLowerCase().trim() === title)
            .map(([isbn, book]) => ({ isbn, ...book }));

        filteredBooks.length > 0 ? resolve(filteredBooks) : reject("No books found with this title");
    });

    try {
        const data = await fetchBooksByTitle();
        res.status(200).json(data);
    } catch (err) {
        res.status(404).json({ message: err });
    }
});

// ------------------ GET BOOK REVIEW ------------------
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    if (books[isbn]) {
        return res.status(200).json(books[isbn].reviews);
    } else {
        return res.status(404).json({ message: "Book not found" });
    }
});

module.exports.general = public_users;
