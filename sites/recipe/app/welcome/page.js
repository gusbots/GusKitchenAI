import TermsAcceptance from '../../components/TermsAcceptance.js';

export const dynamic = 'force-dynamic';

// First-login welcome screen: shown once per terms version after sign-in.
export default function WelcomePage() {
  return <TermsAcceptance />;
}
