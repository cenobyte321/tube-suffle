import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useYouTubePlayer } from '@/hooks/use-youtube-player';
import { YouTubeVideo } from '@/types/youtube';
import { formatDuration, formatViewCount } from '@/lib/youtube';
import { SkipBack, Play, Pause, SkipForward, User, Eye, Clock } from 'lucide-react';

interface VideoPlayerProps {
  currentVideo?: YouTubeVideo;
  currentIndex: number;
  totalVideos: number;
  autoPlay: boolean;
  onToggleAutoPlay: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onVideoEnd: () => void;
}

export const VideoPlayer = ({
  currentVideo,
  currentIndex,
  totalVideos,
  autoPlay,
  onToggleAutoPlay,
  onPrevious,
  onNext,
  onVideoEnd,
}: VideoPlayerProps) => {
  const {
    containerRef,
    playerState,
    play,
    pause,
    isReady,
  } = useYouTubePlayer({
    videoId: currentVideo?.videoId,
    autoPlay,
    onEnd: onVideoEnd,
  });

  const handlePlayPause = () => {
    if (playerState.isPlaying) {
      pause();
    } else {
      play();
    }
  };

  return (
    <div className="xl:col-span-3">
      <div className="bg-card rounded-lg overflow-hidden border border-border">
        {/* Video Container */}
        <div className="video-container bg-black">
          {currentVideo ? (
            <div ref={containerRef} className="w-full h-full" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
              <div className="text-center">
                <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fab fa-youtube text-3xl text-primary" />
                </div>
                <p className="text-lg font-medium mb-2">No video selected</p>
                <p className="text-muted-foreground">Enter a YouTube channel URL to start</p>
              </div>
            </div>
          )}
        </div>
        
        {/* Video Info */}
        {currentVideo && (
          <div className="p-4 lg:p-6">
            <h2 className="text-xl lg:text-2xl font-semibold mb-2" data-testid="text-video-title">
              {currentVideo.title}
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-4">
              <span className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Channel Video
              </span>
              {currentVideo.viewCount && (
                <span className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  {formatViewCount(currentVideo.viewCount)} views
                </span>
              )}
              {currentVideo.duration && (
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {currentVideo.duration}
                </span>
              )}
            </div>
            
            {/* Player Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onPrevious}
                  disabled={currentIndex === 0}
                  data-testid="button-previous"
                >
                  <SkipBack className="h-4 w-4" />
                </Button>
                <Button
                  onClick={handlePlayPause}
                  disabled={!isReady}
                  data-testid="button-play-pause"
                >
                  {playerState.isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onNext}
                  disabled={currentIndex >= totalVideos - 1}
                  data-testid="button-next"
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground" data-testid="text-queue-position">
                  {currentIndex + 1} of {totalVideos} videos
                </span>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-muted-foreground">Auto-play</label>
                  <Switch
                    checked={autoPlay}
                    onCheckedChange={onToggleAutoPlay}
                    data-testid="switch-autoplay"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
