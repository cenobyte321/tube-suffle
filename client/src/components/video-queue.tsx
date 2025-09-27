import { YouTubeVideo } from '@/types/youtube';
import { Button } from '@/components/ui/button';
import { Shuffle, List } from 'lucide-react';

interface VideoQueueProps {
  videos: YouTubeVideo[];
  currentIndex: number;
  onVideoSelect: (index: number) => void;
  onShuffle: () => void;
}

export const VideoQueue = ({
  videos,
  currentIndex,
  onVideoSelect,
  onShuffle,
}: VideoQueueProps) => {
  return (
    <div className="xl:col-span-1">
      <div className="bg-card rounded-lg border border-border h-fit max-h-[80vh] overflow-hidden">
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2">
              <List className="h-4 w-4 text-accent" />
              Video Queue
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground" data-testid="text-queue-count">
                {videos.length} videos
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={onShuffle}
                className="shuffle-animation"
                data-testid="button-shuffle-queue"
              >
                <Shuffle className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        
        <div className="overflow-y-auto max-h-[calc(80vh-80px)]">
          {videos.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              <p>No videos loaded</p>
              <p className="text-sm">Enter a channel URL to load videos</p>
            </div>
          ) : (
            videos.map((video, index) => (
              <div
                key={video.id}
                className={`queue-item p-3 border-b border-border cursor-pointer hover:bg-muted/50 ${
                  index === currentIndex
                    ? 'bg-primary/10 border-l-4 border-l-primary'
                    : ''
                }`}
                onClick={() => onVideoSelect(index)}
                data-testid={`queue-item-${index}`}
              >
                <div className="flex gap-3">
                  <div className="relative flex-shrink-0">
                    {video.thumbnailUrl ? (
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="w-20 h-12 object-cover rounded bg-muted"
                      />
                    ) : (
                      <div className="w-20 h-12 bg-muted rounded flex items-center justify-center">
                        <i className="fab fa-youtube text-muted-foreground" />
                      </div>
                    )}
                    {index === currentIndex && (
                      <div className="absolute inset-0 bg-black/30 rounded flex items-center justify-center">
                        <i className="fas fa-play text-white text-xs" />
                      </div>
                    )}
                    <div
                      className={`absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center ${
                        index === currentIndex
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      <span className="text-xs font-bold">{index + 1}</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm line-clamp-2 mb-1">
                      {video.title}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {video.duration && (
                        <>
                          <span>{video.duration}</span>
                          <span>•</span>
                        </>
                      )}
                      {video.viewCount && (
                        <span>{video.viewCount} views</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
