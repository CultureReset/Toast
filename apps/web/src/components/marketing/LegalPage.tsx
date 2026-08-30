const DOCUMENTS = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'January 2026',
    sections: [
      {
        heading: 'What we collect',
        body: 'Account details you give us (name, email, phone, business information), the operational data your restaurant creates in the platform (orders, menu, staff records, guest records), and technical data such as IP address and device type collected automatically when you use the service.',
      },
      {
        heading: 'How we use it',
        body: 'To run the service, process payments, provide support, keep the platform secure, and meet our legal obligations. We use aggregated, de-identified data to improve the product. We do not sell personal information.',
      },
      {
        heading: 'Your guests’ data',
        body: 'Guest records your restaurant collects belong to your restaurant. We process them on your behalf as a service provider, under your instructions, and we do not use them for our own marketing.',
      },
      {
        heading: 'Sharing',
        body: 'We share data with subprocessors who help us operate — payment processors, cloud hosting, email delivery — each under contract and limited to what their function requires. We also disclose data where the law requires it.',
      },
      {
        heading: 'Retention',
        body: 'We keep account and transaction data for as long as your account is active, and afterwards only as long as needed for legal, tax and accounting requirements.',
      },
      {
        heading: 'Your rights',
        body: 'Depending on where you live, you may have the right to access, correct, export or delete your personal data, and to object to certain processing. Contact us and we will respond within the period the law allows.',
      },
      {
        heading: 'Security',
        body: 'Data is encrypted in transit and at rest. Card data is handled by our payment processor and never stored on your network. Access to production systems is limited and logged.',
      },
      {
        heading: 'Contact',
        body: 'Questions about this policy can go to privacy@toast.example.com.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: 'January 2026',
    sections: [
      {
        heading: 'The agreement',
        body: 'These terms govern your use of the Toast platform. By creating an account or using the service you agree to them. If you are agreeing on behalf of a business, you confirm you have the authority to do so.',
      },
      {
        heading: 'Your account',
        body: 'You are responsible for your account credentials and for the activity of the users you add. Tell us promptly if you believe an account has been compromised.',
      },
      {
        heading: 'Acceptable use',
        body: 'Do not use the service to break the law, infringe someone else’s rights, interfere with the platform’s operation, or attempt to access data belonging to another customer.',
      },
      {
        heading: 'Fees',
        body: 'Subscription fees are billed monthly in advance and card processing fees are deducted from settlement. Fees are non-refundable except where the law requires otherwise. We will give at least thirty days notice before changing prices.',
      },
      {
        heading: 'Your data',
        body: 'You own the data you put into the platform. We hold a limited licence to process it in order to provide the service. You can export your data at any time while the account is active.',
      },
      {
        heading: 'Availability',
        body: 'We work to keep the service available and provide offline operation on supported hardware, but we do not warrant uninterrupted availability. Planned maintenance is announced in advance where practical.',
      },
      {
        heading: 'Termination',
        body: 'Either party may terminate with thirty days written notice. We may suspend an account immediately for non-payment or for a breach of these terms.',
      },
      {
        heading: 'Liability',
        body: 'To the extent the law allows, our aggregate liability is limited to the fees you paid in the twelve months before the claim, and neither party is liable for indirect or consequential loss.',
      },
    ],
  },
} as const;

export function LegalPage({ document }: { document: keyof typeof DOCUMENTS }) {
  const content = DOCUMENTS[document];

  return (
    <section className="py-16">
      <div className="container-page max-w-3xl">
        <h1 className="text-[38px] leading-tight tracking-tight">{content.title}</h1>
        <p className="mt-2 text-[13px] text-ink-500">Last updated {content.updated}</p>

        <div className="mt-10 space-y-8">
          {content.sections.map((section) => (
            <div key={section.heading}>
              <h2 className="text-[19px]">{section.heading}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-600">{section.body}</p>
            </div>
          ))}
        </div>

        <p className="mt-12 rounded-xl border border-ink-200 bg-ink-50 p-5 text-[13px] leading-relaxed text-ink-600">
          This is template language provided as a starting point for the CultureReset build. Have counsel review
          and adapt it before publishing it as your live policy.
        </p>
      </div>
    </section>
  );
}
