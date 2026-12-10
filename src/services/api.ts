import type {
  AdminDashboardResponse,
  CaseStudyItem,
  CertificationItem,
  ContactMessageItem,
  EducationItem,
  ExperienceItem,
  FaqItem,
  HealthStatus,
  MediaAssetItem,
  PricingPackageItem,
  ProjectItem,
  PublicSiteBundle,
  SeoMetadataItem,
  ServiceItem,
  SkillCategoryItem,
  SkillItem,
  SocialLinkItem,
  TestimonialItem,
} from '../types/portfolio';

async function requestJson<T>(
  url: string,
  options?: RequestInit & { token?: string | null }
): Promise<T> {
  const headers = new Headers(options?.headers);
  if (!headers.has('Content-Type') && options?.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (options?.token) {
    headers.set('Authorization', `Bearer ${options.token}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

async function uploadMultipart<T>(
  url: string,
  token: string,
  body: FormData,
  onProgress: (percent: number) => void
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    };
    xhr.onerror = () => reject(new Error('Network error while uploading the media file.'));
    xhr.onabort = () => reject(new Error('Media upload was cancelled.'));
    xhr.onload = () => {
      const data = JSON.parse(xhr.responseText || '{}') as { error?: string } & T;
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error(data.error || `Upload failed (${xhr.status})`));
        return;
      }
      resolve(data);
    };
    xhr.send(body);
  });
}

export const publicApi = {
  health: () => requestJson<HealthStatus>('/api/public/health'),
  site: () => requestJson<PublicSiteBundle>('/api/public/site'),
  projects: (params?: { category?: string; technology?: string; featured?: boolean }) => {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.technology && params.technology !== 'all') query.set('technology', params.technology);
    if (params?.featured) query.set('featured', 'true');
    const qs = query.toString();
    return requestJson<{ items: ProjectItem[]; total: number }>(
      `/api/public/projects${qs ? `?${qs}` : ''}`
    );
  },
  projectBySlug: (slug: string) =>
    requestJson<{ project: ProjectItem; caseStudy: CaseStudyItem | null }>(
      `/api/public/projects/${encodeURIComponent(slug)}`
    ),
  skills: () =>
    requestJson<{ categories: SkillCategoryItem[]; skills: SkillItem[] }>('/api/public/skills'),
  services: () => requestJson<{ items: ServiceItem[] }>('/api/public/services'),
  experience: () => requestJson<{ items: ExperienceItem[] }>('/api/public/experience'),
  education: () =>
    requestJson<{ education: EducationItem[]; certifications: CertificationItem[] }>(
      '/api/public/education'
    ),
  testimonials: () => requestJson<{ items: TestimonialItem[] }>('/api/public/testimonials'),
  pricing: () => requestJson<{ items: PricingPackageItem[] }>('/api/public/pricing'),
  faqs: () => requestJson<{ items: FaqItem[] }>('/api/public/faqs'),
  submitContact: (payload: {
    senderName: string;
    senderEmail: string;
    subject: string;
    message: string;
    website?: string;
  }) =>
    requestJson<{ ok: boolean; id?: string; message: string }>('/api/public/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const adminApi = {
  dashboard: (token: string) =>
    requestJson<AdminDashboardResponse>('/api/admin/dashboard', { token }),
  listProjects: (token: string) =>
    requestJson<{ items: ProjectItem[] }>('/api/admin/projects', { token }),
  createProject: (token: string, body: unknown) =>
    requestJson<{ item: ProjectItem }>('/api/admin/projects', {
      token,
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateProject: (token: string, id: string, body: unknown) =>
    requestJson<{ item: ProjectItem }>(`/api/admin/projects/${id}`, {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteProject: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/projects/${id}`, { token, method: 'DELETE' }),

  listCaseStudies: (token: string) =>
    requestJson<{ items: CaseStudyItem[] }>('/api/admin/case-studies', { token }),
  createCaseStudy: (token: string, body: unknown) =>
    requestJson<{ item: CaseStudyItem }>('/api/admin/case-studies', {
      token,
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateCaseStudy: (token: string, id: string, body: unknown) =>
    requestJson<{ item: CaseStudyItem }>(`/api/admin/case-studies/${id}`, {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteCaseStudy: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/case-studies/${id}`, { token, method: 'DELETE' }),

  listSkills: (token: string) =>
    requestJson<{ categories: SkillCategoryItem[]; items: SkillItem[] }>('/api/admin/skills', {
      token,
    }),
  createSkillCategory: (token: string, body: unknown) =>
    requestJson<{ item: SkillCategoryItem }>('/api/admin/skill-categories', {
      token,
      method: 'POST',
      body: JSON.stringify(body),
    }),
  deleteSkillCategory: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/skill-categories/${id}`, {
      token,
      method: 'DELETE',
    }),
  createSkill: (token: string, body: unknown) =>
    requestJson<{ item: SkillItem }>('/api/admin/skills', {
      token,
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateSkill: (token: string, id: string, body: unknown) =>
    requestJson<{ item: SkillItem }>(`/api/admin/skills/${id}`, {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteSkill: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/skills/${id}`, { token, method: 'DELETE' }),

  listServices: (token: string) =>
    requestJson<{ items: ServiceItem[] }>('/api/admin/services', { token }),
  createService: (token: string, body: unknown) =>
    requestJson<{ item: ServiceItem }>('/api/admin/services', {
      token,
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateService: (token: string, id: string, body: unknown) =>
    requestJson<{ item: ServiceItem }>(`/api/admin/services/${id}`, {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteService: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/services/${id}`, { token, method: 'DELETE' }),

  listExperience: (token: string) =>
    requestJson<{ items: ExperienceItem[] }>('/api/admin/experience', { token }),
  createExperience: (token: string, body: unknown) =>
    requestJson<{ item: ExperienceItem }>('/api/admin/experience', {
      token,
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateExperience: (token: string, id: string, body: unknown) =>
    requestJson<{ item: ExperienceItem }>(`/api/admin/experience/${id}`, {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteExperience: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/experience/${id}`, { token, method: 'DELETE' }),

  listEducation: (token: string) =>
    requestJson<{ items: EducationItem[] }>('/api/admin/education', { token }),
  createEducation: (token: string, body: unknown) =>
    requestJson<{ item: EducationItem }>('/api/admin/education', {
      token,
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateEducation: (token: string, id: string, body: unknown) =>
    requestJson<{ item: EducationItem }>(`/api/admin/education/${id}`, {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteEducation: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/education/${id}`, { token, method: 'DELETE' }),

  listCertifications: (token: string) =>
    requestJson<{ items: CertificationItem[] }>('/api/admin/certifications', { token }),
  createCertification: (token: string, body: unknown) =>
    requestJson<{ item: CertificationItem }>('/api/admin/certifications', {
      token,
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateCertification: (token: string, id: string, body: unknown) =>
    requestJson<{ item: CertificationItem }>(`/api/admin/certifications/${id}`, {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteCertification: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/certifications/${id}`, { token, method: 'DELETE' }),

  listTestimonials: (token: string) =>
    requestJson<{ items: TestimonialItem[] }>('/api/admin/testimonials', { token }),
  createTestimonial: (token: string, body: unknown) =>
    requestJson<{ item: TestimonialItem }>('/api/admin/testimonials', {
      token,
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateTestimonial: (token: string, id: string, body: unknown) =>
    requestJson<{ item: TestimonialItem }>(`/api/admin/testimonials/${id}`, {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteTestimonial: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/testimonials/${id}`, { token, method: 'DELETE' }),

  listPricing: (token: string) =>
    requestJson<{ items: PricingPackageItem[] }>('/api/admin/pricing', { token }),
  createPricing: (token: string, body: unknown) =>
    requestJson<{ item: PricingPackageItem }>('/api/admin/pricing', {
      token,
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updatePricing: (token: string, id: string, body: unknown) =>
    requestJson<{ item: PricingPackageItem }>(`/api/admin/pricing/${id}`, {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deletePricing: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/pricing/${id}`, { token, method: 'DELETE' }),

  listFaqs: (token: string) => requestJson<{ items: FaqItem[] }>('/api/admin/faqs', { token }),
  createFaq: (token: string, body: unknown) =>
    requestJson<{ item: FaqItem }>('/api/admin/faqs', {
      token,
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateFaq: (token: string, id: string, body: unknown) =>
    requestJson<{ item: FaqItem }>(`/api/admin/faqs/${id}`, {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteFaq: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/faqs/${id}`, { token, method: 'DELETE' }),

  listMessages: (token: string, status?: string) =>
    requestJson<{ items: ContactMessageItem[] }>(
      `/api/admin/messages${status ? `?status=${encodeURIComponent(status)}` : ''}`,
      { token }
    ),
  updateMessageStatus: (token: string, id: string, status: string) =>
    requestJson<{ item: ContactMessageItem }>(`/api/admin/messages/${id}`, {
      token,
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteMessage: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/messages/${id}`, { token, method: 'DELETE' }),

  listMedia: (token: string) =>
    requestJson<{ items: MediaAssetItem[] }>('/api/admin/media', { token }),
  uploadMedia: (token: string, body: FormData, onProgress: (percent: number) => void) =>
    uploadMultipart<{ item: MediaAssetItem }>('/api/admin/media/upload', token, body, onProgress),
  updateMedia: (token: string, id: string, body: unknown) =>
    requestJson<{ item: MediaAssetItem }>(`/api/admin/media/${id}`, {
      token,
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteMedia: (token: string, id: string) =>
    requestJson<{ ok: boolean; storageCleanupPending?: boolean }>(`/api/admin/media/${id}`, {
      token,
      method: 'DELETE',
    }),

  getSettings: (token: string) =>
    requestJson<{
      siteSettings: PublicSiteBundle['settings'] | null;
      homepageContent: PublicSiteBundle['homepage'] | null;
      aboutContent: PublicSiteBundle['about'] | null;
    }>('/api/admin/settings', { token }),
  saveSiteSettings: (token: string, body: unknown) =>
    requestJson('/api/admin/settings/site', {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  saveHomepageContent: (token: string, body: unknown) =>
    requestJson('/api/admin/settings/homepage', {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  saveAboutContent: (token: string, body: unknown) =>
    requestJson('/api/admin/settings/about', {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  listSocialLinks: (token: string) =>
    requestJson<{ items: SocialLinkItem[] }>('/api/admin/social-links', { token }),
  createSocialLink: (token: string, body: unknown) =>
    requestJson<{ item: SocialLinkItem }>('/api/admin/social-links', {
      token,
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateSocialLink: (token: string, id: string, body: unknown) =>
    requestJson<{ item: SocialLinkItem }>(`/api/admin/social-links/${id}`, {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteSocialLink: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(`/api/admin/social-links/${id}`, { token, method: 'DELETE' }),

  listSeo: (token: string) =>
    requestJson<{ items: SeoMetadataItem[] }>('/api/admin/seo', { token }),
  saveSeo: (token: string, body: unknown) =>
    requestJson<{ item: SeoMetadataItem }>('/api/admin/seo', {
      token,
      method: 'PUT',
      body: JSON.stringify(body),
    }),
};
