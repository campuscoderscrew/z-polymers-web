import { useId, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import Button from '@/components/shared/Button';
import { cx } from '@/lib/cx';
import { fieldClass } from '@/lib/styles';
import { CONTACT_EMAIL, contactMessage, intentFor, intents, mailtoLink, sendContact } from '@/lib/contact';

// Set at build time (see docs/HANDOFF.md). Without it, the form hands over to the visitor's email app.
const endpoint: string | undefined = import.meta.env.VITE_CONTACT_ENDPOINT;

type Field = 'jobTitle' | 'email' | 'interest';
const required: Record<Field, string> = {
  jobTitle: 'Enter your job title.',
  email: 'Enter an email address like name@company.com.',
  interest: "Tell us what you're working on.",
};
const LONGEST_MESSAGE = 1000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(data: FormData) {
  const errors: Partial<Record<Field, string>> = {};
  for (const f of Object.keys(required) as Field[]) {
    const v = String(data.get(f) ?? '').trim();
    if (!v || (f === 'email' && !EMAIL.test(v))) errors[f] = required[f];
  }
  return errors;
}

type Status = 'idle' | 'emailed' | 'sending' | 'sent' | 'failed';

const labelClass = 'font-display font-semibold text-fg-strong';

export default function ContactForm() {
  const id = useId();
  const [params] = useSearchParams();
  const intent = intentFor(params.get('topic'));
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState({ text: '', link: '' });
  const sending = status === 'sending';
  const answer = useRef<HTMLDivElement>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const found = validate(data);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      setStatus('idle');
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const link = mailtoLink(data);
    setMessage({ text: contactMessage(data), link });
    if (!endpoint) {
      window.location.href = link;
      setStatus('emailed');
      return;
    }
    setStatus('sending');
    const sent = await sendContact(endpoint, data);
    if (sent) form.reset();
    setStatus(sent ? 'sent' : 'failed');
    // The fields were switched off while sending, which drops the keyboard's place on the page.
    answer.current?.focus();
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
      onChange={() => setStatus('idle')}
      aria-label="Contact Z-Polymers"
      className="flex flex-col gap-6 rounded-card border border-border bg-surface p-6 md:p-8"
    >
      <fieldset disabled={sending} className="contents">
        <p className="type-caption">Fields marked * are required.</p>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-name`} className={labelClass}>
              Name
            </label>
            <input id={`${id}-name`} name="name" type="text" maxLength={200} autoComplete="name" className={fieldClass} />
          </div>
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
          {/* The key gives the list a fresh start when a link on this page asks for another topic. */}
          <select key={intent} id={`${id}-intent`} name="intent" defaultValue={intent} className={fieldClass}>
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
          <textarea id={`${id}-message`} name="message" rows={5} maxLength={LONGEST_MESSAGE} aria-describedby={`${id}-message-hint`} className={fieldClass} />
          <p id={`${id}-message-hint`} className="type-caption">
            Up to {LONGEST_MESSAGE.toLocaleString('en-US')} characters.
          </p>
        </div>
        <label className="flex min-h-11 items-center gap-3 text-fg">
          <input type="checkbox" name="updates" className="size-5 accent-steel" />
          Send me product updates and news.
        </label>
        <div className="flex flex-col gap-3">
          <Button type="submit" className="self-start">
            {!endpoint ? 'Write the email' : sending ? 'Sending…' : 'Send message'}
          </Button>
          <p className="type-caption">
            {endpoint
              ? `Your message goes to ${CONTACT_EMAIL}.`
              : `This opens a ready-to-send message to ${CONTACT_EMAIL} in your email app.`}
          </p>
        </div>
      </fieldset>
      <div role="status" ref={answer} tabIndex={-1}>
        {status === 'sent' && (
          <p className="rounded-btn border border-border-control p-4 font-display font-semibold text-fg-strong">
            Message sent. Thank you.
          </p>
        )}
        {(status === 'emailed' || status === 'failed') && (
          <div className="flex flex-col gap-3 rounded-btn border border-border-control p-4">
            <p className="text-fg-strong">
              {status === 'failed'
                ? "Your message didn't send. Your answers are still in the form, so you can try again, or email them to"
                : 'Press send in your email app to finish. If no email opened, copy this message to'}{' '}
              <a href={status === 'failed' ? message.link : `mailto:${CONTACT_EMAIL}`} className="text-accent hover:text-link-hover">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
            <pre className="type-caption font-body whitespace-pre-wrap [overflow-wrap:anywhere]">{message.text}</pre>
          </div>
        )}
      </div>
    </form>
  );
}
