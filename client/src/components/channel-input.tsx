import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link } from 'lucide-react';
import { validateYouTubeChannelUrl } from '@/lib/youtube';

interface ChannelInputProps {
  onSubmit: (url: string) => void;
  isLoading?: boolean;
}

export const ChannelInput = ({ onSubmit, isLoading }: ChannelInputProps) => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!url.trim()) {
      setError('Please enter a YouTube channel URL');
      return;
    }

    if (!validateYouTubeChannelUrl(url)) {
      setError('Please enter a valid YouTube channel URL');
      return;
    }

    setError(null);
    onSubmit(url);
  };

  return (
    <form onSubmit={handleSubmit} className="flex-1 max-w-2xl">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Input
            type="url"
            placeholder="Enter YouTube channel URL (e.g., https://youtube.com/@channel)"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError(null);
            }}
            className="w-full px-4 py-3 pr-10"
            data-testid="input-channel-url"
          />
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
            <Link className="h-4 w-4" />
          </div>
        </div>
        <Button 
          type="submit"
          disabled={isLoading}
          className="px-6 py-3 flex items-center gap-2 justify-center"
          data-testid="button-load-channel"
        >
          {isLoading ? (
            <div className="loading-spinner w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full" />
          ) : (
            <>
              <i className="fas fa-search" />
              <span className="hidden sm:inline">Load Channel</span>
            </>
          )}
        </Button>
      </div>
      {error && (
        <div className="mt-2 text-sm text-destructive flex items-center gap-2" data-testid="text-validation-error">
          <i className="fas fa-exclamation-circle" />
          {error}
        </div>
      )}
    </form>
  );
};
