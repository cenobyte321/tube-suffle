import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const channels = pgTable("channels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  channelId: text("channel_id").notNull().unique(),
  channelTitle: text("channel_title").notNull(),
  channelUrl: text("channel_url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const videos = pgTable("videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: text("video_id").notNull().unique(),
  channelId: text("channel_id").notNull().references(() => channels.channelId),
  title: text("title").notNull(),
  description: text("description"),
  thumbnailUrl: text("thumbnail_url"),
  duration: text("duration"),
  viewCount: text("view_count"),
  publishedAt: text("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertChannelSchema = createInsertSchema(channels).omit({
  id: true,
  createdAt: true,
});

export const insertVideoSchema = createInsertSchema(videos).omit({
  id: true,
  createdAt: true,
});

export const channelUrlSchema = z.object({
  url: z.string().url().refine((url) => {
    return url.includes('youtube.com') || url.includes('youtu.be');
  }, "Must be a valid YouTube URL"),
});

export const videoFiltersSchema = z.object({
  minDuration: z.number().optional(), // in seconds
  maxDuration: z.number().optional(), // in seconds
  minViews: z.number().optional(),
  maxViews: z.number().optional(),
  dateFrom: z.string().optional(), // ISO date string
  dateTo: z.string().optional(), // ISO date string
  searchQuery: z.string().optional(), // search within title/description
});

export type InsertChannel = z.infer<typeof insertChannelSchema>;
export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type Channel = typeof channels.$inferSelect;
export type Video = typeof videos.$inferSelect;
export type ChannelUrlInput = z.infer<typeof channelUrlSchema>;
export type VideoFilters = z.infer<typeof videoFiltersSchema>;
