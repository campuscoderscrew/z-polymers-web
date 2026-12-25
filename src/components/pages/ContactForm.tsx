import { useId, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import Button from '@/components/shared/Button';
import { cx } from '@/lib/cx';
import { fieldClass } from '@/lib/styles';
import { CONTACT_EMAIL, contactMessage, mailtoLink } from '@/lib/contact';

const intents = ['Request an application review', 'Ask for the latest specifications', 'Become a reseller', 'Something else'];

type Field = 'name' | 'jobTitle' | 'email' | 'interest';
const required: Record<Field, string> = {
  name: 'Enter your name.',
  jobTitle: 'Enter your job title.',
  email: 'Enter an email address like name@company.com.',
  interest: "Tell us what you're working on.",
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(data: FormData) {
  const errors: Partial<Record<Field, string>> = {};
  for (const f of Object.keys(required) as Field[]) {
    const v = String(data.get(f) ?? '').trim();
    if (!v || (f === 'email' && !EMAIL.test(v))) errors[f] = required[f];
  }
  return errors;
}

const labelClass = 'font-display font-semibold text-fg-strong';

export default function ContactForm() {
  const id = useId();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [message, setMessage] = useState<string | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const found = validate(data);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    window.location.href = mailtoLink(data);
    setMessage(contactMessage(data));
  };

  const requiredField = (f: Field, label: string, input: (props: InputHTMLAttributes<HTMLInputElement>) => ReactNode) => (
    <div className="flex flex-col gap-2">
      <label htmlFor={`${id}-${f}`} className={labelClass}>
        {label} <span aria-hidden="true">*</span>
      </label>
      {input({
        id: `${id}-${f}`,
        name: f,
        required: true,
        maxLength: 200,
        'aria-invalid': errors[f] ? true : undefined,
        'aria-describedby': errors[f] ? `${id}-${f}-error` : undefined,
        onChange: () => errors[f] && setErrors((prev) => ({ ...prev, [f]: undefined })),
        className: cx(fieldClass, errors[f] && 'border-bad'),
      })}
      {errors[f] && (
        <p id={`${id}-${f}-error`} className="text-sm text-bad">
          {errors[f]}
        </p>
      )}
    </div>
  );

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      onChange={() => setMessage(null)}
      aria-label="Contact Z-Polymers"
      className="flex flex-col gap-6 rounded-card border border-border bg-surface p-6 md:p-8"
    >
      <p className="type-caption">Fields marked * are required.</p>
      <div className="grid gap-6 sm:grid-cols-2">
        {requiredField('name', 'Name', (p) => <input type="text" autoComplete="name" {...p} />)}
        {requiredField('jobTitle', 'Job title', (p) => <input type="text" autoComplete="organization-title" {...p} />)}
        {requiredField('email', 'Email', (p) => <input type="email" autoComplete="email" {...p} />)}
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-phone`} className={labelClass}>
            Phone
          </label>
          <input id={`${id}-phone`} name="phone" type="tel" maxLength={40} autoComplete="tel" className={fieldClass} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-intent`} className={labelClass}>
          I'd like to
        </label>
        <select id={`${id}-intent`} name="intent" className={fieldClass}>
          {intents.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
      </div>
      {requiredField('interest', 'Application or area of interest', (p) => <input type="text" {...p} />)}
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-message`} className={labelClass}>
          Message
        </label>
        <textarea id={`${id}-message`} name="message" rows={5} maxLength={1000} aria-describedby={`${id}-message-hint`} className={fieldClass} />
        <p id={`${id}-message-hint`} className="type-caption">
          Up to 1,000 characters.
        </p>
      </div>
      <label className="flex items-center gap-3 text-fg">
        <input type="checkbox" name="updates" className="size-5 accent-steel" />
        Send me product updates and news.
      </label>
      <div className="flex flex-col gap-3">
        <Button type="submit" className="self-start">
          Write the email
        </Button>
        <p className="type-caption">This opens a ready-to-send message to {CONTACT_EMAIL} in your email app.</p>
      </div>
      <div role="status">
        {message && (
          <div className="flex flex-col gap-3 rounded-btn border border-border-control p-4">
            <p className="text-fg-strong">
              Press send in your email app to finish. If no email opened, copy this message to{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-accent hover:text-link-hover">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
            <pre className="type-caption font-body whitespace-pre-wrap [overflow-wrap:anywhere]">{message}</pre>
          </div>
        )}
      </div>
    </form>
  );
}
