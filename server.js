
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));


// Database file paths
const DB_FILE = path.join(__dirname, 'data', 'books.json');
const USERS_FILE = path.join(__dirname, 'data', 'users.json');

// In-memory session store
const sessions = {};
// Helper function to read users from JSON file
function readUsers() {
    try {
        const data = fs.readFileSync(USERS_FILE, 'utf8');
        return JSON.parse(data).users;
    } catch (error) {
        console.error('Error reading users:', error);
        return [];
    }
}

// Helper function to generate session token
function generateToken() {
    return crypto.randomBytes(32).toString('hex');
}

// Authentication middleware
function authMiddleware(req, res, next) {
    if (req.path === '/api/login') return next(); // Allow login without token
    const token = req.headers['x-session-token'];
    if (!token || !sessions[token]) {
        return res.status(401).json({ error: 'Unauthorized: Invalid or missing session token' });
    }
    req.user = sessions[token];
    next();
}

app.use('/api', authMiddleware);
// POST /api/login - Authenticate user and return session token
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
    }
    const users = readUsers();
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    // Generate session token
    const token = generateToken();
    sessions[token] = { username };
    res.json({ token });
});

// Helper function to read books from JSON file
function readBooks() {
    try {
        const data = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading books:', error);
        return [];
    }
}

// Helper function to write books to JSON file
function writeBooks(books) {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(books, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing books:', error);
        return false;
    }
}

// Helper function to generate unique ID
function generateId() {
    const books = readBooks();
    const maxId = books.reduce((max, book) => Math.max(max, parseInt(book.id)), 0);
    return (maxId + 1).toString();
}

// API Routes

// GET /api/books - Get all books (protected)
app.get('/api/books', (req, res) => {
    try {
        const books = readBooks();
        res.json(books);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch books' });
    }
});

// GET /api/books/:id - Get a specific book by ID (protected)
app.get('/api/books/:id', (req, res) => {
    try {
        const books = readBooks();
        const book = books.find(b => b.id === req.params.id);
        
        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }
        
        res.json(book);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch book' });
    }
});

// POST /api/books - Create a new book (protected)
app.post('/api/books', (req, res) => {
    try {
        const { title, author, genre, publishedYear, description, isbn, pages, rating, coverImage } = req.body;
        
        // Validation
        if (!title || !author) {
            return res.status(400).json({ error: 'Title and author are required' });
        }
        
        const books = readBooks();
        const newBook = {
            id: generateId(),
            title,
            author,
            genre: genre || 'Unknown',
            publishedYear: publishedYear || new Date().getFullYear(),
            description: description || '',
            isbn: isbn || '',
            pages: pages || 0,
            rating: rating || 0,
            coverImage: coverImage || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop'
        };
        
        books.push(newBook);
        
        if (writeBooks(books)) {
            res.status(201).json(newBook);
        } else {
            res.status(500).json({ error: 'Failed to save book' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to create book' });
    }
});

// PUT /api/books/:id - Update a book (protected)
app.put('/api/books/:id', (req, res) => {
    try {
        const books = readBooks();
        const bookIndex = books.findIndex(b => b.id === req.params.id);
        
        if (bookIndex === -1) {
            return res.status(404).json({ error: 'Book not found' });
        }
        
        const updatedBook = { ...books[bookIndex], ...req.body };
        books[bookIndex] = updatedBook;
        
        if (writeBooks(books)) {
            res.json(updatedBook);
        } else {
            res.status(500).json({ error: 'Failed to update book' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to update book' });
    }
});

// DELETE /api/books/:id - Delete a book (protected)
app.delete('/api/books/:id', (req, res) => {
    try {
        const books = readBooks();
        const filteredBooks = books.filter(b => b.id !== req.params.id);
        
        if (filteredBooks.length === books.length) {
            return res.status(404).json({ error: 'Book not found' });
        }
        
        if (writeBooks(filteredBooks)) {
            res.json({ message: 'Book deleted successfully' });
        } else {
            res.status(500).json({ error: 'Failed to delete book' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete book' });
    }
});

// Serve the main HTML pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/create', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'create.html'));
});

app.get('/book/:id', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'book-details.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`API endpoints:`);
    console.log(`  GET    /api/books - Get all books`);
    console.log(`  GET    /api/books/:id - Get book by ID`);
    console.log(`  POST   /api/books - Create new book`);
    console.log(`  PUT    /api/books/:id - Update book`);
    console.log(`  DELETE /api/books/:id - Delete book`);
});
