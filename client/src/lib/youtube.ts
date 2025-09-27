export const extractVideoId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/v\/([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
};

export const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export const formatViewCount = (views: string | number): string => {
  const num = typeof views === 'string' ? parseInt(views, 10) : views;
  
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  
  return num.toString();
};

export const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const validateYouTubeChannelUrl = (url: string): boolean => {
  const patterns = [
    /^https?:\/\/(www\.)?youtube\.com\/channel\/[a-zA-Z0-9_-]+/,
    /^https?:\/\/(www\.)?youtube\.com\/user\/[a-zA-Z0-9_-]+/,
    /^https?:\/\/(www\.)?youtube\.com\/c\/[a-zA-Z0-9_-]+/,
    /^https?:\/\/(www\.)?youtube\.com\/@[a-zA-Z0-9_-]+/,
  ];

  return patterns.some(pattern => pattern.test(url));
};

export const parseYouTubeDuration = (duration: string): number => {
  if (!duration) return 0;
  
  // YouTube duration format: PT4M13S (4 minutes 13 seconds)
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  
  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);
  
  return hours * 3600 + minutes * 60 + seconds;
};

export const formatDurationFromSeconds = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export const filterVideos = (videos: any[], filters: any): any[] => {
  return videos.filter(video => {
    // Search filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      const titleMatch = video.title?.toLowerCase().includes(query);
      const descMatch = video.description?.toLowerCase().includes(query);
      if (!titleMatch && !descMatch) return false;
    }

    // Duration filter
    if (filters.minDuration !== undefined || filters.maxDuration !== undefined) {
      const durationSeconds = parseYouTubeDuration(video.duration || '');
      if (filters.minDuration !== undefined && durationSeconds < filters.minDuration) return false;
      if (filters.maxDuration !== undefined && durationSeconds > filters.maxDuration) return false;
    }

    // View count filter
    if (filters.minViews !== undefined || filters.maxViews !== undefined) {
      const views = parseInt(video.viewCount || '0', 10);
      if (filters.minViews !== undefined && views < filters.minViews) return false;
      if (filters.maxViews !== undefined && views > filters.maxViews) return false;
    }

    // Date filter
    if (filters.dateFrom || filters.dateTo) {
      const publishedDate = new Date(video.publishedAt || '');
      if (filters.dateFrom && publishedDate < new Date(filters.dateFrom)) return false;
      if (filters.dateTo && publishedDate > new Date(filters.dateTo)) return false;
    }

    return true;
  });
};
