// From eatinsta-pos-admin 8e87bcb (src/app/login/page.tsx), changed for Insights.
/**
 * Sign in. There is no /signup: Insights is sign-in only (M2a-R30). The
 * account is the one the owner verified in the Eatinsta app.
 * The screen is `@/components/auth/auth-screen`, pos-business's card.
 */

import type { Metadata } from 'next';
import { AuthScreen } from '@/components/auth/auth-screen';

export const metadata: Metadata = {
  title: 'Sign in — Eatinsta Insights',
};

export default function LoginPage() {
  return <AuthScreen />;
}
