import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowRight } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../components/ui/accordion';
import { Button } from '../components/ui/button';
import { PageReveal, SectionReveal } from '../components/shared/MotionPrimitives';
import { usePageSeo, usePublicSite } from '../hooks/usePublicSite';
import { cn } from '../lib/utils';
import { publicApi } from '../services/api';
import type { FaqItem, PricingPackageItem, ServiceItem } from '../types/portfolio';

export function ServicesPage() {
  const { site } = usePublicSite();
  usePageSeo('services', 'Services — Brilina Dev Portfolio');

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [pricing, setPricing] = useState<PricingPackageItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([publicApi.services(), publicApi.pricing(), publicApi.faqs()])
      .then(([servRes, priceRes, faqRes]) => {
        if (!active) return;
        setServices(servRes.items);
        setPricing(priceRes.items);
        setFaqs(faqRes.items);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibility = site?.settings.sectionVisibility;

  return (
    <PageReveal className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20 space-y-20">
      <header className="max-w-2xl">
        <p className="text-xs font-medium text-[var(--accent)]">Capabilities</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-balance text-[var(--text-primary)] sm:text-4xl">
          Services
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)] leading-relaxed">
          Practical engineering services spanning responsive websites, database-backed web
          applications, and operational workflow automation.
        </p>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            />
          ))}
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, idx) => (
            <article
              key={service.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
            >
              <div>
                <p className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  {String(idx + 1).padStart(2, '0')}.
                </p>
                <h2 className="mt-2 font-display text-xl font-semibold text-[var(--text-primary)]">
                  {service.title}
                </h2>
                <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {service.description}
                </p>

                {service.deliverables.length > 0 && (
                  <ul className="mt-5 space-y-2 border-t border-[var(--border-subtle)] pt-4">
                    {service.deliverables.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-[var(--text-secondary)]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                {service.startingPrice ? (
                  <span className="font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                    From {service.currency} {service.startingPrice}
                  </span>
                ) : (
                  <span className="text-xs text-[var(--text-muted)]">Custom scope</span>
                )}
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  <span>Inquire</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Optional Pricing Section — hidden automatically when 0 published packages */}
      {visibility?.pricing !== false && pricing.length > 0 && (
        <SectionReveal className="border-t border-[var(--border-subtle)] pt-14">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Packages
            </h2>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              Transparent starting scopes configurable directly from the CMS.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pricing.map((pkg) => (
              <article
                key={pkg.id}
                className={cn(
                  'flex flex-col justify-between rounded-xl border p-6',
                  pkg.isFeatured
                    ? 'border-[var(--accent)] bg-[var(--bg-surface)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                      {pkg.name}
                    </h3>
                    {pkg.isFeatured && (
                      <span className="text-xs font-medium text-[var(--accent)]">Recommended</span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">{pkg.description}</p>
                  <p className="mt-4 font-display text-3xl font-bold tabular-nums text-[var(--text-primary)]">
                    {pkg.currency} {pkg.price}
                    <span className="ml-1.5 text-xs font-normal text-[var(--text-muted)]">
                      / {pkg.billingType}
                    </span>
                  </p>
                  {pkg.features.length > 0 && (
                    <ul className="mt-5 space-y-2 border-t border-[var(--border-subtle)] pt-4">
                      {pkg.features.map((feat, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm text-[var(--text-secondary)]"
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <Button asChild className="mt-6 w-full" variant={pkg.isFeatured ? 'default' : 'outline'}>
                  <Link to={pkg.ctaUrl || '/contact'}>{pkg.ctaLabel || 'Inquire'}</Link>
                </Button>
              </article>
            ))}
          </div>
        </SectionReveal>
      )}

      {/* FAQ Accordion — hidden when no FAQs published */}
      {visibility?.faqs !== false && faqs.length > 0 && (
        <SectionReveal className="border-t border-[var(--border-subtle)] pt-14">
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <Accordion type="single" collapsible className="mt-6">
              {faqs.map((faq) => (
                <AccordionItem key={faq.id} value={faq.id}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </SectionReveal>
      )}
    </PageReveal>
  );
}
