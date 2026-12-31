import { Navigate, useLocation } from 'react-router';

/** Sends an old address to its new page, along with the part after "#". */
export default function Moved({ to }: { to: string }) {
  const { hash } = useLocation();
  return <Navigate to={{ pathname: to, hash }} replace />;
}
