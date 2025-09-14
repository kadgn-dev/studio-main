"use client";

import React from 'react';

import { ChevronRight, Home } from 'lucide-react';

import { Button } from './ui/button';

interface BreadcrumbItem {
  label: string;
  view?: string;
  onClick?: () => void;
}

interface BreadcrumbNavigationProps {
  items: BreadcrumbItem[];
  onNavigate?: (view: string) => void;
  className?: string;
}

export function BreadcrumbNavigation({ items, onNavigate, className = "" }: BreadcrumbNavigationProps) {
  if (items.length <= 1) return null;

  return (
    <nav className={`flex items-center space-x-1 text-sm text-muted-foreground ${className}`} aria-label="Breadcrumb">
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {index === 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={item.onClick}
              aria-label="Home"
            >
              <Home className="h-3 w-3" />
            </Button>
          )}
          
          {index > 0 && (
            <>
              <ChevronRight className="h-3 w-3" />
              {item.view && onNavigate ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => onNavigate(item.view!)}
                >
                  {item.label}
                </Button>
              ) : (
                <span className="text-foreground font-medium">{item.label}</span>
              )}
            </>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

export default BreadcrumbNavigation;
