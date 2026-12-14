import { Seo } from '@/components/common/Seo';
import { useStore } from '@/contexts/StoreContext';

export function PrivacyPolicyPage() {
  const { settings } = useStore();
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 space-y-5">
      <Seo title="Privacy Policy" />
      <h1 className="font-display text-4xl font-semibold text-plum-900">Privacy Policy</h1>
      <p className="text-sm text-plum-800/80 leading-relaxed">
        {settings.store_name} respects your privacy. Customer names, phone numbers, WhatsApp numbers,
        and Dhaka delivery addresses collected at checkout are used solely to prepare, confirm,
        and deliver your cake orders and provide order tracking.
      </p>
      <p className="text-sm text-plum-800/80 leading-relaxed">
        For any privacy inquiries, contact us at{' '}
        <a href={`mailto:${settings.email}`} className="underline text-plum-900">
          {settings.email}
        </a>
        .
      </p>
    </div>
  );
}

export function TermsPage() {
  const { settings } = useStore();
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 space-y-5">
      <Seo title="Terms & Delivery Policy" />
      <h1 className="font-display text-4xl font-semibold text-plum-900">
        Terms &amp; Dhaka Delivery Policy
      </h1>
      <p className="text-sm font-semibold text-plum-900">{settings.delivery_policy}</p>
      <p className="text-sm text-plum-800/80 leading-relaxed">
        All cakes are freshly baked to order at our studio in {settings.address}. Custom cake
        orders and reference designs should be placed ahead of your desired celebration date.
      </p>
    </div>
  );
}
