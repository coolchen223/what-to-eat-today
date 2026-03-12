'use client';

import { useState } from 'react';
import type { Restaurant } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { pickRandom, priceRangeLabel } from '@/lib/utils';
import { Shuffle, RefreshCw } from 'lucide-react';

export function RandomPickButton({ restaurants }: { restaurants: Restaurant[] }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<Restaurant | null>(null);
  const [spinning, setSpinning] = useState(false);

  function pick() {
    setSpinning(true);
    setPicked(null);
    setTimeout(() => {
      setPicked(pickRandom(restaurants));
      setSpinning(false);
    }, 600);
  }

  function handleOpen() {
    setOpen(true);
    pick();
  }

  if (restaurants.length === 0) return null;

  return (
    <>
      <Button variant="outline" size="sm" onClick={handleOpen}>
        <Shuffle className="mr-1.5 h-4 w-4" />
        隨機抽選
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="text-center">
          <DialogHeader>
            <DialogTitle className="text-center">🎲 今天就吃這家！</DialogTitle>
          </DialogHeader>

          <div className="py-6">
            {spinning ? (
              <div className="flex flex-col items-center gap-3">
                <div className="text-5xl animate-spin-slow">🍀</div>
                <p className="text-muted-foreground text-sm">隨機抽選中...</p>
              </div>
            ) : picked ? (
              <div className="animate-bounce-in space-y-3">
                <div className="text-5xl">🎉</div>
                <h2 className="text-2xl font-bold">{picked.name}</h2>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  {picked.cuisine_type && <Badge variant="outline">{picked.cuisine_type}</Badge>}
                  {picked.price_range && <span className="text-muted-foreground">{priceRangeLabel(picked.price_range)}</span>}
                </div>
                {picked.address && <p className="text-sm text-muted-foreground">{picked.address}</p>}
                {picked.notes && <p className="text-sm italic text-muted-foreground">{picked.notes}</p>}
              </div>
            ) : null}
          </div>

          <Button onClick={pick} variant="outline" className="w-full" disabled={spinning}>
            <RefreshCw className="mr-2 h-4 w-4" />
            再抽一次
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
