import type {Config} from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/hooks/**/*.{js,ts,jsx,tsx,mdx}',
    './src/context/**/*.{js,ts,jsx,tsx,mdx}',
    './src/services/**/*.{js,ts,jsx,tsx,mdx}',
    './src/utils/**/*.{js,ts,jsx,tsx,mdx}',
    './src/types/**/*.{js,ts,jsx,tsx,mdx}',
    './src/lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  safelist: [
    // Essential dynamic status colors (reduced from 170+ to 20 essential classes)
    'bg-green-500/20', 'text-green-400', 'bg-green-500',
    'bg-yellow-500/20', 'text-yellow-400', 'bg-yellow-500',
    'bg-red-500/20', 'text-red-400', 'bg-red-500',
    'bg-gray-500/20', 'text-gray-400', 'bg-gray-500',
    'bg-blue-500/20', 'text-blue-400', 'bg-blue-500',
    'bg-purple-500/20', 'text-purple-400', 'bg-purple-500',
    'bg-orange-500/20', 'text-orange-400', 'bg-orange-500',
    // Essential dynamic animations
    'animate-spin',
    // Essential dynamic grid layouts (only most common)
    'grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-4',
    'md:grid-cols-1', 'md:grid-cols-2', 'md:grid-cols-3', 'md:grid-cols-4',
    // Essential dynamic spacing
    'space-y-2', 'space-y-3', 'space-y-4', 'space-y-6',
    'gap-2', 'gap-3', 'gap-4', 'gap-6',
    // Essential dynamic status indicators
    'w-2', 'h-2', 'w-3', 'h-3', 'w-4', 'h-4', 'w-5', 'h-5',
    'rounded-full',
    // Essential dynamic text sizes
    'text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl',
    // Essential dynamic flex layouts
    'flex', 'flex-col', 'flex-row', 'items-center', 'justify-center', 'justify-between',
    // Essential dynamic positioning
    'fixed', 'absolute', 'relative', 'inset-0',
    // Essential dynamic z-index
    'z-40', 'z-50',
    // Essential dynamic transitions
    'transition-all', 'hover:shadow-md',
    // Essential dynamic cursor
    'cursor-pointer',
    // Essential dynamic overflow
    'overflow-auto', 'overflow-hidden',
    // Essential dynamic truncation
    'truncate',
    // Essential dynamic visibility
    'hidden', 'block', 'inline-block',
    // Essential dynamic display
    'grid', 'inline-grid',
    // Essential dynamic padding/margin (only most common)
    'p-2', 'p-3', 'p-4', 'px-4', 'py-2', 'py-4',
    'm-2', 'm-3', 'm-4', 'mt-2', 'mt-3', 'mb-2', 'mb-4',
    // Essential dynamic width/height
    'w-full', 'h-full', 'h-screen', 'min-h-screen',
    // Essential dynamic border radius
    'rounded', 'rounded-lg', 'rounded-full',
    // Essential dynamic shadows
    'shadow-md', 'shadow-lg',
    // Essential dynamic backdrop
    'bg-black/50',
    // Essential dynamic text alignment
    'text-center', 'text-left', 'text-right',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'sans-serif'],
        body: ['var(--font-inter)', 'Inter', 'sans-serif'],
        headline: ['var(--font-inter)', 'Inter', 'sans-serif'],
        code: ['ui-monospace', 'SFMono-Regular', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', 'monospace'],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
