import { useEffect, useRef, useState, useCallback } from 'react';
import { PlayerState } from '@/types/youtube';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export interface UseYouTubePlayerProps {
  videoId?: string;
  autoPlay?: boolean;
  onReady?: () => void;
  onStateChange?: (state: number) => void;
  onEnd?: () => void;
}

export const useYouTubePlayer = ({
  videoId,
  autoPlay = false,
  onReady,
  onStateChange,
  onEnd,
}: UseYouTubePlayerProps) => {
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isApiReady, setIsApiReady] = useState(false);
  const [playerState, setPlayerState] = useState<PlayerState>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    playbackRate: 1,
  });

  // Load YouTube API
  useEffect(() => {
    if (window.YT && window.YT.Player) {
      setIsApiReady(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    document.body.appendChild(script);

    window.onYouTubeIframeAPIReady = () => {
      setIsApiReady(true);
    };

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Initialize player
  useEffect(() => {
    if (!isApiReady || !containerRef.current || !videoId) return;

    const playerId = `youtube-player-${Date.now()}`;
    containerRef.current.id = playerId;

    playerRef.current = new window.YT.Player(playerId, {
      videoId,
      playerVars: {
        autoplay: autoPlay ? 1 : 0,
        controls: 1,
        rel: 0,
        showinfo: 0,
        modestbranding: 1,
        fs: 1,
        cc_load_policy: 0,
        iv_load_policy: 3,
      },
      events: {
        onReady: (event: any) => {
          onReady?.();
          setPlayerState(prev => ({
            ...prev,
            duration: event.target.getDuration(),
          }));
        },
        onStateChange: (event: any) => {
          const state = event.data;
          onStateChange?.(state);
          
          setPlayerState(prev => ({
            ...prev,
            isPlaying: state === window.YT.PlayerState.PLAYING,
          }));

          if (state === window.YT.PlayerState.ENDED) {
            onEnd?.();
          }
        },
      },
    });

    return () => {
      if (playerRef.current && playerRef.current.destroy) {
        playerRef.current.destroy();
      }
    };
  }, [isApiReady, videoId, autoPlay, onReady, onStateChange, onEnd]);

  // Update current time periodically
  useEffect(() => {
    if (!playerRef.current || !playerState.isPlaying) return;

    const interval = setInterval(() => {
      if (playerRef.current && playerRef.current.getCurrentTime) {
        setPlayerState(prev => ({
          ...prev,
          currentTime: playerRef.current.getCurrentTime(),
        }));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [playerState.isPlaying]);

  const play = useCallback(() => {
    if (playerRef.current && playerRef.current.playVideo) {
      playerRef.current.playVideo();
    }
  }, []);

  const pause = useCallback(() => {
    if (playerRef.current && playerRef.current.pauseVideo) {
      playerRef.current.pauseVideo();
    }
  }, []);

  const seekTo = useCallback((seconds: number) => {
    if (playerRef.current && playerRef.current.seekTo) {
      playerRef.current.seekTo(seconds, true);
    }
  }, []);

  const loadVideo = useCallback((newVideoId: string) => {
    if (playerRef.current && playerRef.current.loadVideoById) {
      playerRef.current.loadVideoById(newVideoId);
    }
  }, []);

  return {
    containerRef,
    playerState,
    play,
    pause,
    seekTo,
    loadVideo,
    isReady: isApiReady && !!playerRef.current,
  };
};
