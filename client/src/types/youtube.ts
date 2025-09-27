export interface YouTubeVideo {
  id: string;
  videoId: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  duration?: string;
  viewCount?: string;
  publishedAt?: string;
  channelId: string;
}

export interface YouTubeChannel {
  id: string;
  channelId: string;
  channelTitle: string;
  channelUrl: string;
  thumbnailUrl?: string;
}

export interface ChannelVideosResponse {
  channel: YouTubeChannel;
  videos: YouTubeVideo[];
}

export interface PlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
}

export interface QueueState {
  videos: YouTubeVideo[];
  currentIndex: number;
  shuffled: boolean;
  autoPlay: boolean;
}
