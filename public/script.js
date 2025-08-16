// API Base URL
const API_BASE_URL = '/api';

// Utility functions
function showMessage(message, type = 'success') {
    const messageDiv = document.createElement('div');
    messageDiv.className = type;
    messageDiv.textContent = message;
    
    const container = document.querySelector('.container');
    container.insertBefore(messageDiv, container.firstChild);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

function showLoading() {
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'loading';
    loadingDiv.textContent = 'Loading...';
    loadingDiv.id = 'loading';
    
    const container = document.querySelector('.container');
    container.appendChild(loadingDiv);
}

function hideLoading() {
    const loadingDiv = document.getElementById('loading');
    if (loadingDiv) {
        loadingDiv.remove();
    }
}

// API Functions
async function fetchBooks() {
    try {
        const response = await fetch(`${API_BASE_URL}/books`);
        if (!response.ok) {
            throw new Error('Failed to fetch books');
        }
        return await response.json();
    } catch (error) {
        console.error('Error fetching books:', error);
        throw error;
    }
}

async function fetchBook(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/books/${id}`);
        if (!response.ok) {
            throw new Error('Book not found');
        }
        return await response.json();
    } catch (error) {
        console.error('Error fetching book:', error);
        throw error;
    }
}

async function createBook(bookData) {
    try {
        const response = await fetch(`${API_BASE_URL}/books`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookData),
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to create book');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error creating book:', error);
        throw error;
    }
}

async function updateBook(id, bookData) {
    try {
        const response = await fetch(`${API_BASE_URL}/books/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookData),
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to update book');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error updating book:', error);
        throw error;
    }
}

async function deleteBook(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/books/${id}`, {
            method: 'DELETE',
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to delete book');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Error deleting book:', error);
        throw error;
    }
}

// UI Functions
function renderBookCard(book) {
    const stars = '★'.repeat(Math.floor(book.rating)) + '☆'.repeat(5 - Math.floor(book.rating));
    
    return `
        <div class="book-card" onclick="viewBookDetails('${book.id}')">
            <img src="${book.coverImage}" alt="${book.title}" class="book-cover" onerror="this.src='https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop'">
            <div class="book-info">
                <h3 class="book-title">${book.title}</h3>
                <p class="book-author">by ${book.author}</p>
                <div class="book-meta">
                    <span class="book-genre">${book.genre}</span>
                    <div class="book-rating">
                        <span class="star">${stars}</span>
                        <span>${book.rating}</span>
                    </div>
                </div>
                <p class="book-year">${book.publishedYear}</p>
            </div>
        </div>
    `;
}

function renderBooksGrid(books) {
    const booksGrid = document.querySelector('.books-grid');
    if (!booksGrid) return;
    
    if (books.length === 0) {
        booksGrid.innerHTML = '<p style="text-align: center; color: white; grid-column: 1 / -1; font-size: 1.2rem;">No books found</p>';
        return;
    }
    
    booksGrid.innerHTML = books.map(book => renderBookCard(book)).join('');
}

function renderBookDetails(book) {
    const container = document.querySelector('.container');
    const stars = '★'.repeat(Math.floor(book.rating)) + '☆'.repeat(5 - Math.floor(book.rating));
    
    container.innerHTML = `
        <div class="header">
            <h1>Book Details</h1>
            <div class="nav">
                <a href="/">← Back to Books</a>
                <a href="/create">Add New Book</a>
            </div>
        </div>
        
        <div class="book-details">
            <div class="book-details-header">
                <img src="${book.coverImage}" alt="${book.title}" class="book-details-cover" onerror="this.src='https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop'">
                <div class="book-details-info">
                    <h1>${book.title}</h1>
                    <p class="book-details-author">by ${book.author}</p>
                    <div class="book-details-meta">
                        <span>${book.genre}</span>
                        <span>${book.publishedYear}</span>
                        <span>${book.pages} pages</span>
                        <span>ISBN: ${book.isbn}</span>
                        <span>Rating: ${stars} (${book.rating})</span>
                    </div>
                    <p class="book-details-description">${book.description}</p>
                </div>
            </div>
            
            <div class="book-actions">
                <button class="btn" onclick="editBook('${book.id}')">Edit Book</button>
                <button class="btn btn-danger" onclick="deleteBookConfirm('${book.id}')">Delete Book</button>
            </div>
        </div>
    `;
}

// Page Functions
async function loadBooksPage() {
    try {
        showLoading();
        const books = await fetchBooks();
        renderBooksGrid(books);
        
        // Add search and filter functionality
        addSearchAndFilter(books);
    } catch (error) {
        showMessage('Failed to load books: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function loadBookDetailsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const bookId = urlParams.get('id') || window.location.pathname.split('/').pop();
    
    if (!bookId) {
        showMessage('Book ID not found', 'error');
        return;
    }
    
    try {
        showLoading();
        const book = await fetchBook(bookId);
        renderBookDetails(book);
    } catch (error) {
        showMessage('Failed to load book details: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

function loadCreateBookPage() {
    const container = document.querySelector('.container');
    container.innerHTML = `
        <div class="header">
            <h1>Add New Book</h1>
            <div class="nav">
                <a href="/">← Back to Books</a>
            </div>
        </div>
        
        <div class="form-container">
            <h2 class="form-title">Create New Book</h2>
            <form id="createBookForm">
                <div class="form-group">
                    <label for="title">Title *</label>
                    <input type="text" id="title" name="title" required>
                </div>
                
                <div class="form-group">
                    <label for="author">Author *</label>
                    <input type="text" id="author" name="author" required>
                </div>
                
                <div class="form-group">
                    <label for="genre">Genre</label>
                    <select id="genre" name="genre">
                        <option value="">Select Genre</option>
                        <option value="Fiction">Fiction</option>
                        <option value="Non-Fiction">Non-Fiction</option>
                        <option value="Mystery">Mystery</option>
                        <option value="Romance">Romance</option>
                        <option value="Science Fiction">Science Fiction</option>
                        <option value="Fantasy">Fantasy</option>
                        <option value="Classic">Classic</option>
                        <option value="Dystopian">Dystopian</option>
                        <option value="Biography">Biography</option>
                        <option value="History">History</option>
                        <option value="Self-Help">Self-Help</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="publishedYear">Published Year</label>
                    <input type="number" id="publishedYear" name="publishedYear" min="1800" max="${new Date().getFullYear() + 1}">
                </div>
                
                <div class="form-group">
                    <label for="description">Description</label>
                    <textarea id="description" name="description" rows="4"></textarea>
                </div>
                
                <div class="form-group">
                    <label for="isbn">ISBN</label>
                    <input type="text" id="isbn" name="isbn">
                </div>
                
                <div class="form-group">
                    <label for="pages">Number of Pages</label>
                    <input type="number" id="pages" name="pages" min="1">
                </div>
                
                <div class="form-group">
                    <label for="rating">Rating (1-5)</label>
                    <input type="number" id="rating" name="rating" min="0" max="5" step="0.1">
                </div>
                
                <div class="form-group">
                    <label for="coverImage">Cover Image URL</label>
                    <input type="url" id="coverImage" name="coverImage" placeholder="https://example.com/image.jpg">
                </div>
                
                <button type="submit" class="btn">Create Book</button>
            </form>
        </div>
    `;
    
    // Add form submission handler
    document.getElementById('createBookForm').addEventListener('submit', handleCreateBook);
}

// Event Handlers
async function handleCreateBook(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const bookData = Object.fromEntries(formData.entries());
    
    // Convert numeric fields
    if (bookData.publishedYear) bookData.publishedYear = parseInt(bookData.publishedYear);
    if (bookData.pages) bookData.pages = parseInt(bookData.pages);
    if (bookData.rating) bookData.rating = parseFloat(bookData.rating);
    
    try {
        showLoading();
        const newBook = await createBook(bookData);
        showMessage('Book created successfully!');
        setTimeout(() => {
            window.location.href = `/book/${newBook.id}`;
        }, 1500);
    } catch (error) {
        showMessage('Failed to create book: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

function viewBookDetails(bookId) {
    window.location.href = `/book/${bookId}`;
}

function editBook(bookId) {
    // For now, redirect to create page with pre-filled data
    // In a real app, you'd have a separate edit page
    window.location.href = `/create?edit=${bookId}`;
}

async function deleteBookConfirm(bookId) {
    if (!confirm('Are you sure you want to delete this book?')) {
        return;
    }
    
    try {
        showLoading();
        await deleteBook(bookId);
        showMessage('Book deleted successfully!');
        setTimeout(() => {
            window.location.href = '/';
        }, 1500);
    } catch (error) {
        showMessage('Failed to delete book: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Search and Filter functionality
function addSearchAndFilter(allBooks) {
    const booksGrid = document.querySelector('.books-grid');
    if (!booksGrid) return;
    
    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-container';
    searchContainer.innerHTML = `
        <input type="text" class="search-input" placeholder="Search books by title, author, or genre..." id="searchInput">
        <div class="filter-options">
            <select class="filter-select" id="genreFilter">
                <option value="">All Genres</option>
                <option value="Fiction">Fiction</option>
                <option value="Non-Fiction">Non-Fiction</option>
                <option value="Mystery">Mystery</option>
                <option value="Romance">Romance</option>
                <option value="Science Fiction">Science Fiction</option>
                <option value="Fantasy">Fantasy</option>
                <option value="Classic">Classic</option>
                <option value="Dystopian">Dystopian</option>
                <option value="Biography">Biography</option>
                <option value="History">History</option>
                <option value="Self-Help">Self-Help</option>
            </select>
            <select class="filter-select" id="ratingFilter">
                <option value="">All Ratings</option>
                <option value="4">4+ Stars</option>
                <option value="3">3+ Stars</option>
                <option value="2">2+ Stars</option>
            </select>
        </div>
    `;
    
    booksGrid.parentNode.insertBefore(searchContainer, booksGrid);
    
    // Add event listeners
    const searchInput = document.getElementById('searchInput');
    const genreFilter = document.getElementById('genreFilter');
    const ratingFilter = document.getElementById('ratingFilter');
    
    function filterBooks() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedGenre = genreFilter.value;
        const selectedRating = parseFloat(ratingFilter.value) || 0;
        
        const filteredBooks = allBooks.filter(book => {
            const matchesSearch = !searchTerm || 
                book.title.toLowerCase().includes(searchTerm) ||
                book.author.toLowerCase().includes(searchTerm) ||
                book.genre.toLowerCase().includes(searchTerm);
            
            const matchesGenre = !selectedGenre || book.genre === selectedGenre;
            const matchesRating = book.rating >= selectedRating;
            
            return matchesSearch && matchesGenre && matchesRating;
        });
        
        renderBooksGrid(filteredBooks);
    }
    
    searchInput.addEventListener('input', filterBooks);
    genreFilter.addEventListener('change', filterBooks);
    ratingFilter.addEventListener('change', filterBooks);
}

// Navigation
function navigateTo(page) {
    window.location.href = page;
}

// Initialize page based on current URL
document.addEventListener('DOMContentLoaded', function() {
    const path = window.location.pathname;
    
    if (path === '/' || path === '/index.html') {
        loadBooksPage();
    } else if (path === '/create') {
        loadCreateBookPage();
    } else if (path.startsWith('/book/')) {
        loadBookDetailsPage();
    }
});
