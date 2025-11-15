import { drizzle } from "drizzle-orm/mysql2";
import { trips, itineraryItems, tripGuests, posts, users } from "./drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

async function seed() {
  console.log("Seeding database...");

  // Get first user (owner)
  const usersList = await db.select().from(users).limit(1);
  if (usersList.length === 0) {
    console.log("No users found. Please log in first to create a user.");
    return;
  }
  const userId = usersList[0].id;

  // Create a sample trip
  const tripResult = await db.insert(trips).values({
    title: "Barbados Beach Getaway",
    destination: "Barbados",
    startDate: new Date("2024-06-15"),
    endDate: new Date("2024-06-19"),
    price: 1500,
    description: "An exclusive tropical paradise experience with friends and family. Enjoy pristine beaches, crystal-clear waters, and unforgettable adventures.",
    imageUrl: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1200&h=600&fit=crop",
    createdBy: userId,
  });

  const tripId = Number(tripResult[0].insertId);

  // Add itinerary items
  await db.insert(itineraryItems).values([
    {
      tripId,
      date: new Date("2024-06-15"),
      time: "11:00 AM",
      activity: "Arrive in Barbados",
      sortOrder: 1,
    },
    {
      tripId,
      date: new Date("2024-06-15"),
      time: "6:00 PM",
      activity: "Welcome Dinner at the Resort",
      sortOrder: 2,
    },
    {
      tripId,
      date: new Date("2024-06-16"),
      time: "8:00 AM",
      activity: "Breakfast Buffet",
      sortOrder: 3,
    },
    {
      tripId,
      date: new Date("2024-06-16"),
      time: "11:00 AM",
      activity: "Snorkeling with Sea Turtles",
      sortOrder: 4,
    },
    {
      tripId,
      date: new Date("2024-06-16"),
      time: "6:00 PM",
      activity: "All White Dinner Party",
      sortOrder: 5,
    },
    {
      tripId,
      date: new Date("2024-06-17"),
      time: "11:00 AM",
      activity: "Brunch by the Beach",
      sortOrder: 6,
    },
    {
      tripId,
      date: new Date("2024-06-17"),
      time: "2:00 PM",
      activity: "Harrison's Cave Tour",
      sortOrder: 7,
    },
    {
      tripId,
      date: new Date("2024-06-17"),
      time: "7:00 PM",
      activity: "Beach Show and Dinner",
      sortOrder: 8,
    },
    {
      tripId,
      date: new Date("2024-06-18"),
      time: "10:00 AM",
      activity: "Island Breakfast",
      sortOrder: 9,
    },
    {
      tripId,
      date: new Date("2024-06-18"),
      time: "12:00 PM",
      activity: "Island Tour",
      sortOrder: 10,
    },
    {
      tripId,
      date: new Date("2024-06-18"),
      time: "3:00 PM",
      activity: "Local Food Tour",
      sortOrder: 11,
    },
    {
      tripId,
      date: new Date("2024-06-19"),
      time: "11:00 AM",
      activity: "Departure - Until Next Time!",
      sortOrder: 12,
    },
  ]);

  // Add current user as guest
  await db.insert(tripGuests).values({
    tripId,
    userId,
    status: "confirmed",
  });

  // Add sample posts
  await db.insert(posts).values([
    {
      tripId,
      userId,
      content: "So excited for this trip! Can't wait to swim with the turtles! 🐢🌊",
    },
    {
      tripId,
      userId,
      content: "Has anyone been to Barbados before? Any tips on what to pack?",
    },
  ]);

  console.log("✅ Database seeded successfully!");
  console.log(`Trip ID: ${tripId}`);
}

seed().catch(console.error).finally(() => process.exit(0));
