"use client";

import { useCart } from "@/context/CartContext";

// Note: a page with "use client" can't export metadata, so the title comes from the root layout.
export default function ContactPage() {
  const { showToast } = useCart();

  function handleSubmit(event) {
    event.preventDefault(); // don't reload the page
    event.currentTarget.reset(); // clear the fields
    showToast("Thanks, your message was received. This is a demo, so it was not sent anywhere.");
  }

  return (
    <main className="page">
      <h1 className="page-title">Contact us</h1>
      <p className="empty-note">Questions about sizing or an order? Send us a message.</p>

      {/* TODO: add your real email, phone or Instagram here when you have them. */}
      <form className="contact-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="contact-name">Your name</label>
          <input type="text" id="contact-name" name="name" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="contact-email">Email</label>
          <input type="email" id="contact-email" name="email" autoComplete="email" required />
        </div>
        <div className="field">
          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" rows={5} required />
        </div>
        <div className="demo-note">
          <strong>Demo form.</strong> Messages are not sent anywhere yet.
        </div>
        <button type="submit" className="button button-red">Send message</button>
      </form>
    </main>
  );
}
