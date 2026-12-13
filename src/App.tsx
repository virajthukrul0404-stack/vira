import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ThemeProvider } from "@/context/ThemeContext";
import { Layout } from "@/components/layout/Layout";
import { HomePage } from "@/pages/HomePage";
import { PlaceholderRoute } from "@/pages/PlaceholderRoute";

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/about"
          element={
            <PlaceholderRoute
              title="ABOUT ME"
              subtitle="GET TO KNOW MORE ABOUT WHO I AM"
              gateNote="Full About page will be built in Gate 4."
            />
          }
        />
        <Route
          path="/projects"
          element={
            <PlaceholderRoute
              title="MY WORKS"
              subtitle="CRAFTING DIGITAL EXPERIENCES"
              gateNote="Full Work page will be built in Gate 4."
            />
          }
        />
        <Route
          path="/blogs"
          element={
            <PlaceholderRoute
              title="BLOGS"
              subtitle="THOUGHTS & ENGINEERING NOTES"
              gateNote="Full Blogs page will be built in Gate 4."
            />
          }
        />
        <Route
          path="/links"
          element={
            <PlaceholderRoute
              title="LINKS"
              subtitle="DIGITAL PRESENCE"
              gateNote="Full Links page will be built in Gate 4."
            />
          }
        />
        <Route
          path="/uses"
          element={
            <PlaceholderRoute
              title="USES"
              subtitle="TOOLS & WORKFLOW"
              gateNote="Full Uses page will be built in Gate 4."
            />
          }
        />
        <Route
          path="/guestbook"
          element={
            <PlaceholderRoute
              title="GUESTBOOK"
              subtitle="LEAVE YOUR SIGNATURE"
              gateNote="Full Guestbook page will be built in Gate 4."
            />
          }
        />
        <Route
          path="/book-call"
          element={
            <PlaceholderRoute
              title="BOOK A CALL"
              subtitle="LET'S CONNECT"
              gateNote="Full Book a Call page will be built in Gate 4."
            />
          }
        />
        <Route
          path="/contact"
          element={
            <PlaceholderRoute
              title="CONTACT"
              subtitle="GET IN TOUCH"
              gateNote="Full Contact page will be built in Gate 4."
            />
          }
        />
        <Route
          path="/privacy"
          element={
            <PlaceholderRoute
              title="PRIVACY POLICY"
              subtitle="LEGAL NOTICE"
              gateNote="Full Privacy page will be built in Gate 4."
            />
          }
        />
        <Route
          path="/terms"
          element={
            <PlaceholderRoute
              title="TERMS"
              subtitle="LEGAL NOTICE"
              gateNote="Full Terms page will be built in Gate 4."
            />
          }
        />
        <Route
          path="*"
          element={
            <PlaceholderRoute
              title="404"
              subtitle="PAGE NOT FOUND"
              gateNote="This route does not exist."
            />
          }
        />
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
