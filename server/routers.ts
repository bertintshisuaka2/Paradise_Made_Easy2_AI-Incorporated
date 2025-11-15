import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  trips: router({
    create: protectedProcedure
      .input((val: unknown) => {
        if (
          typeof val === "object" &&
          val !== null &&
          "title" in val &&
          typeof val.title === "string" &&
          "destination" in val &&
          typeof val.destination === "string" &&
          "startDate" in val &&
          typeof val.startDate === "string" &&
          "endDate" in val &&
          typeof val.endDate === "string" &&
          "price" in val &&
          typeof val.price === "number"
        ) {
          return {
            title: val.title,
            destination: val.destination,
            startDate: val.startDate,
            endDate: val.endDate,
            price: val.price,
            description: "description" in val && typeof val.description === "string" ? val.description : null,
            imageUrl: "imageUrl" in val && typeof val.imageUrl === "string" ? val.imageUrl : null,
            itinerary: "itinerary" in val && Array.isArray(val.itinerary) ? val.itinerary : [],
          };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input, ctx }) => {
        const { createTrip } = await import("./db");
        const tripId = await createTrip({
          ...input,
          startDate: new Date(input.startDate),
          endDate: new Date(input.endDate),
          createdBy: ctx.user.id,
        });
        return { success: true, tripId };
      }),
    list: publicProcedure.query(async () => {
      const { getAllTrips } = await import("./db");
      return await getAllTrips();
    }),
    getById: publicProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "id" in val && typeof val.id === "number") {
          return { id: val.id };
        }
        throw new Error("Invalid input");
      })
      .query(async ({ input }) => {
        const { getTripById, getItineraryByTripId } = await import("./db");
        const trip = await getTripById(input.id);
        if (!trip) return null;
        const itinerary = await getItineraryByTripId(input.id);
        return { ...trip, itinerary };
      }),
    getUserTrips: protectedProcedure.query(async ({ ctx }) => {
      const { getUserTrips } = await import("./db");
      return await getUserTrips(ctx.user.id);
    }),
  }),

  guests: router({
    list: publicProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "tripId" in val && typeof val.tripId === "number") {
          return { tripId: val.tripId };
        }
        throw new Error("Invalid input");
      })
      .query(async ({ input }) => {
        const { getTripGuests } = await import("./db");
        return await getTripGuests(input.tripId);
      }),
    updateStatus: protectedProcedure
      .input((val: unknown) => {
        if (
          typeof val === "object" &&
          val !== null &&
          "guestId" in val &&
          typeof val.guestId === "number" &&
          "status" in val &&
          typeof val.status === "string" &&
          ["invited", "confirmed", "declined"].includes(val.status)
        ) {
          return { guestId: val.guestId, status: val.status as "invited" | "confirmed" | "declined" };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input, ctx }) => {
        const { updateGuestStatus } = await import("./db");
        await updateGuestStatus(input.guestId, input.status, ctx.user.id);
        return { success: true };
      }),
  }),

  gallery: router({
    getPhotos: publicProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "tripId" in val && typeof val.tripId === "number") {
          return { tripId: val.tripId };
        }
        throw new Error("Invalid input");
      })
      .query(async ({ input }) => {
        const { getPhotosByTripId } = await import("./db");
        return await getPhotosByTripId(input.tripId);
      }),
  }),
  posts: router({
    list: publicProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "tripId" in val && typeof val.tripId === "number") {
          return { tripId: val.tripId };
        }
        throw new Error("Invalid input");
      })
      .query(async ({ input }) => {
        const { getPostsByTripId } = await import("./db");
        return await getPostsByTripId(input.tripId);
      }),
    create: protectedProcedure
      .input((val: unknown) => {
        if (
          typeof val === "object" &&
          val !== null &&
          "tripId" in val &&
          typeof val.tripId === "number" &&
          "content" in val &&
          typeof val.content === "string"
        ) {
          const imageUrl = "imageUrl" in val && typeof val.imageUrl === "string" ? val.imageUrl : undefined;
          return { tripId: val.tripId, content: val.content, imageUrl };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input, ctx }) => {
        const { createPost } = await import("./db");
        await createPost({
          tripId: input.tripId,
          userId: ctx.user.id,
          content: input.content,
          imageUrl: input.imageUrl,
        });
        return { success: true };
      }),
    uploadImage: protectedProcedure
      .input((val: unknown) => {
        if (
          typeof val === "object" &&
          val !== null &&
          "fileName" in val &&
          typeof val.fileName === "string" &&
          "fileType" in val &&
          typeof val.fileType === "string" &&
          "base64Data" in val &&
          typeof val.base64Data === "string"
        ) {
          return { fileName: val.fileName, fileType: val.fileType, base64Data: val.base64Data };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input, ctx }) => {
        const { storagePut } = await import("./storage");
        const buffer = Buffer.from(input.base64Data, "base64");
        const fileKey = `trip-photos/${ctx.user.id}-${Date.now()}-${input.fileName}`;
        const { url } = await storagePut(fileKey, buffer, input.fileType);
        return { url };
      }),
    delete: protectedProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "postId" in val && typeof val.postId === "number") {
          return { postId: val.postId };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input, ctx }) => {
        const { deletePost } = await import("./db");
        await deletePost(input.postId, ctx.user.id);
        return { success: true };
      }),
  }),

  comments: router({
    list: publicProcedure
      .input((val: unknown) => {
        if (typeof val === "object" && val !== null && "postId" in val && typeof val.postId === "number") {
          return { postId: val.postId };
        }
        throw new Error("Invalid input");
      })
      .query(async ({ input }) => {
        const { getCommentsByPostId } = await import("./db");
        return await getCommentsByPostId(input.postId);
      }),
    create: protectedProcedure
      .input((val: unknown) => {
        if (
          typeof val === "object" &&
          val !== null &&
          "postId" in val &&
          typeof val.postId === "number" &&
          "content" in val &&
          typeof val.content === "string"
        ) {
          return { postId: val.postId, content: val.content };
        }
        throw new Error("Invalid input");
      })
      .mutation(async ({ input, ctx }) => {
        const { createComment } = await import("./db");
        await createComment({
          postId: input.postId,
          userId: ctx.user.id,
          content: input.content,
        });
        return { success: true };
      }),
  }),

  docs: router({
    getContent: publicProcedure.query(async () => {
      const fs = await import('fs/promises');
      const path = await import('path');
      const { fileURLToPath } = await import('url');
      
      // Get current file's directory in ES modules
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      
      const projectRoot = path.join(__dirname, '..');
      const explanationPath = path.join(projectRoot, 'PROJECT_EXPLANATION.md');
      const readmePath = path.join(projectRoot, 'README.md');
      const deploymentPath = path.join(projectRoot, 'DEPLOYMENT.md');
      
      const [explanation, readme, deployment] = await Promise.all([
        fs.readFile(explanationPath, 'utf-8'),
        fs.readFile(readmePath, 'utf-8'),
        fs.readFile(deploymentPath, 'utf-8'),
      ]);
      
      return {
        explanation,
        readme,
        deployment,
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
