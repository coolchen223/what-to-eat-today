'use client';

import { useState } from 'react';
import type { Restaurant } from '@/types/database';
import { RestaurantCard } from './restaurant-card';
import { RestaurantFilters } from './restaurant-filters';
import { Card, CardContent } from '@/components/ui/card';
import type { RestaurantFilters as Filters } from '@/types/database';

interface Props {
  restaurants: Restaurant[];
  groupId: string;
}

export function RestaurantList({ restaurants, groupId }: Props) {
  const [filters, setFilters] = useState<Filters>({});

  const filtered = restaurants.filter(r => {
    if (filters.search && !r.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.cuisine_type && r.cuisine_type !== filters.cuisine_type) return false;
    if (filters.price_range && r.price_range !== filters.price_range) return false;
    if (filters.tags && filters.tags.length > 0) {
      if (!filters.tags.every(t => r.tags.includes(t))) return false;
    }
    return true;
  });

  if (restaurants.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-10 text-center">
          <div className="text-3xl mb-2">🍽️</div>
          <p className="text-muted-foreground">還沒有餐廳</p>
          <p className="text-sm text-muted-foreground mt-1">點擊「新增餐廳」開始建立清單</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <RestaurantFilters
        restaurants={restaurants}
        filters={filters}
        onChange={setFilters}
      />

      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground text-sm">沒有符合篩選條件的餐廳</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(r => (
            <RestaurantCard key={r.id} restaurant={r} groupId={groupId} />
          ))}
        </div>
      )}
    </div>
  );
}
