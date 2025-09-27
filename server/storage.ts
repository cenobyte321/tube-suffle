import { type Channel, type Video, type InsertChannel, type InsertVideo } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getChannel(channelId: string): Promise<Channel | undefined>;
  getChannelByChannelId(channelId: string): Promise<Channel | undefined>;
  createChannel(channel: InsertChannel): Promise<Channel>;
  getVideosByChannelId(channelId: string): Promise<Video[]>;
  createVideo(video: InsertVideo): Promise<Video>;
  createVideos(videos: InsertVideo[]): Promise<Video[]>;
}

export class MemStorage implements IStorage {
  private channels: Map<string, Channel>;
  private videos: Map<string, Video>;

  constructor() {
    this.channels = new Map();
    this.videos = new Map();
  }

  async getChannel(id: string): Promise<Channel | undefined> {
    return this.channels.get(id);
  }

  async getChannelByChannelId(channelId: string): Promise<Channel | undefined> {
    return Array.from(this.channels.values()).find(
      (channel) => channel.channelId === channelId,
    );
  }

  async createChannel(insertChannel: InsertChannel): Promise<Channel> {
    const id = randomUUID();
    const channel: Channel = { 
      ...insertChannel, 
      id, 
      createdAt: new Date(),
      thumbnailUrl: insertChannel.thumbnailUrl || null
    };
    this.channels.set(id, channel);
    return channel;
  }

  async getVideosByChannelId(channelId: string): Promise<Video[]> {
    return Array.from(this.videos.values()).filter(
      (video) => video.channelId === channelId,
    );
  }

  async createVideo(insertVideo: InsertVideo): Promise<Video> {
    const id = randomUUID();
    const video: Video = { 
      ...insertVideo, 
      id, 
      createdAt: new Date(),
      description: insertVideo.description || null,
      thumbnailUrl: insertVideo.thumbnailUrl || null,
      duration: insertVideo.duration || null,
      viewCount: insertVideo.viewCount || null,
      publishedAt: insertVideo.publishedAt || null
    };
    this.videos.set(id, video);
    return video;
  }

  async createVideos(insertVideos: InsertVideo[]): Promise<Video[]> {
    const videos: Video[] = [];
    for (const insertVideo of insertVideos) {
      const video = await this.createVideo(insertVideo);
      videos.push(video);
    }
    return videos;
  }
}

export const storage = new MemStorage();
