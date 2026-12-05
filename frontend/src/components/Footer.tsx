import { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  ChevronDown,
  ChevronUp,
  GraduationCap,
} from 'lucide-react';
import { motion } from 'motion/react';
import logo from '../assets/logo.svg';
import { DEFAULT_SCHOOL_BRANDING, type SchoolBranding } from '../api/schools';
import { useIsMobileViewport } from '../hooks/useViewport';

interface FooterProps {
  schoolBranding?: SchoolBranding;
}

const defaultPrograms = [
  'Primary & Middle School',
  'Secondary (Classes IX - X)',
  'Senior Secondary (Science & Commerce)',
  'Olympiad & Foundation',
];

export function Footer({ schoolBranding = DEFAULT_SCHOOL_BRANDING }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const [showMoreInfo, setShowMoreInfo] = useState(false);
  const isMobile = useIsMobileViewport();

  const brandName = schoolBranding?.name || 'EduX';
  const tagline = schoolBranding?.tagline || 'Modern School Management & Academic Excellence Platform';
  const contact = schoolBranding?.contact || DEFAULT_SCHOOL_BRANDING.contact;

  return (
    <footer
      className="mt-auto overflow-hidden text-white"
      style={{ background: 'linear-gradient(155deg, #0b3527 0%, #114b38 52%, #07261c 100%)' }}
    >
      {isMobile ? (
        <div className="px-5 py-8 text-center">
          <div className="mx-auto flex max-w-xs flex-col items-center">
            <div className="flex items-center justify-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 p-1.5">
                <img src={schoolBranding?.logoUrl || logo} alt={`${brandName} Logo`} className="h-full w-full object-contain" />
              </div>
              <h3 className="text-xl font-bold tracking-wide text-white">{brandName}</h3>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-300">{tagline}</p>
          </div>

          <div className="mt-5 space-y-2.5 text-xs text-slate-300">
            <div className="flex items-center justify-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-indigo-300" />
              <span>{contact.address}</span>
            </div>
            <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className="flex items-center justify-center gap-2 hover:text-white">
              <Phone className="h-4 w-4 shrink-0 text-teal-300" />
              <span>{contact.phone}</span>
            </a>
            <a href={`mailto:${contact.email}`} className="flex items-center justify-center gap-2 hover:text-white">
              <Mail className="h-4 w-4 shrink-0 text-amber-300" />
              <span>{contact.email}</span>
            </a>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={() => setShowMoreInfo((v) => !v)}
              aria-expanded={showMoreInfo}
              className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
            >
              <span>{showMoreInfo ? 'Hide Programs' : 'Academic Programs'}</span>
              {showMoreInfo ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>

          {showMoreInfo && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 border-t border-white/10 pt-4 text-left"
            >
              <ul className="space-y-2 text-xs text-slate-300">
                {defaultPrograms.map((program) => (
                  <li key={program} className="flex items-center gap-2">
                    <GraduationCap className="h-3.5 w-3.5 shrink-0 text-indigo-300" />
                    <span>{program}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          <div className="mt-6 border-t border-white/10 pt-4 text-xs text-slate-400">
            <p>© {currentYear} {brandName}. All rights reserved.</p>
            <div className="mt-2 flex items-center justify-center gap-4">
              <a href="/privacy-policy" className="hover:text-white">Privacy Policy</a>
              <a href="/terms-and-conditions" className="hover:text-white">Terms</a>
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl px-6 py-12">
          <div className="school-footer-grid text-left">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 p-2">
                  <img src={schoolBranding?.logoUrl || logo} alt={`${brandName} Logo`} className="h-full w-full object-contain" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{brandName}</h3>
                  <p className="text-xs text-indigo-200">{schoolBranding?.boardType || 'Academic Portal'}</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-300">{tagline}</p>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-indigo-200">Programs</h4>
              <ul className="space-y-2 text-sm text-slate-300">
                {defaultPrograms.map((program) => (
                  <li key={program} className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 shrink-0 text-indigo-300" />
                    <span>{program}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-indigo-200">Campus Desk</h4>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" />
                  <span>{contact.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-teal-300" />
                  <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className="hover:text-white">
                    {contact.phone}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-amber-300" />
                  <a href={`mailto:${contact.email}`} className="hover:text-white">
                    {contact.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-slate-400 md:flex-row">
            <p>© {currentYear} {brandName}. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <a href="/privacy-policy" className="hover:text-white">Privacy Policy</a>
              <a href="/terms-and-conditions" className="hover:text-white">Terms</a>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
