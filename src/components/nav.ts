type NavItem = { to: string; label: string };

export const mainNav: NavItem[] = [
  // The two product segments. Fiber's address sits under /material, so nav links match exactly (`end`).
  { to: '/material', label: 'Filament' },
  { to: '/material/fiber', label: 'Fiber' },
  { to: '/applications', label: 'Applications' },
  { to: '/z-cad', label: 'Z-CAD' },
  { to: '/resources', label: 'Resources' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export const whereToBuy: NavItem = { to: '/where-to-buy', label: 'Where to buy' };
