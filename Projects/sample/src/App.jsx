import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { LazyMotion } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
// import VideoTest from "./component/VideoTest";

// Layout Components
import Header from './framework/Header';
// import Preloader from './framework/Preloader';

// Common Components
import EnquiryButtons from './framework/EnquiryButtons';
import SeoManager from './seo/SeoManager';
import { BLOG_INDEX } from './data/blogIndex';

// Below-the-fold / deferred chrome — kept out of the main bundle so the
// first paint (and the homepage hero) doesn't wait on them.
const Footer = lazy(() => import('./framework/Footer'));
const ScrollToTop = lazy(() => import('./framework/ScrollToTop'));
const PopupManager = lazy(() => import('./framework/Popmng'));
// Welcome popup (IT services ad, Popmng.jsx): off for now. Set to true to show it again.
const SHOW_WELCOME_POPUP = false;
const WhatsAppWidget = lazy(() => import('./framework/WhatsAppWidget'));

// Page Components (lazy-loaded for route-level code splitting)
const HomePage = lazy(() => import('./pages/Home'));
const Contact = lazy(() => import('./pages/ContactUs'));
const About = lazy(() => import('./pages/AboutUs'));
const FlipBook = lazy(() => import('./pages/Pdfflipbook'));
// import AboutPage from './pages/AboutSection';
const Gallery = lazy(() => import('./pages/Gallery'));
const ServicesPage = lazy(() => import('./pages/Services'));
const Career = lazy(() => import('./pages/Career'));
const Product = lazy(() => import('./pages/Product'));
const NewsBlogs = lazy(() => import('./pages/NewsBlogs'));
const Design = lazy(() => import('./pages/DesignTeam'));
const IT = lazy(() => import('./pages/IT'));
const LabviewPage = lazy(() => import('./pages/Labview'));
const ERPPage = lazy(() => import('./pages/ERP'));
const HRMSPage = lazy(() => import('./pages/HRMS'));
const ClimaticTestChambers = lazy(() => import('./pages/products/Climatic-test-chambers'));
const SaltSprayChamber = lazy(() => import('./pages/products/Salt-spray-test-chambers'));
const RainTestChamber = lazy(() => import('./pages/products/Rain-test-chamber'));
const ThermalCyclicChamber = lazy(() => import('./pages/products/Thermal-cyclic-chamber'));
const VibrationTestChamber = lazy(() => import('./pages/products/Vibration-test-chamber'));
const BatteryChamber = lazy(() => import('./pages/products/Battery-chamber'));
const FlameProofHotAirOven = lazy(() => import('./pages/products/FlameProof-HotAir-Oven'));
const ThermalShock = lazy(() => import('./pages/products/ThermalShockChamber'));
const TabletopTestChamber = lazy(() => import('./pages/products/Tabletopchamber'));
const WalkInChamber = lazy(() => import('./pages/products/WalkInChamber'));
const DustChamber = lazy(() => import('./pages/products/DustChamber'));
const TensileChamber = lazy(() => import('./pages/products/TensileChamber'));
const NewReleasesPage = lazy(() => import('./pages/NewReleases'));
const NewReleaseDetail = lazy(() => import('./pages/NewReleaseDetail'));
const BlogPage = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const SitemapPage = lazy(() => import('./pages/Sitemap'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsConditions = lazy(() => import('./pages/TermsConditions'));
const NotFound = lazy(() => import('./pages/NotFound'));

// import ProductVariantDetail from './pages/products/related/Productvariantdetail';


// Full viewport height so the footer stays below the fold while a lazy page
// loads — at 70vh the footer was visible and jumped down (CLS 0.30).
// Animation engine for the `m` components (Header, EnquiryButtons), fetched
// after the main bundle instead of shipped inside it.
const loadMotionFeatures = () => import('./motionFeatures').then((r) => r.default);

const RouteFallback = () => (
  <div style={{ minHeight: '100vh' }} aria-busy="true" />
);

// Footer, scroll-to-top and the popup are never above the fold at load, and
// the Footer pulls in the full framer-motion. Mount them once the page has
// loaded and the browser is idle (or on the first scroll/tap/key), so their
// code doesn't compete with the hero for the main thread.
function useAfterLoadIdle() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const events = ['scroll', 'pointerdown', 'keydown', 'touchstart'];
    let idleId;
    let timer;
    const go = () => setReady(true);
    const schedule = () => {
      if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(go, { timeout: 2500 });
      else timer = setTimeout(go, 1200);
    };
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      events.forEach((e) => window.removeEventListener(e, go));
      window.removeEventListener('load', schedule);
      if (idleId) window.cancelIdleCallback(idleId);
      clearTimeout(timer);
    };
  }, []);
  return ready;
}

function AppContent() {
  const location = useLocation();
  const showDeferredChrome = useAfterLoadIdle();

  return (
    <LazyMotion features={loadMotionFeatures}>
        <div
          className="min-h-screen"
          style={{
            backgroundColor: 'var(--bg-primary)',
            color: 'var(--text-primary)',
            transition: 'background-color 0.3s ease, color 0.3s ease'
          }}
        >
          
          <SeoManager />
          {location.pathname !== '/' && <Header />}
          <EnquiryButtons />
          <main id="main-content">
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/about" element={<About />} />
              <Route path='/brochure' element={<FlipBook />} />
              <Route path="/products" element={<Product />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/design" element={<Design />} />
              <Route path='/it' element={<IT />} />
              <Route path="/career" element={<Career />} />
              <Route path="/news" element={<NewsBlogs />} />
              <Route path="/labview-plc" element={<LabviewPage />} />
              <Route path="/erp" element={<ERPPage />} />
              <Route path="/hrms" element={<HRMSPage />} />
              <Route path="/climatic-test-chamber" element={<ClimaticTestChambers />} />
              <Route path="/salt-spray-test-chamber" element={<SaltSprayChamber />} />
              <Route path="/rain-test-chamber" element={<RainTestChamber />} />
              <Route path="/thermal-cyclic-chamber" element={<ThermalCyclicChamber />} />
              <Route path="/vibration-test-chamber" element={<VibrationTestChamber />} />
              <Route path="/battery-test-chamber" element={<BatteryChamber />} />
              <Route path="/flame-proof-hot-air-oven" element={<FlameProofHotAirOven />} />
              <Route path="/thermal-shock-chamber" element={<ThermalShock />} />
              <Route path="/tabletop-test-chamber" element={<TabletopTestChamber />} />
              <Route path="/walk-in-chamber" element={<WalkInChamber />} />
              <Route path="/dust-chamber" element={<DustChamber />} />
              <Route path="/tensile-chamber" element={<TensileChamber />} />
              {/* New Release — listing + one "launch" template per chamber
                  (content: src/data/newReleases.js). Each chamber gets an
                  explicit route so the build prerenders its SEO head. */}
              <Route path="/new-release" element={<NewReleasesPage />} />
              <Route path="/new-release/natural-convection-test-chamber" element={<NewReleaseDetail slug="natural-convection-test-chamber" />} />
              <Route path="/new-release/insulator-test-chamber" element={<NewReleaseDetail slug="insulator-test-chamber" />} />
              <Route path="/blog" element={<BlogPage />} />
              {/* One route per article (src/data/blogIndex.js) */}
              {BLOG_INDEX.map((p) => (
                <Route key={p.slug} path={p.path} element={<BlogPost slug={p.slug} />} />
              ))}
              <Route path="/sitemap" element={<SitemapPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-and-conditions" element={<TermsConditions />} />
              <Route path="*" element={<NotFound />} />
          

           

            {/* Product detail pages — one component, data by id */}
            {/* <Route
              path="/climatic-test-chamber/:id"
              element={<ProductVariantDetail category="climatic-test-chamber" />}
            />
            <Route
              path="/salt-spray-test-chamber/:id"
              element={<ProductVariantDetail category="salt-spray-test-chamber" />}
            />
            <Route
              path="/rain-test-chamber/:id"
              element={<ProductVariantDetail category="rain-test-chamber" />}
            /> */}
            </Routes>
          </Suspense>
          </main>
          {/* <VideoTest /> */}
          {showDeferredChrome && (
            <Suspense fallback={null}>
              <Footer />
              <ScrollToTop />
              {SHOW_WELCOME_POPUP && <PopupManager />}
              {/* On every page (T08) — was Home-only. */}
              <WhatsAppWidget />
            </Suspense>
          )}
        </div>
    </LazyMotion>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
      
    </ThemeProvider>
   
  );
}

export default App;
