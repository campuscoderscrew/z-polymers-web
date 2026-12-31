import { Link, useLocation } from 'react-router';
import Logo from '@/components/Logo';
import { whereToBuy } from '@/components/nav';
import Navbar from './Navbar';
import MobileMenu from './MobileMenu';
import Button from './Button';

export default function Header() {
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg">
      <div className="container-site flex min-h-16 items-center justify-between gap-6 py-2">
        <Link to="/" className="tap-target text-logo no-underline" aria-label="Z-Polymers home">
          <Logo className="h-8" title="" />
        </Link>
        <div className="hidden items-center gap-8 min-[1000px]:flex">
          <Navbar />
          <Button variant="cream" href={whereToBuy.to}>
            {whereToBuy.label}
          </Button>
        </div>
        <div className="min-[1000px]:hidden">
          <MobileMenu key={pathname} />
        </div>
      </div>
    </header>
  );
}
