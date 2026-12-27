const Privacy = () => (
  <div className="mx-auto max-w-4xl px-4 py-16">
    <h1 className="text-3xl font-extrabold text-slate-900 mb-6">Privacy Policy</h1>
    <div className="prose prose-slate max-w-none text-slate-600 space-y-4">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      <p>At ElectroHub, we take your privacy seriously. This policy explains how we collect, use, and protect your personal information.</p>
      <h2 className="text-xl font-bold text-slate-900 mt-6">Information We Collect</h2>
      <p>We collect information you provide directly to us, such as your name, email address, phone number, and shipping address when you create an account or place an order.</p>
      <h2 className="text-xl font-bold text-slate-900 mt-6">How We Use It</h2>
      <p>We use this information to process your orders, communicate with you about your purchases, and improve our services. We never sell your data to third parties.</p>
      <h2 className="text-xl font-bold text-slate-900 mt-6">Security</h2>
      <p>Your account is protected by a securely hashed password. We do not store your plain-text passwords or credit card details on our servers.</p>
    </div>
  </div>
);

export default Privacy;