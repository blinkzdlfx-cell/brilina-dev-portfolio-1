import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowUpRight, CheckCircle2, Mail, MapPin } from 'lucide-react';
import { z } from 'zod';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { PageReveal } from '../components/shared/MotionPrimitives';
import { usePageSeo, usePublicSite } from '../hooks/usePublicSite';
import { publicApi } from '../services/api';
import { contactSubmissionSchema } from '../../shared/validation';

type ContactFormInput = z.input<typeof contactSubmissionSchema>;
type ContactFormValues = z.output<typeof contactSubmissionSchema>;

export function ContactPage() {
  const { site } = usePublicSite();
  usePageSeo('contact', 'Contact — Brilina Dev Portfolio');

  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormInput, unknown, ContactFormValues>({
    resolver: zodResolver(contactSubmissionSchema),
    defaultValues: {
      senderName: '',
      senderEmail: '',
      subject: '',
      message: '',
      website: '',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitSuccess(null);
    setSubmitError(null);
    try {
      const res = await publicApi.submitContact(values);
      setSubmitSuccess(res.message);
      reset();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to send message.');
    }
  };

  const settings = site?.settings;
  const socialLinks = site?.socialLinks || [];

  return (
    <PageReveal className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div>
            <p className="text-xs font-medium text-[var(--accent)]">Contact</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-balance text-[var(--text-primary)] sm:text-4xl">
              Start a conversation
            </h1>
            <p className="mt-3 text-base text-[var(--text-secondary)] leading-relaxed">
              Send project details, technical questions, or collaboration inquiries. Messages are
              routed directly to the admin inbox.
            </p>
          </div>

          <div className="space-y-4 border-t border-[var(--border-subtle)] pt-6 text-sm">
            {settings?.contactEmailPublic && (
              <div className="flex items-center gap-3 text-[var(--text-secondary)]">
                <Mail className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <a
                  href={`mailto:${settings.contactEmailPublic}`}
                  className="hover:text-[var(--text-primary)]"
                >
                  {settings.contactEmailPublic}
                </a>
              </div>
            )}
            {settings?.locationText && (
              <div className="flex items-center gap-3 text-[var(--text-secondary)]">
                <MapPin className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>{settings.locationText}</span>
              </div>
            )}
            {socialLinks.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Professional Links
                </p>
                <div className="flex flex-wrap gap-3">
                  {socialLinks.map((social) => (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
                    >
                      <span>{social.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8"
          >
            {/* Honeypot anti-spam field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="senderName">Name</Label>
                <Input
                  id="senderName"
                  placeholder="Your name"
                  aria-invalid={Boolean(errors.senderName)}
                  {...register('senderName')}
                />
                {errors.senderName && (
                  <p className="text-xs text-[var(--destructive)]">{errors.senderName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="senderEmail">Email</Label>
                <Input
                  id="senderEmail"
                  type="email"
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.senderEmail)}
                  {...register('senderEmail')}
                />
                {errors.senderEmail && (
                  <p className="text-xs text-[var(--destructive)]">{errors.senderEmail.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="Project scope or inquiry topic"
                aria-invalid={Boolean(errors.subject)}
                {...register('subject')}
              />
              {errors.subject && (
                <p className="text-xs text-[var(--destructive)]">{errors.subject.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                rows={5}
                placeholder="Tell me about what you are building, goals, and timeline..."
                aria-invalid={Boolean(errors.message)}
                {...register('message')}
              />
              {errors.message && (
                <p className="text-xs text-[var(--destructive)]">{errors.message.message}</p>
              )}
            </div>

            {submitSuccess && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 text-sm text-[var(--success)]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitSuccess}</span>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-[var(--destructive)]/40 bg-[var(--destructive)]/10 p-3.5 text-sm text-[var(--destructive)]"
              >
                {submitError}
              </div>
            )}

            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </Button>
          </form>
        </div>
      </div>
    </PageReveal>
  );
}
