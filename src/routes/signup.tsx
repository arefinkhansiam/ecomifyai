import { createFileRoute, Navigate } from '@tanstack/react-router';

export const Route = createFileRoute('/signup')({
  component: SignupRedirectPage,
});

function SignupRedirectPage() {
  return <Navigate to="/auth" search={{ mode: 'signup' }} replace />;
}
