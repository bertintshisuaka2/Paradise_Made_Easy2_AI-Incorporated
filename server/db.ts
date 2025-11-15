import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  trips, 
  InsertTrip, 
  tripGuests, 
  InsertTripGuest, 
  itineraryItems, 
  InsertItineraryItem, 
  posts, 
  InsertPost, 
  comments, 
  InsertComment 
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Trip queries
export async function createTrip(trip: InsertTrip) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(trips).values(trip);
  // MySQL returns insertId as a number
  return Number((result as any).insertId || 0);
}

export async function getUserTrips(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  // Get trips created by user or where user is a guest
  const createdTrips = await db.select().from(trips).where(eq(trips.createdBy, userId));
  const guestTrips = await db
    .select({
      id: trips.id,
      title: trips.title,
      destination: trips.destination,
      startDate: trips.startDate,
      endDate: trips.endDate,
      price: trips.price,
      description: trips.description,
      imageUrl: trips.imageUrl,
      createdBy: trips.createdBy,
      createdAt: trips.createdAt,
      updatedAt: trips.updatedAt,
    })
    .from(tripGuests)
    .leftJoin(trips, eq(tripGuests.tripId, trips.id))
    .where(eq(tripGuests.userId, userId));

  const allTrips = [...createdTrips, ...guestTrips.filter(g => g.id !== null).map(g => ({
    id: g.id!,
    title: g.title!,
    destination: g.destination!,
    startDate: g.startDate!,
    endDate: g.endDate!,
    price: g.price!,
    description: g.description,
    imageUrl: g.imageUrl,
    createdBy: g.createdBy!,
    createdAt: g.createdAt!,
    updatedAt: g.updatedAt!,
  }))];  
  return allTrips.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
}

export async function getAllTrips() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(trips).orderBy(trips.createdAt);
}

export async function getTripById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(trips).where(eq(trips.id, id)).limit(1);
  return result[0] || null;
}

export async function getItineraryByTripId(tripId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(itineraryItems).where(eq(itineraryItems.tripId, tripId)).orderBy(itineraryItems.sortOrder);
}

export async function addItineraryItem(item: InsertItineraryItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(itineraryItems).values(item);
}

// Guest queries
export async function updateGuestStatus(guestId: number, status: "invited" | "confirmed" | "declined", userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Verify the guest belongs to the user
  const guest = await db.select().from(tripGuests).where(eq(tripGuests.id, guestId)).limit(1);
  if (guest.length === 0) {
    throw new Error("Guest not found");
  }
  if (guest[0].userId !== userId) {
    throw new Error("Unauthorized to update this guest status");
  }
  
  await db.update(tripGuests).set({ status }).where(eq(tripGuests.id, guestId));
}

export async function getTripGuests(tripId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select({
      id: tripGuests.id,
      userId: tripGuests.userId,
      status: tripGuests.status,
      addedAt: tripGuests.addedAt,
      userName: users.name,
      userEmail: users.email,
    })
    .from(tripGuests)
    .leftJoin(users, eq(tripGuests.userId, users.id))
    .where(eq(tripGuests.tripId, tripId));
  return result;
}

export async function addTripGuest(guest: InsertTripGuest) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(tripGuests).values(guest);
}

// Post queries
export async function getPostsByTripId(tripId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select({
      id: posts.id,
      content: posts.content,
      imageUrl: posts.imageUrl,
      createdAt: posts.createdAt,
      userId: posts.userId,
      userName: users.name,
    })
    .from(posts)
    .leftJoin(users, eq(posts.userId, users.id))
    .where(eq(posts.tripId, tripId))
    .orderBy(posts.createdAt);
  return result;
}

export async function createPost(post: InsertPost) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(posts).values(post);
}

export async function deletePost(postId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(posts).where(eq(posts.id, postId));
}

// Comment queries
export async function getCommentsByPostId(postId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select({
      id: comments.id,
      content: comments.content,
      createdAt: comments.createdAt,
      userId: comments.userId,
      userName: users.name,
    })
    .from(comments)
    .leftJoin(users, eq(comments.userId, users.id))
    .where(eq(comments.postId, postId))
    .orderBy(comments.createdAt);
  return result;
}

export async function createComment(comment: InsertComment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(comments).values(comment);
}

// Gallery queries
export async function getPhotosByTripId(tripId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db
    .select({
      id: posts.id,
      imageUrl: posts.imageUrl,
      content: posts.content,
      createdAt: posts.createdAt,
      userId: posts.userId,
      userName: users.name,
    })
    .from(posts)
    .leftJoin(users, eq(posts.userId, users.id))
    .where(eq(posts.tripId, tripId))
    .orderBy(desc(posts.createdAt));
  // Filter only posts with images
  return result.filter(post => post.imageUrl !== null);
}
