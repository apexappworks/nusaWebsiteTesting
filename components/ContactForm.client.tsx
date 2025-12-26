'use client';

import { useState } from 'react';

export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>(
    {}
  );

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  function validate() {
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (form.message.trim().length < 10) e.message = 'At least 10 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700)); // demo delay
    setLoading(false);
    setSent(true);
  }

  if (sent) {
    return (
      <div className="rounded-2xl border dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold mb-2">Thanks!</h2>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Your message has been sent (demo).
        </p>
      </div>
    );
  }

  const base =
    'w-full rounded-md border dark:border-gray-700 bg-white dark:bg-neutral-900 p-3 outline-none focus:ring-2 focus:ring-ocean';

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-2xl border dark:border-gray-700 p-6 space-y-4"
    >
      <div>
        <label className="mb-1 block text-sm font-medium">Name</label>
        <input
          name="name"
          value={form.name}
          onChange={onChange}
          className={base}
          placeholder="Your Name"
        />
        {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={onChange}
          className={base}
          placeholder="you@example.com"
        />
        {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Message</label>
        <textarea
          name="message"
          rows={5}
          value={form.message}
          onChange={onChange}
          className={base}
          placeholder="How can we help?"
        />
        {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-ocean px-4 py-2 font-semibold text-white hover:opacity-90 disabled:opacity-50"
        aria-busy={loading}
      >
        {loading ? 'Sending…' : 'Send Message'}
      </button>
    </form>
  );
}
