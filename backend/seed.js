// Fills the database with sample books: npm run seed
require("dotenv").config();
const mongoose = require("mongoose");
const Book = require("./models/Book");

const y = new Date().getFullYear();
const books = [
  { title: "Alice's Adventures in Wonderland", author: "Lewis Carroll", genre: "Classic", status: "finished", pages: 192, rating: 4, notes: "Loved the tea party chapter.", finishedAt: new Date(y, 1, 2) },
  { title: "Don Quixote", author: "Miguel de Cervantes", genre: "Classic", status: "reading", pages: 1023, read: 412, notes: "Part 1, chapter 30." },
  { title: "Atomic Habits", author: "James Clear", genre: "Self-help", status: "finished", pages: 320, rating: 5, notes: "1% better every day.", finishedAt: new Date(y, 3, 20) },
  { title: "Clean Code", author: "Robert C. Martin", genre: "Tech", status: "reading", pages: 464, read: 150 },
  { title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy", status: "finished", pages: 310, rating: 5, finishedAt: new Date(y, 7, 1) },
  { title: "Wings of Fire", author: "A.P.J. Abdul Kalam", genre: "Biography", status: "want", pages: 180, notes: "Recommended by a friend." },
  { title: "Project Hail Mary", author: "Andy Weir", genre: "Sci-fi", status: "want", pages: 476 },
  { title: "The Silent Patient", author: "Alex Michaelides", genre: "Mystery", status: "finished", pages: 336, rating: 4, notes: "Did not see that ending coming!", finishedAt: new Date(y, 10, 18) },
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/booktracker");
    await Book.deleteMany({});
    await Book.syncIndexes();
    await Book.create(books);
    console.log(`🌱 Seeded ${books.length} books`);
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
