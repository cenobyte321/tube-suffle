import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { channelUrlSchema } from "@shared/schema";
import { z } from "zod";

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || process.env.YOUTUBE_DATA_API_KEY || "";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Fetch channel videos
  app.post("/api/channel/videos", async (req, res) => {
    try {
      const { url } = channelUrlSchema.parse(req.body);
      
      if (!YOUTUBE_API_KEY) {
        return res.status(500).json({ 
          message: "YouTube API key not configured. Please set YOUTUBE_API_KEY environment variable." 
        });
      }

      // Extract channel ID or username from URL
      const channelInfo = extractChannelInfo(url);
      if (!channelInfo) {
        return res.status(400).json({ message: "Invalid YouTube channel URL" });
      }

      // Get channel details
      let channelData;
      if (channelInfo.type === 'id') {
        channelData = await getChannelById(channelInfo.value);
      } else if (channelInfo.type === 'username') {
        channelData = await getChannelByUsername(channelInfo.value);
      } else if (channelInfo.type === 'handle') {
        channelData = await getChannelByHandle(channelInfo.value);
      }

      if (!channelData) {
        return res.status(404).json({ message: "Channel not found" });
      }

      // Check if channel already exists in storage
      let channel = await storage.getChannelByChannelId(channelData.id);
      
      if (!channel) {
        // Create new channel
        channel = await storage.createChannel({
          channelId: channelData.id,
          channelTitle: channelData.snippet.title,
          channelUrl: url,
          thumbnailUrl: channelData.snippet.thumbnails?.default?.url,
        });
      }

      // Fetch all videos from the channel
      const videos = await getAllChannelVideos(channelData.id);
      
      // Get detailed video information including duration and view count
      const detailedVideos = await getVideoDetails(videos.map(v => v.id.videoId));
      
      // Store videos in storage
      const videoData = videos.map(video => {
        const details = detailedVideos.find(d => d.id === video.id.videoId);
        return {
          videoId: video.id.videoId,
          channelId: channelData.id,
          title: video.snippet.title,
          description: video.snippet.description,
          thumbnailUrl: video.snippet.thumbnails?.medium?.url || video.snippet.thumbnails?.default?.url,
          duration: details?.contentDetails?.duration || null,
          viewCount: details?.statistics?.viewCount || null,
          publishedAt: video.snippet.publishedAt,
        };
      });

      await storage.createVideos(videoData);

      // Return channel and videos
      const storedVideos = await storage.getVideosByChannelId(channelData.id);
      
      res.json({
        channel,
        videos: storedVideos,
      });

    } catch (error) {
      console.error('Error fetching channel videos:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to fetch channel videos" });
    }
  });

  // Get stored channel videos
  app.get("/api/channel/:channelId/videos", async (req, res) => {
    try {
      const { channelId } = req.params;
      const videos = await storage.getVideosByChannelId(channelId);
      const channel = await storage.getChannelByChannelId(channelId);
      
      res.json({
        channel,
        videos,
      });
    } catch (error) {
      console.error('Error getting channel videos:', error);
      res.status(500).json({ message: "Failed to get channel videos" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function extractChannelInfo(url: string): { type: string; value: string } | null {
  const patterns = [
    // Channel ID: youtube.com/channel/UC...
    { pattern: /youtube\.com\/channel\/([a-zA-Z0-9_-]+)/, type: 'id' },
    // Username: youtube.com/user/username or youtube.com/c/username
    { pattern: /youtube\.com\/(?:user|c)\/([a-zA-Z0-9_-]+)/, type: 'username' },
    // Handle: youtube.com/@handle
    { pattern: /youtube\.com\/@([a-zA-Z0-9_-]+)/, type: 'handle' },
  ];

  for (const { pattern, type } of patterns) {
    const match = url.match(pattern);
    if (match) {
      return { type, value: match[1] };
    }
  }

  return null;
}

async function getChannelById(channelId: string) {
  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/channels?part=snippet&id=${channelId}&key=${YOUTUBE_API_KEY}`
  );
  
  if (!response.ok) {
    throw new Error(`YouTube API error: ${response.statusText}`);
  }
  
  const data = await response.json();
  return data.items?.[0];
}

async function getChannelByUsername(username: string) {
  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/channels?part=snippet&forUsername=${username}&key=${YOUTUBE_API_KEY}`
  );
  
  if (!response.ok) {
    throw new Error(`YouTube API error: ${response.statusText}`);
  }
  
  const data = await response.json();
  return data.items?.[0];
}

async function getChannelByHandle(handle: string) {
  // For handles, we need to search and then get the channel
  const searchResponse = await fetch(
    `https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&q=${handle}&key=${YOUTUBE_API_KEY}`
  );
  
  if (!searchResponse.ok) {
    throw new Error(`YouTube API error: ${searchResponse.statusText}`);
  }
  
  const searchData = await searchResponse.json();
  const channelId = searchData.items?.[0]?.id?.channelId;
  
  if (!channelId) {
    return null;
  }
  
  return getChannelById(channelId);
}

async function getAllChannelVideos(channelId: string) {
  const videos: any[] = [];
  let nextPageToken = '';

  do {
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&type=video&order=date&maxResults=50&key=${YOUTUBE_API_KEY}${nextPageToken ? `&pageToken=${nextPageToken}` : ''}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.statusText}`);
    }
    
    const data = await response.json();
    videos.push(...data.items);
    nextPageToken = data.nextPageToken;
    
  } while (nextPageToken);

  return videos;
}

async function getVideoDetails(videoIds: string[]) {
  const details: any[] = [];
  
  // YouTube API allows up to 50 video IDs per request
  for (let i = 0; i < videoIds.length; i += 50) {
    const batch = videoIds.slice(i, i + 50);
    const url = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,statistics&id=${batch.join(',')}&key=${YOUTUBE_API_KEY}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.statusText}`);
    }
    
    const data = await response.json();
    details.push(...data.items);
  }
  
  return details;
}
