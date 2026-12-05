import { useState, useEffect, useRef, useCallback, type FormEvent } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Footer } from './Footer';
import { ThemeSwitcherPill } from './ThemeSwitcherPill';
import logo from '../assets/logo.svg';
import type { LandingData } from '../App';
import type { SchoolBranding } from '../api/schools';
import { DEFAULT_SCHOOL_BRANDING } from '../api/schools';
import { useIsMobileViewport, useWindowWidth } from '../hooks/useViewport';
import { formatIndianMobileInput } from '../utils/phone';

interface GetStartedProps {
  onGetStarted: () => void;
  isNewUser?: boolean;
  userName?: string;
  landingData: LandingData;
  schoolBranding?: SchoolBranding;
  isLandingLoading?: boolean;
  onSubmitQuery: (query: { name: string; email: string; phone: string; courseId: string; message?: string }) => void;
}

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Multi-School Ready',
    desc: 'Dedicated portals and isolated records for every school campus.',
  },
  {
    icon: Layers,
    title: 'Smart Assessments',
    desc: 'Digital tests, daily practice, and instant academic insights.',
  },
  {
    icon: Users,
    title: 'Unified Campus',
    desc: 'Seamless connection across students, teachers, and administration.',
  },
];

export function BrandCapsuleMark() {
  return (
    <img src={logo} alt="EduX Logo" className="h-9 w-9 shrink-0 rounded-xl object-contain shadow-sm" />
  );
}

const SKYLINE_COLUMNS = [
  { type: 'arch', height: '42%' },
  { type: 'dot-arch', dot: true, height: '40%' },
  { type: 'pill-float', height: '74%', bottom: '10%' },
  { type: 'arch', height: '74%' },
  { type: 'arch', height: '92%' },
  { type: 'arch', height: '76%' },
  { type: 'pill-top', height: '56%' },
  { type: 'arch', height: '66%' },
  { type: 'arch', height: '44%' },
] as const;

export function GetStarted({
  onGetStarted,
  isNewUser,
  userName,
  landingData,
  schoolBranding = DEFAULT_SCHOOL_BRANDING,
  isLandingLoading = false,
  onSubmitQuery,
}: GetStartedProps) {
  const [currentAchiever, setCurrentAchiever] = useState(0);
  const [activeVisionIndex, setActiveVisionIndex] = useState(0);
  const [currentFaculty, setCurrentFaculty] = useState(0);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const visionScrollRef = useRef<HTMLDivElement>(null);
  const inquiryRef = useRef<HTMLElement>(null);
  const isMobile = useIsMobileViewport();
  const viewportWidth = useWindowWidth();

  const brandName = schoolBranding?.name || 'EduX';
  const brandTagline = schoolBranding?.tagline || 'With empowering academic programs designed for modern schools';

  const handleVisionScroll = useCallback(() => {
    const el = visionScrollRef.current;
    if (!el || !el.clientWidth) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    setActiveVisionIndex(idx);
  }, []);

  useEffect(() => {
    const el = visionScrollRef.current;
    if (!el || !isMobile) return;
    el.addEventListener('scroll', handleVisionScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleVisionScroll);
  }, [isMobile, handleVisionScroll]);

  const getItemsPerView = (section: 'faculty' | 'achievers') => {
    if (viewportWidth < 640) return 1;
    if (viewportWidth < 1024) return 2;
    return section === 'faculty' ? 4 : 3;
  };

  const [facultyItemsPerView, setFacultyItemsPerView] = useState(() => getItemsPerView('faculty'));
  const [achieversItemsPerView, setAchieversItemsPerView] = useState(() => getItemsPerView('achievers'));

  useEffect(() => {
    setFacultyItemsPerView(getItemsPerView('faculty'));
    setAchieversItemsPerView(getItemsPerView('achievers'));
  }, [viewportWidth]);

  useEffect(() => {
    document.documentElement.classList.add('landing-scrollbar-hidden');
    document.body.classList.add('landing-scrollbar-hidden');
    return () => {
      document.documentElement.classList.remove('landing-scrollbar-hidden');
      document.body.classList.remove('landing-scrollbar-hidden');
    };
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: formatIndianMobileInput(''),
    courseId: '',
    message: '',
  });

  const { faculty, achievers, courses } = landingData;
  const shouldPaginateAchievers = achievers.length > achieversItemsPerView;
  const shouldPaginateFaculty = faculty.length > facultyItemsPerView;

  const nextAchiever = () => {
    const limit = Math.max(1, achievers.length - achieversItemsPerView + 1);
    setCurrentAchiever((prev) => (prev + 1) % limit);
  };

  const prevAchiever = () => {
    const limit = Math.max(1, achievers.length - achieversItemsPerView + 1);
    setCurrentAchiever((prev) => (prev - 1 + limit) % limit);
  };

  const nextFaculty = () => {
    const limit = Math.max(1, faculty.length - facultyItemsPerView + 1);
    setCurrentFaculty((prev) => (prev + 1) % limit);
  };

  const prevFaculty = () => {
    const limit = Math.max(1, faculty.length - facultyItemsPerView + 1);
    setCurrentFaculty((prev) => (prev - 1 + limit) % limit);
  };

  useEffect(() => {
    if (!shouldPaginateAchievers) return;
    const timer = setInterval(() => {
      setCurrentAchiever((prev) => (prev + 1) % Math.max(1, achievers.length - achieversItemsPerView + 1));
    }, 3600);
    return () => clearInterval(timer);
  }, [achievers.length, achieversItemsPerView, shouldPaginateAchievers]);

  useEffect(() => {
    if (!shouldPaginateFaculty) return;
    const timer = setInterval(() => {
      setCurrentFaculty((prev) => (prev + 1) % Math.max(1, faculty.length - facultyItemsPerView + 1));
    }, 4200);
    return () => clearInterval(timer);
  }, [faculty.length, facultyItemsPerView, shouldPaginateFaculty]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitQuery(formData);
    setSubmittedNotice(true);
    setFormData({ name: '', email: '', phone: formatIndianMobileInput(''), courseId: '', message: '' });
    setTimeout(() => setSubmittedNotice(false), 5000);
  };

  const scrollToInquiry = () => {
    inquiryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="footer-reveal-page flex min-h-screen flex-col overflow-x-clip" style={{ background: 'var(--app-bg)' }}>
      {/* Welcome Banner for newly registered user */}
      {isNewUser && userName && (
        <div className="px-4 pt-3">
          <div className="clay-card school-container flex flex-wrap items-center justify-between gap-4 px-5 py-3">
            <div className="flex items-center gap-3">
              <Award className="h-6 w-6 shrink-0" style={{ color: 'var(--brand-accent)' }} />
              <div className="text-left">
                <h3 className="text-sm font-bold sm:text-base">Welcome to {brandName}, {userName}!</h3>
                <p className="text-xs opacity-75">Your school account is active and ready.</p>
              </div>
            </div>
            <button onClick={onGetStarted} className="ref-pill-btn-solid">
              Go to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Minimalist Clean Header matching Reference */}
      <header className="ref-navbar">
        <div className="ref-navbar-inner">
          <div className="ref-header-brand">
            {schoolBranding?.logoUrl ? (
              <img src={schoolBranding.logoUrl} alt={`${brandName} Logo`} className="h-9 w-9 shrink-0 rounded-xl object-contain" />
            ) : (
              <BrandCapsuleMark />
            )}
            <div className="min-w-0 text-left leading-tight">
              <div className="whitespace-nowrap text-base font-bold tracking-tight sm:text-lg" style={{ color: 'var(--theme-text-primary)' }}>
                {brandName}
              </div>
              <div className="hidden truncate text-xs opacity-70 sm:block">
                school platform
              </div>
            </div>
          </div>

          <div className="ref-header-right">
            <nav className="school-nav">
              <a href="#vision" className="opacity-80 transition hover:opacity-100">About</a>
              <a href="#programs" className="opacity-80 transition hover:opacity-100">Programs</a>
              <a href="#faculty" className="opacity-80 transition hover:opacity-100">Faculty</a>
              <a href="#achievers" className="opacity-80 transition hover:opacity-100">Achievers</a>
            </nav>

            <div className="ref-header-controls">
              <ThemeSwitcherPill compact={true} />
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={onGetStarted}
                className="ref-pill-btn-solid whitespace-nowrap"
              >
                <span className="sm:hidden">Login</span>
                <span className="hidden sm:inline">Portal Login</span>
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      <main className="footer-reveal-main relative flex-1">
        {/* Clean Editorial Hero + Rising Geometric Capsule Illustration */}
        <section className="ref-hero-wrap">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-4xl"
          >
            <h1 className="ref-hero-title">
              <span style={{ color: 'var(--brand-accent)' }}>Learn</span> to shape the{' '}
              <span style={{ color: 'var(--brand-accent)' }}>future.</span>
            </h1>

            <p className="ref-hero-subtitle">
              {brandTagline} — built by {brandName} for connected classrooms, assessments, and campus clarity.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={scrollToInquiry}
                className="ref-pill-btn-outline"
              >
                Learn More
              </motion.button>
            </div>
          </motion.div>

          {/* Animated Rising Emerald Capsule & Circle Skyline */}
          <div className="ref-skyline" aria-hidden="true">
            {SKYLINE_COLUMNS.map((col, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08 + idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="ref-capsule-col"
              >
                {col.type === 'dot-arch' && (
                  <>
                    <div className="ref-capsule-dot" />
                    <div className="ref-capsule-shape" style={{ height: col.height }} />
                  </>
                )}
                {col.type === 'pill-float' && (
                  <div
                    className="ref-capsule-pill"
                    style={{ height: col.height, marginBottom: col.bottom }}
                  />
                )}
                {col.type === 'pill-top' && (
                  <>
                    <div className="ref-capsule-pill" style={{ height: col.height }} />
                    <div className="ref-capsule-shape" style={{ height: '24%' }} />
                  </>
                )}
                {col.type === 'arch' && (
                  <div className="ref-capsule-shape" style={{ height: col.height }} />
                )}
              </motion.div>
            ))}
          </div>
        </section>

        {/* Platform Highlights Strip (Subtle Claymorphic Cards) */}
        <section className="school-section">
          <div className="school-container">
            <div className="school-cards-grid-3">
              {HIGHLIGHTS.map((item, idx) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.07 }}
                  className="clay-card clay-card-interactive school-feature-tile"
                >
                  <div
                    className="clay-pill school-feature-icon"
                    style={{ color: 'var(--brand-primary)' }}
                  >
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed opacity-75">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Leadership & Vision Section */}
        <section id="vision" className="school-section">
          <div className="school-container-narrow">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-8 text-center"
            >
              <h2 className="text-2xl font-extrabold sm:text-4xl">
                Our <span style={{ color: 'var(--brand-accent)' }}>Vision</span>
              </h2>
              <p className="mt-2 text-sm opacity-75 sm:text-base">
                Leadership committed to academic excellence and student growth
              </p>
            </motion.div>

            {isLandingLoading ? (
              <div className="clay-card school-vision-card animate-pulse p-6">
                <div className="h-36 w-full rounded-2xl bg-slate-200/70 sm:h-56 sm:w-56" />
                <div className="flex-1 space-y-3 p-4">
                  <div className="h-4 w-5/6 rounded bg-slate-200/70" />
                  <div className="h-4 w-4/6 rounded bg-slate-200/70" />
                  <div className="h-4 w-3/4 rounded bg-slate-200/70" />
                </div>
              </div>
            ) : landingData.visions && landingData.visions.length > 0 ? (
              <div>
                <div
                  ref={isMobile ? visionScrollRef : undefined}
                  className={isMobile ? 'vision-mobile-scroll' : 'overflow-hidden p-2'}
                >
                  <div
                    className={isMobile ? 'vision-mobile-track' : 'flex transition-transform duration-500 ease-out'}
                    style={isMobile ? undefined : { transform: `translateX(-${activeVisionIndex * 100}%)` }}
                  >
                    {landingData.visions.map((vision) => (
                      <div key={vision.id} className={isMobile ? 'vision-mobile-slide px-2' : 'w-full flex-shrink-0 px-2'}>
                        <div className="clay-card school-vision-card">
                          <div className="school-vision-aside">
                            <div className="school-vision-avatar">
                              <img
                                src={vision.image}
                                alt={vision.name}
                                className="h-full w-full object-cover object-top"
                              />
                            </div>
                            <div className="text-center">
                              <h3 className="text-sm font-bold sm:text-base">{vision.name}</h3>
                              <p className="mt-0.5 text-xs font-semibold opacity-75">{vision.designation}</p>
                            </div>
                          </div>

                          <div className="school-vision-quote">
                            <blockquote className="font-serif text-sm italic leading-relaxed opacity-90 sm:text-lg">
                              “{vision.vision}”
                            </blockquote>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {landingData.visions.length > 1 && (
                  <div className="mt-6 flex items-center justify-center gap-3">
                    {!isMobile && (
                      <button
                        type="button"
                        onClick={() => setActiveVisionIndex((prev) => (prev === 0 ? landingData.visions.length - 1 : prev - 1))}
                        aria-label="Previous vision"
                        className="clay-pill flex h-9 w-9 items-center justify-center transition hover:scale-105"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                    )}

                    <div className="flex items-center gap-2">
                      {landingData.visions.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          aria-label={`Vision ${idx + 1}`}
                          onClick={() => {
                            setActiveVisionIndex(idx);
                            if (isMobile && visionScrollRef.current) {
                              visionScrollRef.current.scrollTo({ left: idx * visionScrollRef.current.clientWidth, behavior: 'smooth' });
                            }
                          }}
                          className="h-2.5 rounded-full transition-all"
                          style={{
                            width: activeVisionIndex === idx ? '2rem' : '0.625rem',
                            background: activeVisionIndex === idx ? 'var(--brand-accent)' : 'rgba(148,163,184,0.45)',
                          }}
                        />
                      ))}
                    </div>

                    {!isMobile && (
                      <button
                        type="button"
                        onClick={() => setActiveVisionIndex((prev) => (prev === landingData.visions.length - 1 ? 0 : prev + 1))}
                        aria-label="Next vision"
                        className="clay-pill flex h-9 w-9 items-center justify-center transition hover:scale-105"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="clay-card p-8 text-center">
                <p className="text-sm italic opacity-70">No leadership vision entries added yet.</p>
              </div>
            )}
          </div>
        </section>

        {/* Programs / Admissions Open */}
        <section id="programs" className="school-section">
          <div className="school-container">
            <div className="clay-card-tinted school-hero-card">
              <div className="mb-8 text-center">
                <h2 className="text-2xl font-extrabold sm:text-4xl">
                  Admissions <span style={{ color: 'var(--brand-accent)' }}>Open</span>
                </h2>
                <p className="mt-2 text-xs opacity-75 sm:text-base">
                  Structured classes, dedicated faculty mentorship &amp; continuous progress tracking
                </p>
              </div>

              <div className="school-programs-grid">
                {isLandingLoading
                  ? Array.from({ length: 4 }).map((_, idx) => (
                      <div key={`course-skeleton-${idx}`} className="clay-card school-program-tile animate-pulse" />
                    ))
                  : courses.map((course, idx) => (
                      <motion.div
                        key={course.id || idx}
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: idx * 0.05 }}
                        className="clay-card clay-card-interactive school-program-tile"
                      >
                        <div className="clay-pill flex h-12 w-12 shrink-0 items-center justify-center" style={{ color: 'var(--brand-primary)' }}>
                          <BookOpen className="h-5 w-5" />
                        </div>
                        <h3 className="text-base font-bold leading-snug sm:text-lg">{course.name}</h3>
                      </motion.div>
                    ))}
              </div>
            </div>
          </div>
        </section>

        {/* Expert Faculty */}
        <section id="faculty" className="school-section">
          <div className="school-container">
            <div className="mb-8 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
              <div>
                <h2 className="text-2xl font-extrabold sm:text-4xl">
                  Our <span style={{ color: 'var(--brand-accent)' }}>Faculty</span>
                </h2>
                <p className="mt-1 text-xs opacity-75 sm:text-base">Dedicated educators guiding every student</p>
              </div>

              {shouldPaginateFaculty && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prevFaculty}
                    aria-label="Previous faculty"
                    className="clay-pill flex h-10 w-10 items-center justify-center transition hover:scale-105"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextFaculty}
                    aria-label="Next faculty"
                    className="clay-pill flex h-10 w-10 items-center justify-center transition hover:scale-105"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>

            {isLandingLoading ? (
              <div className="school-cards-grid-4">
                {Array.from({ length: Math.max(2, facultyItemsPerView) }).map((_, idx) => (
                  <div key={`faculty-skeleton-${idx}`} className="clay-card h-72 animate-pulse" />
                ))}
              </div>
            ) : faculty.length > 0 ? (
              !shouldPaginateFaculty ? (
                <div className="school-cards-grid-4">
                  {faculty.map((member, idx) => (
                    <div key={`${member.name}-${idx}`} className="clay-card clay-card-interactive school-person-card">
                      <div className="school-person-photo">
                        <img src={member.image} alt={member.name} className="h-full w-full object-cover object-top" />
                      </div>
                      <div className="school-person-body">
                        <h3 className="text-base font-bold sm:text-lg">{member.name}</h3>
                        <p className="text-xs font-semibold sm:text-sm" style={{ color: 'var(--brand-accent)' }}>{member.subject}</p>
                        <p className="text-xs opacity-75">{member.designation}</p>
                        <div className="mt-auto flex items-center gap-2 pt-3 text-xs font-medium opacity-80">
                          <Award className="h-4 w-4 shrink-0" style={{ color: 'var(--brand-accent)' }} />
                          <span className="truncate">{member.experience}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="overflow-hidden p-3">
                  <div
                    className="flex transition-transform duration-500 ease-out"
                    style={{
                      width: `${(faculty.length / facultyItemsPerView) * 100}%`,
                      transform: `translateX(-${currentFaculty * (100 / faculty.length)}%)`,
                    }}
                  >
                    {faculty.map((member, idx) => (
                      <div
                        key={`${member.name}-${idx}`}
                        className="px-3"
                        style={{ width: `${100 / faculty.length}%` }}
                      >
                        <div className="clay-card clay-card-interactive school-person-card">
                          <div className="school-person-photo">
                            <img src={member.image} alt={member.name} className="h-full w-full object-cover object-top" />
                          </div>
                          <div className="school-person-body">
                            <h3 className="text-base font-bold sm:text-lg">{member.name}</h3>
                            <p className="text-xs font-semibold sm:text-sm" style={{ color: 'var(--brand-accent)' }}>{member.subject}</p>
                            <p className="text-xs opacity-75">{member.designation}</p>
                            <div className="mt-auto flex items-center gap-2 pt-3 text-xs font-medium opacity-80">
                              <Award className="h-4 w-4 shrink-0" style={{ color: 'var(--brand-accent)' }} />
                              <span className="truncate">{member.experience}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            ) : (
              <div className="clay-card p-8 text-center">
                <p className="text-sm italic opacity-70">Faculty profiles will appear here once added by the school admin.</p>
              </div>
            )}
          </div>
        </section>

        {/* Achievers Showcase */}
        <section id="achievers" className="school-section">
          <div className="school-container">
            <div className="mb-8 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
              <div>
                <h2 className="text-2xl font-extrabold sm:text-4xl">
                  Student <span style={{ color: 'var(--brand-accent)' }}>Achievers</span>
                </h2>
                <p className="mt-1 text-xs opacity-75 sm:text-base">Celebrating academic excellence &amp; milestones</p>
              </div>

              {shouldPaginateAchievers && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prevAchiever}
                    aria-label="Previous achiever"
                    className="clay-pill flex h-10 w-10 items-center justify-center transition hover:scale-105"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextAchiever}
                    aria-label="Next achiever"
                    className="clay-pill flex h-10 w-10 items-center justify-center transition hover:scale-105"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>

            {isLandingLoading ? (
              <div className="school-cards-grid-3">
                {Array.from({ length: Math.max(2, achieversItemsPerView) }).map((_, idx) => (
                  <div key={`achiever-skeleton-${idx}`} className="clay-card h-72 animate-pulse" />
                ))}
              </div>
            ) : achievers.length > 0 ? (
              !shouldPaginateAchievers ? (
                <div className="school-cards-grid-3">
                  {achievers.map((achiever, idx) => (
                    <div key={`${achiever.name}-${idx}`} className="clay-card clay-card-interactive school-person-card">
                      <div className="school-person-photo">
                        <img src={achiever.image} alt={achiever.name} className="h-full w-full object-cover object-top" />
                      </div>
                      <div className="school-person-body">
                        <h3 className="text-base font-bold sm:text-lg">{achiever.name}</h3>
                        <p className="text-xs font-semibold sm:text-sm" style={{ color: 'var(--brand-accent)' }}>{achiever.achievement}</p>
                        {achiever.year?.trim() ? (
                          <div className="mt-auto flex items-center gap-2 pt-3 text-xs font-semibold opacity-75">
                            <Calendar className="h-4 w-4 shrink-0" />
                            <span>Batch / Year: {achiever.year}</span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="overflow-hidden p-3">
                  <div
                    className="flex transition-transform duration-500 ease-out"
                    style={{
                      width: `${(achievers.length / achieversItemsPerView) * 100}%`,
                      transform: `translateX(-${currentAchiever * (100 / achievers.length)}%)`,
                    }}
                  >
                    {achievers.map((achiever, idx) => (
                      <div
                        key={`${achiever.name}-${idx}`}
                        className="px-3"
                        style={{ width: `${100 / achievers.length}%` }}
                      >
                        <div className="clay-card clay-card-interactive school-person-card">
                          <div className="school-person-photo">
                            <img src={achiever.image} alt={achiever.name} className="h-full w-full object-cover object-top" />
                          </div>
                          <div className="school-person-body">
                            <h3 className="text-base font-bold sm:text-lg">{achiever.name}</h3>
                            <p className="text-xs font-semibold sm:text-sm" style={{ color: 'var(--brand-accent)' }}>{achiever.achievement}</p>
                            {achiever.year?.trim() ? (
                              <div className="mt-auto flex items-center gap-2 pt-3 text-xs font-semibold opacity-75">
                                <Calendar className="h-4 w-4 shrink-0" />
                                <span>Batch / Year: {achiever.year}</span>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            ) : (
              <div className="clay-card p-8 text-center">
                <p className="text-sm italic opacity-70">No achievers added yet.</p>
              </div>
            )}
          </div>
        </section>

        {/* Admission Inquiry Form */}
        <section ref={inquiryRef} id="inquiry" className="school-section pb-16">
          <div className="school-container-narrow">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="clay-card-tinted school-hero-card"
            >
              <div className="mb-6 text-center">
                <h2 className="text-2xl font-extrabold sm:text-4xl">
                  Get in <span style={{ color: 'var(--brand-accent)' }}>Touch</span>
                </h2>
                <p className="mt-2 text-xs opacity-75 sm:text-base">
                  Share your details and our admissions office will reach out shortly
                </p>
              </div>

              {submittedNotice && (
                <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-emerald-400/50 bg-emerald-500/12 px-4 py-3 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>Thank you! Your enquiry has been registered. Our admissions desk will contact you soon.</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="school-form-grid">
                  <div className="text-left">
                    <label className="mb-1.5 block text-xs font-bold sm:text-sm">Student / Parent Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="clay-input clay-input-field"
                      placeholder="Enter full name"
                    />
                  </div>

                  <div className="text-left">
                    <label className="mb-1.5 block text-xs font-bold sm:text-sm">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="clay-input clay-input-field"
                      placeholder="name@example.com"
                    />
                  </div>

                  <div className="text-left">
                    <label className="mb-1.5 block text-xs font-bold sm:text-sm">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: formatIndianMobileInput(e.target.value) })}
                      className="clay-input clay-input-field"
                      placeholder="+91 98765 43210"
                    />
                  </div>

                  <div className="text-left">
                    <label className="mb-1.5 block text-xs font-bold sm:text-sm">Program / Class Interested In *</label>
                    <select
                      required
                      value={formData.courseId}
                      onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                      className="clay-input clay-input-field"
                    >
                      <option value="">Select a class or program</option>
                      {courses.map((course) => (
                        <option key={course.id} value={course.id}>{course.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="text-left">
                  <label className="mb-1.5 block text-xs font-bold sm:text-sm">Message (Optional)</label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={isMobile ? 3 : 4}
                    className="clay-input clay-input-field"
                    placeholder="Questions about admissions, grade level, or campus tour..."
                  />
                </div>

                <button
                  type="submit"
                  className="ref-pill-btn-solid inline-flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold sm:text-base"
                >
                  <Send className="h-4 w-4 shrink-0" />
                  <span>Submit Enquiry</span>
                </button>
              </form>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer schoolBranding={schoolBranding} />
    </div>
  );
}
