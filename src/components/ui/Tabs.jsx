import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '../../lib/utils';

export const Tabs = TabsPrimitive.Root;

export function TabsList({ className, ...props }) {
  return (
    <TabsPrimitive.List
      className={cn('inline-flex flex-wrap items-center gap-1', className)}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'coarse-target inline-flex min-h-[34px] items-center justify-center whitespace-nowrap border border-[var(--line)] px-3.5 text-[0.8rem] font-bold text-[var(--ink-muted)] transition-colors hover:border-[var(--signal)] hover:text-[var(--ink)] data-[state=active]:border-[var(--signal)] data-[state=active]:bg-[var(--signal)] data-[state=active]:text-[var(--signal-ink)]',
        className
      )}
      {...props}
    />
  );
}
