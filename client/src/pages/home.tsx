import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChannelInput } from '@/components/channel-input';
import { VideoPlayer } from '@/components/video-player';
import { VideoQueue } from '@/components/video-queue';
import { VideoFiltersComponent } from '@/components/video-filters';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { ChannelVideosResponse, YouTubeVideo } from '@/types/youtube';
import { shuffleArray, filterVideos } from '@/lib/youtube';
import { VideoFilters } from '@shared/schema';
import { Shuffle, List } from 'lucide-react';

export default function Home() {
  const [channelId, setChannelId] = useState<string | null>(null);
  const [allVideos, setAllVideos] = useState<YouTubeVideo[]>([]);
  const [videoQueue, setVideoQueue] = useState<YouTubeVideo[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isQueueVisible, setIsQueueVisible] = useState(true);
  const [filters, setFilters] = useState<VideoFilters>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Apply filters to videos
  const filteredVideos = useMemo(() => {
    return filterVideos(allVideos, filters);
  }, [allVideos, filters]);

  const fetchChannelMutation = useMutation({
    mutationFn: async (url: string) => {
      const response = await apiRequest('POST', '/api/channel/videos', { url });
      return response.json() as Promise<ChannelVideosResponse>;
    },
    onSuccess: (data) => {
      setChannelId(data.channel.channelId);
      setAllVideos(data.videos);
      const filtered = filterVideos(data.videos, filters);
      const shuffled = shuffleArray(filtered);
      setVideoQueue(shuffled);
      setCurrentIndex(0);
      toast({
        title: "Channel loaded successfully",
        description: `Found ${data.videos.length} videos from ${data.channel.channelTitle}`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to load channel",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleChannelSubmit = (url: string) => {
    fetchChannelMutation.mutate(url);
  };

  const handleFiltersChange = (newFilters: VideoFilters) => {
    setFilters(newFilters);
    const filtered = filterVideos(allVideos, newFilters);
    const shuffled = shuffleArray(filtered);
    setVideoQueue(shuffled);
    setCurrentIndex(0);
  };

  const handleVideoSelect = (index: number) => {
    setCurrentIndex(index);
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < videoQueue.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleVideoEnd = () => {
    if (autoPlay && currentIndex < videoQueue.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleShuffle = () => {
    const currentVideo = videoQueue[currentIndex];
    const filtered = filterVideos(allVideos, filters);
    const shuffled = shuffleArray(filtered);
    const newIndex = shuffled.findIndex(video => video.id === currentVideo?.id);
    setVideoQueue(shuffled);
    setCurrentIndex(newIndex >= 0 ? newIndex : 0);
    
    toast({
      title: "Queue shuffled",
      description: "Video order has been randomized",
    });
  };

  const handleToggleAutoPlay = () => {
    setAutoPlay(!autoPlay);
  };

  const currentVideo = videoQueue[currentIndex];

  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* Header */}
      <header className="bg-card border-b border-border p-4 lg:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6">
            {/* App Logo/Title */}
            <div className="flex items-center gap-3">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <i className="fab fa-youtube text-xl" />
              </div>
              <h1 className="text-xl lg:text-2xl font-bold">Channel Shuffler</h1>
            </div>
            
            {/* URL Input Section */}
            <ChannelInput
              onSubmit={handleChannelSubmit}
              isLoading={fetchChannelMutation.isPending}
            />
            
            {/* Main Controls */}
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShuffle}
                disabled={videoQueue.length === 0}
                className="shuffle-animation"
                title="Shuffle Queue"
                data-testid="button-shuffle"
              >
                <Shuffle className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsQueueVisible(!isQueueVisible)}
                className="xl:hidden"
                title="Toggle Queue"
                data-testid="button-toggle-queue"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 lg:p-6">
        {/* Video Filters */}
        {allVideos.length > 0 && (
          <VideoFiltersComponent
            onFiltersChange={handleFiltersChange}
            totalVideos={allVideos.length}
            filteredVideos={filteredVideos.length}
          />
        )}

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Video Player */}
          <VideoPlayer
            currentVideo={currentVideo}
            currentIndex={currentIndex}
            totalVideos={videoQueue.length}
            autoPlay={autoPlay}
            onToggleAutoPlay={handleToggleAutoPlay}
            onPrevious={handlePrevious}
            onNext={handleNext}
            onVideoEnd={handleVideoEnd}
          />
          
          {/* Video Queue */}
          {(isQueueVisible || window.innerWidth >= 1280) && (
            <VideoQueue
              videos={videoQueue}
              currentIndex={currentIndex}
              onVideoSelect={handleVideoSelect}
              onShuffle={handleShuffle}
            />
          )}
        </div>
      </main>

      {/* Floating Controls for Mobile */}
      <div className="fixed bottom-4 right-4 xl:hidden">
        <div className="flex flex-col gap-2">
          <Button
            size="sm"
            className="w-12 h-12 rounded-full shadow-lg"
            onClick={() => {
              // Toggle play/pause would need to be implemented via player ref
            }}
            title="Play/Pause"
            data-testid="button-floating-play"
          >
            <i className="fas fa-play" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="w-12 h-12 rounded-full shadow-lg"
            onClick={handleNext}
            disabled={currentIndex >= videoQueue.length - 1}
            title="Next Video"
            data-testid="button-floating-next"
          >
            <i className="fas fa-step-forward" />
          </Button>
        </div>
      </div>

      {/* Loading Overlay */}
      {fetchChannelMutation.isPending && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50">
          <div className="flex items-center justify-center min-h-screen">
            <div className="bg-card p-8 rounded-lg border border-border text-center max-w-sm mx-4">
              <div className="loading-spinner w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Loading Channel Videos</h3>
              <p className="text-muted-foreground text-sm">
                Fetching videos from the YouTube channel...
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
