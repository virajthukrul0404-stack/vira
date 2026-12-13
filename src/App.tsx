import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ThemeProvider } from "@/context/ThemeContext";
import { Layout } from "@/components/layout/Layout";
import { HomePage } from "@/pages/HomePage";
import { AboutPage } from "@/pages/AboutPage";
import { WorkPage } from "@/pages/WorkPage";
import { LinksPage } from "@/pages/LinksPage";
import { BlogsPage } from "@/pages/BlogsPage";
import { UsesPage } from "@/pages/UsesPage";
import { GuestbookPage } from "@/pages/GuestbookPage";
import { ContactPages } from "@/pages/ContactPages";
import { LegalPage } from "@/pages/LegalPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/projects" element={<WorkPage />} />
        <Route path="/blogs" element={<BlogsPage />} />
        <Route path="/uses" element={<UsesPage />} />
        <Route path="/guestbook" element={<GuestbookPage />} />
        <Route path="/links" element={<LinksPage />} />
        <Route path="/book-call" element={<ContactPages mode="book-call" />} />
        <Route path="/contact" element={<ContactPages mode="contact" />} />
        <Route path="/privacy" element={<LegalPage type="privacy" />} />
        <Route path="/terms" element={<LegalPage type="terms" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Layout>
          <AnimatedRoutes />
        </Layout>
      </BrowserRouter>
    </ThemeProvider>
  );
}
