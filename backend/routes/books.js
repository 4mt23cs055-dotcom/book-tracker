const express = require("express");
const Book = require("../models/Book");

const router = express.Router();
const EDITABLE = ["title", "author", "genre", "status", "pages", "read", "rating", "link", "notes"];

// Only copy fields the client is allowed to set
const pick = (body = {}) => Object.fromEntries(EDITABLE.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

// GET /api/books?status=reading&genre=Tech&q=harry
router.get("/", async (req, res) => {
  const { status, genre, q } = req.query;
  const filter = {};
  if (status && status !== "all") filter.status = status;
  if (genre) filter.genre = genre;
  if (q) {
    const rx = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: rx }, { author: rx }, { notes: rx }];
  }
  const books = await Book.find(filter).sort({ createdAt: -1 });
  res.json(books);
});

// GET /api/books/stats
router.get("/stats", async (_req, res) => {
  const books = await Book.find();
  const year = new Date().getFullYear();
  const finished = books.filter((b) => b.status === "finished");
  const rated = finished.filter((b) => b.rating);
  res.json({
    total: books.length,
    reading: books.filter((b) => b.status === "reading").length,
    want: books.filter((b) => b.status === "want").length,
    finished: finished.length,
    finishedThisYear: finished.filter((b) => b.finishedAt && b.finishedAt.getFullYear() === year).length,
    pagesRead: books.reduce((s, b) => s + (b.read || 0), 0),
    avgRating: rated.length ? +(rated.reduce((s, b) => s + b.rating, 0) / rated.length).toFixed(1) : null,
  });
});

// GET /api/books/:id
router.get("/:id", async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: "Book not found" });
  res.json(book);
});

// POST /api/books
router.post("/", async (req, res) => {
  const book = await Book.create(pick(req.body));
  res.status(201).json(book);
});

// PUT /api/books/:id  (update any editable field)
router.put("/:id", async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: "Book not found" });
  const updates = pick(req.body);
  // Re-reading a finished book: reset progress unless the client sends it
  if (book.status === "finished" && updates.status && updates.status !== "finished" && updates.read === undefined) updates.read = 0;
  Object.assign(book, updates);
  await book.save();
  res.json(book);
});

// DELETE /api/books/:id
router.delete("/:id", async (req, res) => {
  const book = await Book.findByIdAndDelete(req.params.id);
  if (!book) return res.status(404).json({ message: "Book not found" });
  res.json({ message: "Book deleted", book });
});

module.exports = router;
