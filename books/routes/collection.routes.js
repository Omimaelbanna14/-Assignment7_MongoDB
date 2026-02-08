const express = require("express");
const router = express.Router();
const { getDB } = require("../config/db");

// Q1
router.post("/collection/books", async (req, res) => {
  const db = getDB();

  await db.createCollection("books", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["title"],
        properties: {
          title: {
            bsonType: "string",
            minLength: 1
          }
        }
      }
    }
  });

  res.json({ ok: 1 });
});


// Q2
router.post("/collection/authors", async (req, res) => {
  const db = getDB();

  const result = await db.collection("authors").insertOne({
    name: "Ahmed Ali",
    nationality: "Egyptian"
  });

  res.json(result);
});

// Q3
router.post("/collection/logs", async (req, res) => {
  const db = getDB();

  await db.createCollection("logs", {
    capped: true,
    size: 1024 * 1024
  });

  res.json({ ok: 1 });
});

// Q4
router.post("/collection/books/index", async (req, res) => {
  const db = getDB();

  const result = await db
    .collection("books")
    .createIndex({ title: 1 });

  res.json({ index: result });
});

// Q5
router.post("/books", async (req, res) => {
  const db = getDB();
  const result = await db.collection("books").insertOne(req.body);
  res.json(result);
});

// Q6
router.post("/books/batch", async (req, res) => {
  const db = getDB();
  const result = await db.collection("books").insertMany(req.body);
  res.json(result);
});

// Q7
router.post("/logs", async (req, res) => {
  const db = getDB();
  const result = await db.collection("logs").insertOne(req.body);
  res.json(result);
});

// Q8
router.patch("/books/:title", async (req, res) => {
  const db = getDB();
  const result = await db.collection("books").updateOne(
    { title: req.params.title },
    { $set: { year: 2022 } }
  );
  res.json(result);
});

// Q9
router.get("/books/title", async (req, res) => {
  const db = getDB();
  const book = await db.collection("books").findOne({
    title: req.query.title
  });
  res.json(book);
});

// Q10
router.get("/books/year", async (req, res) => {
  const db = getDB();
  const books = await db.collection("books").find({
    year: { $gte: 1990, $lte: 2010 }
  }).toArray();

  res.json(books);
});

// Q11
router.get("/books/genre", async (req, res) => {
  const db = getDB();
  const books = await db.collection("books").find({
    genres: req.query.genre
  }).toArray();

  res.json(books);
});

// Q12
router.get("/books/skip-limit", async (req, res) => {
  const db = getDB();

  const books = await db.collection("books")
    .find()
    .sort({ year: -1 })
    .skip(2)
    .limit(3)
    .toArray();

  res.json(books);
});

// Q13
router.get("/books/year-integer", async (req, res) => {
  const db = getDB();

  const books = await db.collection("books").find({
    year: { $type: "int" }
  }).toArray();

  res.json(books);
});

// Q14
router.get("/books/exclude-genres", async (req, res) => {
  const db = getDB();

  const books = await db.collection("books").find({
    genres: { $nin: ["Horror", "Science Fiction"] }
  }).toArray();

  res.json(books);
});

// Q15
router.get("/books/before-year", async (req, res) => {
  const db = getDB();
  const year = parseInt(req.query.year);

  const result = await db.collection("books").deleteMany({
    year: { $lt: year }
  });

  res.json(result);
});

// Q16
router.get("/books/aggregate1", async (req, res) => {
  const db = getDB();

  const books = await db.collection("books").aggregate([
    { $match: { year: { $gt: 2000 } } },
    { $sort: { year: -1 } }
  ]).toArray();

  res.json(books);
});

// Q17
router.get("/books/aggregate2", async (req, res) => {
  const db = getDB();

  const result = await db.collection("books").aggregate([
    {
      $match: { year: { $gt: 2000 } }
    },
    {
      $project: {
        _id: 0,
        title: 1,
        author: 1,
        year: 1
      }
    }
  ]).toArray();

  res.json(result);
});

// Q18
router.get("/books/aggregate3", async (req, res) => {
  const db = getDB();

  const result = await db.collection("books").aggregate([
    {
      $unwind: "$genres"
    },
    {
      $project: {
        _id: 0,
        title: 1,
        genres: 1
      }
    }
  ]).toArray();

  res.json(result);
});

// Q19
router.get("/books/aggregate4", async (req, res) => {
  const db = getDB();

  const result = await db.collection("logs").aggregate([
    {
      $lookup: {
        from: "books",
        localField: "book_id",
        foreignField: "_id",
        as: "book_details"
      }
    },
    {
      $project: {
        _id: 0,
        action: 1,
        book_details: {
          title: 1,
          author: 1,
          year: 1
        }
      }
    }
  ]).toArray();

  res.json(result);
});

module.exports = router;