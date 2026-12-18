import { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { PageRoute } from './data/gymData';
import { useSiteConfig } from './context/SiteConfigContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { EnrollModal } from './components/EnrollModal';
import { VideoTourModal } from './components/VideoTourModal';
import { LegalModal } from './components/LegalModal';
import { AdminPanel } from './components/AdminPanel';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { CoursesPage } from './pages/CoursesPage';
import { GalleryPage } from './pages/GalleryPage';
import { ContactPage } from './pages/ContactPage';

export default function App() {
  const { config } = useSiteConfig();
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [adminOpen, setAdminOpen] = useState<boolean>(() => {
    return (
      window.location.hash === '#admin' ||
      window.location.pathname.toLowerCase() === '/admin'
    );
  });
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrollCourse, setEnrollCourse] = useState<string | undefined>(undefined);
  const [tourOpen, setTourOpen] = useState(false);
  const [legalType, setLegalType] = useState<'privacy' | 'terms' | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setAdminOpen(true);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleOpenEnroll = (defaultCourse?: string) => {
    setEnrollCourse(defaultCourse);
    setEnrollOpen(true);
  };

  const openAdminPanel = () => {
    setAdminOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitAdminPanel = () => {
    setAdminOpen(false);
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (adminOpen) {
    return <AdminPanel onExitToSite={exitAdminPanel} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--fc-canvas)] text-[var(--fc-heading)]">
      <Header
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        onOpenEnroll={handleOpenEnroll}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={setCurrentPage}
            onOpenEnroll={handleOpenEnroll}
            onOpenTour={() => setTourOpen(true)}
          />
        )}
        {currentPage === 'about' && (
          <AboutPage onOpenEnroll={handleOpenEnroll} />
        )}
        {currentPage === 'courses' && (
          <CoursesPage
            onNavigate={setCurrentPage}
            onOpenEnroll={handleOpenEnroll}
          />
        )}
        {currentPage === 'gallery' && (
          <GalleryPage onOpenEnroll={() => handleOpenEnroll()} />
        )}
        {currentPage === 'contact' && (
          <ContactPage
            onOpenEnroll={() => handleOpenEnroll()}
            onOpenAdmin={openAdminPanel}
          />
        )}
      </main>

      <Footer
        onNavigate={setCurrentPage}
        onOpenLegal={(type) => setLegalType(type)}
        onOpenAdmin={openAdminPanel}
      />

      {/* Compact WhatsApp Quick Action */}
      <a
        href={`https://wa.me/${config.brand.whatsappNumber}?text=${encodeURIComponent(`Hello ${config.brand.name} (${config.brand.location})! I would like to inquire about gym membership.`)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[var(--fc-primary)] text-[var(--fc-gold)] border border-[var(--fc-gold)] shadow-lg hover:bg-[var(--fc-gold)] hover:text-[var(--fc-primary)] transition-colors text-xs font-semibold"
      >
        <MessageSquare className="w-4 h-4" />
        <span className="hidden sm:inline">WhatsApp Desk</span>
      </a>

      <EnrollModal
        isOpen={enrollOpen}
        defaultCourse={enrollCourse}
        onClose={() => setEnrollOpen(false)}
      />

      <VideoTourModal
        isOpen={tourOpen}
        onClose={() => setTourOpen(false)}
        onEnroll={() => handleOpenEnroll()}
      />

      <LegalModal
        type={legalType}
        onClose={() => setLegalType(null)}
      />
    </div>
  );
}
