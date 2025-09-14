"use client";

import React from 'react';

import { Star, Clock } from 'lucide-react';

import { Button } from './ui/button';

interface NavigationContextMenuProps {
  view: string;
  label: string;
  isFavorite: boolean;
  onToggleFavorite: (view: string) => void;
  onRemoveFromRecent: (view: string) => void;
  onClose: () => void;
  position: { x: number; y: number };
}

export function NavigationContextMenu({
  view,
  isFavorite,
  onToggleFavorite,
  onRemoveFromRecent,
  onClose,
  position
}: NavigationContextMenuProps) {
  return (
    <div
      className="fixed z-50 bg-background border rounded-md shadow-lg p-1 min-w-[160px]"
      style={{ left: position.x, top: position.y }}
      onMouseLeave={onClose}
    >
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-start"
        onClick={() => {
          onToggleFavorite(view);
          onClose();
        }}
      >
        <Star className={`h-4 w-4 mr-2 ${isFavorite ? 'text-yellow-500 fill-current' : ''}`} />
        {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
      </Button>
      
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-start"
        onClick={() => {
          onRemoveFromRecent(view);
          onClose();
        }}
      >
        <Clock className="h-4 w-4 mr-2" />
        Remove from Recent
      </Button>
    </div>
  );
}

export default NavigationContextMenu;
