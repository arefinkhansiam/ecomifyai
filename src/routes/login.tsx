import { createFileRoute, Navigate } from '@tanstack/react-router';

export const Route = createFileRoute('/login')({
  component: LoginRedirectPage,
});

function LoginRedirectPage() {
  return <Navigate to="/auth" search={{ mode: 'signin' }} replace />;
}
