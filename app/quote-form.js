'use client';

import { Send } from 'lucide-react';
import { whatsApp } from '../lib/content';

export default function QuoteForm({ phone, services, businessName }) {
  function requestQuote(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const message = [
      `Hello ${businessName}, I’d like a free cleaning quote.`,
      `Name: ${fields.get('name').trim()}`,
      `Mobile: ${fields.get('mobile').trim()}`,
      `Service: ${fields.get('service')}`,
      `Location: ${fields.get('location').trim()}`,
      fields.get('details').trim(),
    ].filter(Boolean).join('\n');
    window.location.assign(whatsApp(phone, message));
  }

  return <form className="bx-quote-form" onSubmit={requestQuote}>
    <input aria-label="Your name" name="name" autoComplete="name" placeholder="Your name*" maxLength={80} required />
    <input aria-label="Mobile number" name="mobile" type="tel" autoComplete="tel" placeholder="Mobile number*" maxLength={40} required />
    <input aria-label="Your area or address" name="location" autoComplete="address-level2" placeholder="Area / Address*" maxLength={100} required />
    <select aria-label="Cleaning service" name="service" defaultValue={services[0].title} required>
      {services.map((service, index) => <option key={index}>{service.title}</option>)}
      <option>Other / I’m not sure</option>
    </select>
    <textarea aria-label="Your message (optional)" name="details" rows={8} maxLength={800} placeholder="Type message..." />
    <button className="bx-button" type="submit">Get a quote <span><Send size={15} aria-hidden="true" /></span></button>
  </form>;
}
