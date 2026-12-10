import { useEffect, useState } from 'react';
import { Award, Briefcase, ExternalLink, GraduationCap } from 'lucide-react';
import { PageReveal, SectionReveal } from '../components/shared/MotionPrimitives';
import { usePageSeo, usePublicSite } from '../hooks/usePublicSite';
import { publicApi } from '../services/api';
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  SkillCategoryItem,
  SkillItem,
} from '../types/portfolio';

export function AboutPage() {
  const { site } = usePublicSite();
  usePageSeo('about', 'About — Brilina Dev Portfolio');

  const [categories, setCategories] = useState<SkillCategoryItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [experience, setExperience] = useState<ExperienceItem[]>([]);
  const [education, setEducation] = useState<EducationItem[]>([]);
  const [certifications, setCertifications] = useState<CertificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([publicApi.skills(), publicApi.experience(), publicApi.education()])
      .then(([skillRes, expRes, eduRes]) => {
        if (!active) return;
        setCategories(skillRes.categories);
        setSkills(skillRes.skills);
        setExperience(expRes.items);
        setEducation(eduRes.education);
        setCertifications(eduRes.certifications);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const about = site?.about;
  const visibility = site?.settings.sectionVisibility;

  const narrativeSections = [
    { title: 'Biography', body: about?.biography },
    { title: 'Development Journey', body: about?.journey },
    { title: 'Engineering Philosophy', body: about?.philosophy },
    { title: 'Working Approach', body: about?.workingApproach },
    { title: 'Goals & Interests', body: about?.goalsAndInterests },
  ].filter((s) => s.body && s.body.trim().length > 0);

  return (
    <PageReveal className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20 space-y-16">
      <header className="max-w-3xl space-y-4">
        <p className="text-xs font-medium text-[var(--accent)]">About Brilina Dev</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-balance text-[var(--text-primary)] sm:text-4xl">
          {about?.headline ||
            'Engineering thoughtful software for web, mobile, and everyday operations.'}
        </h1>
        {about?.introduction && (
          <p className="text-base text-[var(--text-secondary)] leading-relaxed sm:text-lg">
            {about.introduction}
          </p>
        )}
      </header>

      {/* Narrative Blocks */}
      <SectionReveal className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {narrativeSections.map((block) => (
          <div
            key={block.title}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
          >
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              {block.title}
            </h2>
            <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
              {block.body}
            </p>
          </div>
        ))}
      </SectionReveal>

      {/* Categorized Skills */}
      {visibility?.skills !== false && (
        <SectionReveal className="border-t border-[var(--border-subtle)] pt-12">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Skills & Competencies
          </h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Distinguishing technologies applied in completed projects from areas of active
            exploration.
          </p>

          {loading ? (
            <div className="mt-6 h-40 animate-pulse rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]" />
          ) : (
            <div className="mt-6 space-y-8">
              {categories.map((cat) => {
                const catSkills = skills.filter((s) => s.categoryId === cat.id);
                if (catSkills.length === 0) return null;
                return (
                  <div key={cat.id} className="space-y-3">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                        {cat.name}
                      </h3>
                      {cat.description && (
                        <p className="text-xs text-[var(--text-muted)]">{cat.description}</p>
                      )}
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {catSkills.map((skill) => (
                        <div
                          key={skill.id}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-[var(--text-primary)]">
                              {skill.name}
                            </span>
                            <span className="text-xs text-[var(--text-muted)] whitespace-nowrap shrink-0">
                              {skill.proficiencyLabel ||
                                (skill.learningStatus === 'learning'
                                  ? 'Currently learning'
                                  : 'Completed projects')}
                            </span>
                          </div>
                          {skill.description && (
                            <p className="mt-2 text-sm text-[var(--text-secondary)]">
                              {skill.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Uncategorized Skills */}
              {skills.filter((s) => !s.categoryId).length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {skills
                    .filter((s) => !s.categoryId)
                    .map((skill) => (
                      <div
                        key={skill.id}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[var(--text-primary)]">
                            {skill.name}
                          </span>
                          <span className="text-xs text-[var(--text-muted)]">
                            {skill.learningStatus === 'learning'
                              ? 'Currently learning'
                              : 'Completed projects'}
                          </span>
                        </div>
                        {skill.description && (
                          <p className="mt-2 text-sm text-[var(--text-secondary)]">
                            {skill.description}
                          </p>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </SectionReveal>
      )}

      {/* Experience */}
      {visibility?.experience !== false && experience.length > 0 && (
        <SectionReveal className="border-t border-[var(--border-subtle)] pt-12">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Experience
            </h2>
          </div>
          <div className="mt-6 space-y-4">
            {experience.map((exp) => (
              <article
                key={exp.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {exp.role}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {[exp.organization, exp.location, exp.workArrangement]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <p className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                    {exp.startDate} — {exp.isCurrent ? 'Present' : exp.endDate || 'Completed'}
                  </p>
                </div>
                {exp.description && (
                  <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                    {exp.description}
                  </p>
                )}
              </article>
            ))}
          </div>
        </SectionReveal>
      )}

      {/* Education & Certifications */}
      {(education.length > 0 || certifications.length > 0) && (
        <SectionReveal className="border-t border-[var(--border-subtle)] pt-12 space-y-10">
          {visibility?.education !== false && education.length > 0 && (
            <div>
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  Education
                </h2>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                {education.map((edu) => (
                  <article
                    key={edu.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
                  >
                    <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {edu.qualification}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      {[edu.institution, edu.fieldOfStudy].filter(Boolean).join(' · ')}
                    </p>
                    {(edu.startDate || edu.endDate) && (
                      <p className="mt-1 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                        {[edu.startDate, edu.endDate].filter(Boolean).join(' — ')}
                      </p>
                    )}
                    {edu.description && (
                      <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                        {edu.description}
                      </p>
                    )}
                    {edu.credentialUrl && (
                      <a
                        href={edu.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                      >
                        <span>View credential</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {visibility?.certifications !== false && certifications.length > 0 && (
            <div>
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  Certifications
                </h2>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                {certifications.map((cert) => (
                  <article
                    key={cert.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
                  >
                    <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {cert.name}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{cert.issuer}</p>
                    {cert.issueDate && (
                      <p className="mt-1 font-mono text-xs tabular-nums text-[var(--text-muted)]">
                        Issued {cert.issueDate}
                        {cert.expiryDate ? ` · Expires ${cert.expiryDate}` : ''}
                      </p>
                    )}
                    {cert.description && (
                      <p className="mt-3 text-sm text-[var(--text-secondary)]">
                        {cert.description}
                      </p>
                    )}
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                      >
                        <span>Verify credential</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}
        </SectionReveal>
      )}
    </PageReveal>
  );
}
