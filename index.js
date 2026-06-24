const express = require("express");

const app = express();
app.use(express.json());

// In-memory storage
let events = [];
let currentId = 1;

/*
====================================
1. CREATE EVENT
POST /events
====================================
*/
app.post("/events", (req, res) => {
  const { name, date, totalSeats } = req.body;

  // Validation
  if (!name || !date || totalSeats === undefined) {
    return res.status(400).json({
      success: false,
      message: "name, date and totalSeats are required"
    });
  }

  if (typeof totalSeats !== "number" || totalSeats <= 0) {
    return res.status(400).json({
      success: false,
      message: "totalSeats must be a positive number"
    });
  }

  const event = {
    id: currentId++,
    name,
    date,
    totalSeats,
    bookedSeats: 0,
    availableSeats: totalSeats
  };

  events.push(event);

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: event
  });
});

/*
====================================
2. GET ALL EVENTS
GET /events
====================================
*/
app.get("/events", (req, res) => {
  res.status(200).json({
    success: true,
    count: events.length,
    data: events
  });
});

/*
====================================
3. GET SINGLE EVENT
GET /events/:id
====================================
*/
app.get("/events/:id", (req, res) => {
  const id = parseInt(req.params.id);

  const event = events.find(e => e.id === id);

  if (!event) {
    return res.status(404).json({
      success: false,
      message: "Event not found"
    });
  }

  res.status(200).json({
    success: true,
    data: event
  });
});

/*
====================================
4. BOOK SEAT
POST /events/:id/book
====================================
*/
app.post("/events/:id/book", (req, res) => {
  const id = parseInt(req.params.id);

  const event = events.find(e => e.id === id);

  if (!event) {
    return res.status(404).json({
      success: false,
      message: "Event not found"
    });
  }

  // Prevent overbooking
  if (event.availableSeats <= 0) {
    return res.status(400).json({
      success: false,
      message: "No seats available"
    });
  }

  event.bookedSeats += 1;
  event.availableSeats -= 1;

  res.status(200).json({
    success: true,
    message: "Seat booked successfully",
    data: {
      eventId: event.id,
      bookedSeats: event.bookedSeats,
      availableSeats: event.availableSeats
    }
  });
});

/*
====================================
5. GLOBAL ERROR HANDLER
====================================
*/
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error"
  });
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});