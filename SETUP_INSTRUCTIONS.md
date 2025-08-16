# Setup Instructions for Book Management System

## Prerequisites

Before running this application, you need to install Node.js and npm.

### Installing Node.js

**Option 1: Using Homebrew (Recommended for macOS)**
```bash
# Fix Homebrew permissions first (if needed)
sudo chown -R $(whoami) /opt/homebrew

# Install Node.js
brew install node
```

**Option 2: Download from Official Website**
1. Go to https://nodejs.org/
2. Download the LTS version for macOS
3. Run the installer

**Option 3: Using Node Version Manager (nvm)**
```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Restart terminal or run
source ~/.zshrc

# Install Node.js
nvm install --lts
nvm use --lts
```

### Verify Installation
```bash
node --version
npm --version
```

## Running the Application

Once Node.js is installed:

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Server**
   ```bash
   # Development mode (with auto-restart)
   npm run dev
   
   # Production mode
   npm start
   ```

3. **Access the Application**
   - Open your browser and go to `http://localhost:3000`
   - The application will be ready to use!

## Alternative: Static Version (No Server Required)

If you can't install Node.js, you can use the static version:

1. Open `public/index.html` directly in your browser
2. Note: Some features like creating/editing books won't work without the server
3. The book listing will show the sample data from `data/books.json`

## Troubleshooting

### Homebrew Permission Issues
If you get permission errors with Homebrew:
```bash
sudo chown -R $(whoami) /opt/homebrew
chmod u+w /opt/homebrew
```

### Port Already in Use
If port 3000 is already in use:
```bash
# Use a different port
PORT=3001 npm start
```

### Node.js Not Found
If Node.js is installed but not found:
```bash
# Add to your PATH in ~/.zshrc
export PATH="/usr/local/bin:$PATH"
# or
export PATH="/opt/homebrew/bin:$PATH"

# Then restart terminal or run
source ~/.zshrc
```

## Project Structure

The application is already set up with:

- ✅ **Backend**: Node.js server with Express API (`server.js`)
- ✅ **Frontend**: HTML, CSS, JavaScript files in `public/`
- ✅ **Database**: JSON file with sample book data (`data/books.json`)
- ✅ **Dependencies**: All required packages in `package.json`
- ✅ **Documentation**: Complete README and setup instructions

## Features Ready to Use

Once the server is running, you'll have:

1. **📖 Book Listing Page** - View all books with search and filters
2. **➕ Create Book Page** - Add new books with a comprehensive form
3. **📋 Book Details Page** - View detailed information about each book
4. **🔍 Search & Filter** - Find books by title, author, genre, or rating
5. **📱 Responsive Design** - Works on all devices
6. **🎨 Modern UI** - Beautiful gradient design with animations

## Next Steps

After installing Node.js and starting the server:

1. Visit `http://localhost:3000` to see the book listing
2. Click "Add New Book" to create your first book
3. Click on any book to view its details
4. Use the search and filter features to find specific books
5. Try editing and deleting books to test all functionality

The application is fully functional and ready to use once Node.js is installed!
