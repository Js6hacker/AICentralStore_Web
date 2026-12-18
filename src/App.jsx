import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Box, CircularProgress } from "@mui/material";

import Home from "./pages/Home";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import GlowBackground from "./components/GlowBackground";
import { API_URL } from "./services/api";

const Blog = lazy(() => import("./pages/Blog"));
const Details = lazy(() => import("./pages/Details"));
const About = lazy(() => import("./pages/About"));
const PrivacyPolicy = lazy(() => import("./pages/Policy"));
const Terms = lazy(() => import("./pages/Terms"));
const Contact = lazy(() => import("./pages/Contact"));
const SubmitAI = lazy(() => import("./pages/SubmitAI"));
const DownloadApp = lazy(() => import("./pages/DownloadApp"));

function PageWrapper({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  useEffect(() => {
    fetch(`${API_URL}/api/visit`, { method: "POST", credentials: "omit", keepalive: true })
      .catch(() => {
        // Visit alerts should never interrupt browsing.
      });
  }, []);

  return (
      <BrowserRouter>
        <GlowBackground>
          <Box component="a" href="#main-content" sx={{
            position: "fixed", top: 8, left: 8, zIndex: 1400, px: 2, py: 1,
            bgcolor: "background.paper", color: "text.primary",
            transform: "translateY(-150%)",
            "&:focus": { transform: "none" }
          }}>
            Skip to content
          </Box>
          <Navbar />

          <Box component="main" id="main-content" tabIndex={-1} sx={{ flex: 1 }}>
            <Suspense fallback={
              <Box sx={{ pt: 14, pb: 8, textAlign: "center" }}>
                <CircularProgress aria-label="Loading page" />
              </Box>
            }>
              <AnimatePresence mode="wait">
                <Routes>
                  <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
                  <Route path="/ai/:slug" element={<PageWrapper><Details /></PageWrapper>} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                  <Route path="/blog/:slug" element={<Blog />} />
                  <Route path="/about" element={<PageWrapper><About /></PageWrapper>} />
                  <Route path="/privacy-policy" element={<PageWrapper><PrivacyPolicy /></PageWrapper>} />
                  <Route path="/terms" element={<PageWrapper><Terms /></PageWrapper>} />
                  <Route path="/contact" element={<PageWrapper><Contact /></PageWrapper>} />
                  <Route path="/submit-ai" element={<PageWrapper><SubmitAI /></PageWrapper>} />
                  <Route path="/download-app" element={<PageWrapper><DownloadApp /></PageWrapper>} />
                </Routes>
              </AnimatePresence>
            </Suspense>
          </Box>
          <Footer />
        </GlowBackground>
      </BrowserRouter>
  );
}
