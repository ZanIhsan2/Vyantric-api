import { Building2, Mail, Phone } from 'lucide-react';
import type { CompanyProfileData, ContactItem } from '../types/api';

interface FooterProps {
  profile: CompanyProfileData | null;
  contacts: ContactItem[] | null;
}

export function Footer({ profile, contacts }: FooterProps) {
  const displayName = profile?.name || 'Vyantric';
  const contactList = contacts ?? profile?.contacts ?? [];
  const personContact = contactList.find((c) => c.type === 'person');
  const officeContact = contactList.find((c) => c.type === 'office');

  return (
    <footer className="border-t border-slate-800 bg-brand-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-brand-600 shadow-sm">
                <img
                  src="/logo.webp"
                  alt={`${displayName} logo`}
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="font-sans text-xl font-extrabold">{displayName}</span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              {profile?.tagline || 'Continuous Cybersecurity Operations, Run for You.'}{' '}
              {profile?.about}
            </p>
            {profile?.ownership_statement && (
              <p className="mt-4 rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-xs leading-relaxed text-slate-400">
                {profile.ownership_statement}
              </p>
            )}
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
              Direct Contact
            </h3>
            {personContact ? (
              <div className="mt-4 space-y-2.5 text-sm">
                <p className="font-semibold text-white">{personContact.name}</p>
                {personContact.email && (
                  <a
                    href={`mailto:${personContact.email}`}
                    className="flex items-center gap-2 text-slate-300 transition hover:text-white"
                  >
                    <Mail className="h-4 w-4 text-brand-500" />
                    {personContact.email}
                  </a>
                )}
                {personContact.phone && (
                  <a
                    href={`tel:${personContact.phone.replace(/\s+/g, '')}`}
                    className="flex items-center gap-2 text-slate-300 transition hover:text-white"
                  >
                    <Phone className="h-4 w-4 text-brand-500" />
                    {personContact.phone}
                  </a>
                )}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Contact details available when API is connected.</p>
            )}
          </div>

          <div className="lg:col-span-4">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
              Jakarta Office
            </h3>
            {officeContact ? (
              <div className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-slate-300">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                <div>
                  <p className="font-semibold text-white">{officeContact.name}</p>
                  <p className="mt-1 text-slate-400">{officeContact.address}</p>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">SCBD Jakarta office details unavailable.</p>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {displayName}. All rights reserved.</p>
          <p>ASEAN-Based Managed Security Operations · Evidence-Ready · Vendor-Agnostic</p>
        </div>
      </div>
    </footer>
  );
}