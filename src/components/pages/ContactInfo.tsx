import { MapPin, Megaphone, MessageCircle, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { ADDRESS, CONTACT_EMAIL } from '@/lib/contact';

function Block({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-card border border-border bg-surface p-6">
      <h2 className="type-label flex items-center gap-2">
        <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
        {label}
      </h2>
      {children}
    </section>
  );
}

export default function ContactInfo() {
  return (
    <aside className="flex flex-col gap-6" aria-label="Contact details">
      <Block icon={MapPin} label="Visit">
        <address className="type-body not-italic text-fg-strong">
          {ADDRESS.street}
          <br />
          {ADDRESS.city}
        </address>
        <p className="type-caption">Visitors are welcome during normal business hours.</p>
      </Block>
      <Block icon={MessageCircle} label="Message">
        <a href="https://wa.me/16179575058" className="tap-target text-accent hover:text-link-hover">
          Message us on WhatsApp
        </a>
        <a href={`mailto:${CONTACT_EMAIL}`} className="tap-target text-accent [overflow-wrap:anywhere] hover:text-link-hover">
          {CONTACT_EMAIL}
        </a>
      </Block>
      <Block icon={Megaphone} label="Social and creators">
        <p className="type-body">Interested in collaborating on social media?</p>
        <a href="mailto:socialmedia@z-polymers.com" className="tap-target text-accent [overflow-wrap:anywhere] hover:text-link-hover">
          socialmedia@z-polymers.com
        </a>
      </Block>
    </aside>
  );
}
