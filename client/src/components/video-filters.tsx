import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Filter, ChevronDown, ChevronUp, X } from 'lucide-react';
import { VideoFilters } from '@shared/schema';

interface VideoFiltersProps {
  onFiltersChange: (filters: VideoFilters) => void;
  totalVideos: number;
  filteredVideos: number;
}

export const VideoFiltersComponent = ({ onFiltersChange, totalVideos, filteredVideos }: VideoFiltersProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<VideoFilters>({});

  const handleFilterChange = (key: keyof VideoFilters, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    const emptyFilters = {};
    setFilters(emptyFilters);
    onFiltersChange(emptyFilters);
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== undefined && value !== '');

  return (
    <Card className="mb-4">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Filter className="h-5 w-5 text-accent" />
                Video Filters
                {hasActiveFilters && (
                  <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                    Active
                  </span>
                )}
              </CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {filteredVideos} of {totalVideos} videos
                </span>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Search */}
              <div className="space-y-2">
                <Label htmlFor="search-filter">Search videos</Label>
                <Input
                  id="search-filter"
                  placeholder="Search in title and description..."
                  value={filters.searchQuery || ''}
                  onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                  data-testid="input-search-filter"
                />
              </div>

              {/* Duration Filter */}
              <div className="space-y-2">
                <Label>Duration</Label>
                <div className="flex gap-2">
                  <Select onValueChange={(value) => {
                    const [min, max] = value.split('-').map(v => v === 'inf' ? undefined : parseInt(v));
                    handleFilterChange('minDuration', min);
                    handleFilterChange('maxDuration', max);
                  }}>
                    <SelectTrigger data-testid="select-duration-filter">
                      <SelectValue placeholder="Any duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0-240">Short (&lt; 4 min)</SelectItem>
                      <SelectItem value="240-1200">Medium (4-20 min)</SelectItem>
                      <SelectItem value="1200-inf">Long (&gt; 20 min)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* View Count Filter */}
              <div className="space-y-2">
                <Label>View count</Label>
                <Select onValueChange={(value) => {
                  const [min, max] = value.split('-').map(v => v === 'inf' ? undefined : parseInt(v));
                  handleFilterChange('minViews', min);
                  handleFilterChange('maxViews', max);
                }}>
                  <SelectTrigger data-testid="select-views-filter">
                    <SelectValue placeholder="Any views" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0-1000">&lt; 1K views</SelectItem>
                    <SelectItem value="1000-10000">1K - 10K views</SelectItem>
                    <SelectItem value="10000-100000">10K - 100K views</SelectItem>
                    <SelectItem value="100000-1000000">100K - 1M views</SelectItem>
                    <SelectItem value="1000000-inf">&gt; 1M views</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Upload Date Filter */}
              <div className="space-y-2">
                <Label>Upload date</Label>
                <Select onValueChange={(value) => {
                  const now = new Date();
                  let dateFrom: string | undefined;
                  
                  switch (value) {
                    case 'day':
                      dateFrom = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
                      break;
                    case 'week':
                      dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
                      break;
                    case 'month':
                      dateFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
                      break;
                    case 'year':
                      dateFrom = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString();
                      break;
                    default:
                      dateFrom = undefined;
                  }
                  
                  handleFilterChange('dateFrom', dateFrom);
                  handleFilterChange('dateTo', undefined);
                }}>
                  <SelectTrigger data-testid="select-date-filter">
                    <SelectValue placeholder="Any time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day">Last day</SelectItem>
                    <SelectItem value="week">Last week</SelectItem>
                    <SelectItem value="month">Last month</SelectItem>
                    <SelectItem value="year">Last year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Clear Filters Button */}
            {hasActiveFilters && (
              <div className="mt-4 pt-4 border-t border-border">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="flex items-center gap-2"
                  data-testid="button-clear-filters"
                >
                  <X className="h-4 w-4" />
                  Clear all filters
                </Button>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};