import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  CheckCircle2,
  Clock3,
  GraduationCap,
  LibraryBig,
} from 'lucide-react';
import { VideoPlayer } from '@/components/player';
import { Badge, MediaUnavailable, UnavailableNotice } from '@/components/ui';
import { getLesson, listLessons } from '@/lib/data/catalogue';
import type { Json } from '@/lib/types/database';
import { formatMinutes } from '@/lib/utils';

export const metadata: Metadata = { title: 'Study lesson' };

type Resource = { title: string; href?: string; kind?: string; note?: string };

function safeHref(value: unknown) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

function resourcesFrom(value: Json): Resource[] {
  if (typeof value === 'string' && value.trim()) return [{ title: value.trim() }];
  if (!Array.isArray(value)) return [];
  const out: Resource[] = [];
  for (const item of value) {
    if (typeof item === 'string' && item.trim()) {
      out.push({ title: item.trim() });
      continue;
    }
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const record = item as Record<string, unknown>;
    const title =
      (typeof record.title === 'string' && record.title.trim()) ||
      (typeof record.label === 'string' && record.label.trim()) ||
      (typeof record.name === 'string' && record.name.trim()) ||
      null;
    if (!title) continue;
    const href = safeHref(record.href ?? record.url ?? record.link);
    out.push({
      title,
      ...(href ? { href } : {}),
      ...(typeof record.kind === 'string' ? { kind: record.kind } : {}),
      ...(typeof record.note === 'string' ? { note: record.note } : {}),
    });
  }
  return out.slice(0, 30);
}

function curriculumName(value: string) {
  return value === 'cambridge' ? 'Cambridge International' : 'ZIMSEC';
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getLesson(slug);

  if (result.unavailable) {
    return (
      <div className="app-page">
        <UnavailableNotice title="Lesson service unavailable">
          {result.error ?? 'The Study catalogue is not connected, so this lesson cannot be checked.'}
        </UnavailableNotice>
        <Link className="text-link" href="/study">
          <ArrowLeft size={14} /> Back to Study
        </Link>
      </div>
    );
  }

  if (!result.data) notFound();
  const lesson = result.data;
  const resources = resourcesFrom(lesson.resources);
  const relatedResult = await listLessons({
    curriculum: lesson.curriculum,
    qualification: lesson.qualification,
    subject: lesson.subject,
    limit: 6,
  });
  const related = relatedResult.data.filter((item) => item.id !== lesson.id).slice(0, 4);

  return (
    <div className="app-page lesson-page">
      <div className="watch-breadcrumb">
        <Link href="/study">
          <ArrowLeft size={14} /> Study
        </Link>
        <span>/</span>
        <Link href={`/study?subject=${encodeURIComponent(lesson.subject)}`}>{lesson.subject}</Link>
        <span>/</span>
        <span>{lesson.topic}</span>
      </div>

      <header className="lesson-header">
        <div className="lesson-meta-line">
          <Badge tone="gold">{curriculumName(lesson.curriculum)}</Badge>
          <Badge tone="neutral">{lesson.qualification}</Badge>
          <Badge tone="outline">{lesson.level}</Badge>
          <span className="lesson-status">
            <BadgeCheck size={13} /> Published lesson record
          </span>
        </div>
        <h1>{lesson.title}</h1>
        <p className="lesson-subject">
          {lesson.subject} · {lesson.topic}
        </p>
        {lesson.description && <p className="watch-synopsis">{lesson.description}</p>}
        <div className="lesson-facts">
          {lesson.duration_seconds ? (
            <span>
              <Clock3 size={13} /> {formatMinutes(lesson.duration_seconds)}
            </span>
          ) : null}
          {lesson.objectives.length > 0 && (
            <span>
              <BookOpenCheck size={13} /> {lesson.objectives.length} learning objective
              {lesson.objectives.length === 1 ? '' : 's'}
            </span>
          )}
          {resources.length > 0 && (
            <span>
              <LibraryBig size={13} /> {resources.length} resource{resources.length === 1 ? '' : 's'}
            </span>
          )}
        </div>
      </header>

      <div className="lesson-layout">
        <div className="lesson-main">
          <div className="watch-stage">
            {lesson.video_url ? (
              <VideoPlayer src={lesson.video_url} title={lesson.title} />
            ) : (
              <MediaUnavailable
                title="No lesson video attached"
                description="This lesson record has no playable, rights-cleared video. The objectives and references below remain readable, but no placeholder video or invented recording is substituted."
                badge="Reading-only lesson"
              />
            )}
          </div>

          <section className="lesson-section" aria-labelledby="objectives-title">
            <div className="lesson-section-head">
              <span className="eyebrow">What you should learn</span>
              <h2 id="objectives-title">Learning objectives</h2>
            </div>
            {lesson.objectives.length > 0 ? (
              <ul className="objective-list">
                {lesson.objectives.map((objective, index) => (
                  <li key={`${objective}-${index}`}>
                    <CheckCircle2 size={17} />
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="app-footnote">No objectives have been published for this lesson. Nothing has been invented.</p>
            )}
          </section>

          <section className="lesson-section" aria-labelledby="notes-title">
            <div className="lesson-section-head">
              <span className="eyebrow">Study</span>
              <h2 id="notes-title">Lesson notes</h2>
            </div>
            <p>
              This lesson’s published description is shown above. Reviewed notes, past-paper links and quiz questions
              are only displayed when present in the catalogue; no generated answer key is attached by default.
            </p>
          </section>
        </div>

        <aside className="lesson-aside">
          <section className="lesson-side-card">
            <h2>Lesson requirements</h2>
            <ul>
              <li>Use your own textbook and exam board instructions to check version-specific material.</li>
              <li>Confirm your school’s accepted syllabus and syllabus-year against the official board.</li>
              <li>Any correction should reference an official or reviewer-confirmed source.</li>
            </ul>
            <Link className="text-link" href="/content-guidelines">
              Content standards <ArrowRight size={13} />
            </Link>
          </section>

          <section className="lesson-side-card">
            <h2>Academic independence</h2>
            <p>
              Zimflix is an independent learning platform. It is not endorsed by ZIMSEC or Cambridge International, and
              no examination grade or accreditation is guaranteed.
            </p>
          </section>

          <section className="lesson-side-card" id="resources">
            <h2>Attached resources</h2>
            {resources.length > 0 ? (
              <ul className="resource-list">
                {resources.map((resource, index) => (
                  <li key={`${resource.title}-${index}`}>
                    <span>
                      <strong>{resource.title}</strong>
                      {resource.kind && <small>{resource.kind}</small>}
                      {resource.note && <small>{resource.note}</small>}
                    </span>
                    {resource.href ? (
                      <a
                        href={resource.href}
                        target={/^https?:\/\//i.test(resource.href) ? '_blank' : undefined}
                        rel={/^https?:\/\//i.test(resource.href) ? 'noopener noreferrer' : undefined}
                      >
                        Open <ArrowRight size={12} />
                      </a>
                    ) : (
                      <small>No link</small>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="app-footnote">No attached resources in this record.</p>
            )}
          </section>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="lesson-related">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Continue</span>
              <h2>Related published lessons</h2>
            </div>
            <Link className="rail-link" href="/study">
              Back to Study <ArrowRight size={13} />
            </Link>
          </div>
          <div className="lesson-related-grid">
            {related.map((item) => (
              <Link className="lesson-related-card" href={`/study/lesson/${item.slug}`} key={item.id}>
                <GraduationCap size={17} />
                <span>
                  <strong>{item.title}</strong>
                  <small>
                    {item.subject} · {item.topic}
                  </small>
                </span>
                <ArrowRight size={14} />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
