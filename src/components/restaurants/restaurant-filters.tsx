'use client';

import { useState } from 'react';
import type { Restaurant, RestaurantFilters as Filters } from '@/types/database';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CUISINE_TYPES, priceRangeLabel } from '@/lib/utils';
import { Search, X } from 'lucide-react';

interface Props {
  restaurants: Restaurant[];
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export function RestaurantFilters({ restaurants, filters, onChange }: Props) {
  const allTags = Array.from(new Set(restaurants.flatMap(r => r.tags)));

  const hasFilters = !!(filters.search || filters.cuisine_type || filters.price_range || (filters.tags?.length));

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="搜尋餐廳..."
          value={filters.search ?? ''}
          onChange={e => onChange({ ...filters, search: e.target.value || undefined })}
          className="pl-9"
        />
      </div>

      <div className="flex gap-2 flex-wrap">
        <Select
          value={filters.cuisine_type ?? ''}
          onValueChange={v => onChange({ ...filters, cuisine_type: v || undefined })}
        >
          <SelectTrigger className="w-36 h-8 text-xs">
            <SelectValue placeholder="料理類型" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">全部類型</SelectItem>
            {CUISINE_TYPES.map(c => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.price_range?.toString() ?? ''}
          onValueChange={v => onChange({ ...filters, price_range: v ? Number(v) as 1|2|3|4 : undefined })}
        >
          <SelectTrigger className="w-28 h-8 text-xs">
            <SelectValue placeholder="價位" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">全部價位</SelectItem>
            {[1,2,3,4].map(p => (
              <SelectItem key={p} value={p.toString()}>{priceRangeLabel(p)}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-xs"
            onClick={() => onChange({})}
          >
            <X className="h-3 w-3 mr-1" />
            清除篩選
          </Button>
        )}
      </div>

      {allTags.length > 0 && (
        <div className="flex gap-1.5 flex-wrap">
          {allTags.map(tag => {
            const active = filters.tags?.includes(tag);
            return (
              <button
                key={tag}
                onClick={() => {
                  const current = filters.tags ?? [];
                  const next = active ? current.filter(t => t !== tag) : [...current, tag];
                  onChange({ ...filters, tags: next.length ? next : undefined });
                }}
                className={`px-2 py-0.5 text-xs rounded-full border transition-colors ${
                  active
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-foreground border-border hover:bg-accent'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
