const About = () => (
  <div className="mx-auto max-w-4xl px-4 py-16">
    <h1 className="text-3xl font-extrabold text-slate-900 mb-6">About ElectroHub</h1>
    <div className="prose prose-slate max-w-none text-slate-600 space-y-4">
      <p>
        Welcome to <strong>ElectroHub</strong>, your one-stop destination for all things electronics and electrical. 
        We specialize in providing high-quality products ranging from fans, lighting, kitchen appliances, to the latest mobiles and laptops.
      </p>
      <p>
        What makes us unique is our **Smart Pricing Engine**. We believe that whether you are a homeowner buying a single LED bulb, or a business owner buying 100 ceiling fans, you should get the best price. Our platform automatically applies the best retail or wholesale rates based on your cart quantity. No separate accounts needed.
      </p>
      <h2 className="text-xl font-bold text-slate-900 mt-8">Why Choose Us?</h2>
      <ul className="list-disc pl-5 space-y-2">
        <li>Quality checked new and second-hand products.</li>
        <li>Transparent, quantity-based pricing.</li>
        <li>Fast and secure delivery.</li>
        <li>Dedicated customer support.</li>
      </ul>
    </div>
  </div>
);

export default About;