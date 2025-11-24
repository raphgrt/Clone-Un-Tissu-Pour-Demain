'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';

interface EventFiltersProps {
  onFilterChange: (filters: EventFilterState) => void;
}

export interface EventFilterState {
  search: string;
  showPastEvents: boolean;
  sortBy: 'date' | 'participants' | 'title';
  onlyMyEvents: boolean;
}

export function EventFilters({ onFilterChange }: EventFiltersProps) {
  const [filters, setFilters] = useState<EventFilterState>({
    search: '',
    showPastEvents: false,
    sortBy: 'date',
    onlyMyEvents: false,
  });

  const updateFilter = (key: keyof EventFilterState, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  return (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un événement..."
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="sortBy">Trier par</Label>
            <Select
              value={filters.sortBy}
              onValueChange={(value) => updateFilter('sortBy', value)}
            >
              <SelectTrigger id="sortBy">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Date</SelectItem>
                <SelectItem value="participants">Participants</SelectItem>
                <SelectItem value="title">Titre</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="showPast"
              checked={filters.showPastEvents}
              onCheckedChange={(checked) => updateFilter('showPastEvents', checked)}
            />
            <Label htmlFor="showPast" className="cursor-pointer">
              Afficher les événements passés
            </Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="myEvents"
              checked={filters.onlyMyEvents}
              onCheckedChange={(checked) => updateFilter('onlyMyEvents', checked)}
            />
            <Label htmlFor="myEvents" className="cursor-pointer">
              Mes événements uniquement
            </Label>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
