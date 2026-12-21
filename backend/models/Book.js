const mongoose = require("mongoose");

const GENRES = ["Fiction", "Classic", "Fantasy", "Sci-fi", "Mystery", "Non-fiction", "Self-help", "Biography", "Tech", "Poetry", "Other"];
const STATUSES = ["want", "reading", "finished"];

// Collapse repeated whitespace/tabs so " \t Don Quixote" becomes "Don Quixote"
const clean = (v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v);

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], set: clean, maxlength: 120 },
    author: { type: String, required: [true, "Author is required"], set: clean, maxlength: 80 },
    genre: { type: String, enum: GENRES, default: "Other" },
    status: { type: String, enum: STATUSES, default: "want" },
    pages: { type: Number, min: 0, max: 10000, default: 0 },
    read: { type: Number, min: 0, max: 10000, default: 0 },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    link: {
      type: String,
      set: clean,
      default: "",
      validate: { validator: (v) => !v || /^https?:\/\//i.test(v), message: "Link must start with http:// or https://" },
    },
    notes: { type: String, maxlength: 600, default: "" },
    finishedAt: { type: Date },
  },
  { timestamps: true }
);

// Same title + author (case-insensitive) can only be added once
bookSchema.index({ title: 1, author: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

bookSchema.pre("validate", function () {
  if (this.status === "finished") {
    if (this.pages) this.read = this.pages;
    if (!this.finishedAt) this.finishedAt = new Date();
  } else {
    this.finishedAt = undefined;
  }
  if (this.pages && this.read > this.pages) {
    this.invalidate("read", "Pages read can't be more than total pages");
  }
});

// Send "id" instead of "_id" and drop "__v"
bookSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Book", bookSchema);
module.exports.GENRES = GENRES;
module.exports.STATUSES = STATUSES;
