import { AppBar, Toolbar, Typography, Box, IconButton, Drawer, List, ListItem, ListItemButton, ListItemText, Divider } from "@mui/material";
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { getAI } from "../services/api";
import SearchIcon from "@mui/icons-material/Search";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";

export default function Navbar() {
  const [search, setSearch] = useState("");
  const [blogs, setBlogs] = useState([]);
  const [tools, setTools] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const location = useLocation();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  //  Fetch data
  useEffect(() => {
    fetch("/blogs.json")
      .then((res) => res.json())
      .then(setBlogs)
      .catch(() => setBlogs([]));

    getAI().then(setTools).catch(() => setTools([]));
  }, []);

  const results = (() => {
    const query = search.trim().toLowerCase();
    if (!query || !searchOpen) return [];
    const blogResults = blogs
      .filter((b) =>
        (b.title + " " + b.description).toLowerCase().includes(query)
      )
      .map((b) => ({
        type: "blog",
        title: b.title,
        description: b.description,
        slug: b.slug
      }));

    const toolResults = tools
      .filter((t) =>
        (t.name + " " + t.category).toLowerCase().includes(query)
      )
      .map((t) => ({
        type: "tool",
        title: t.name,
        description: t.category,
        slug: t.name
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, "")
          .replace(/\s+/g, "-")
      }));

    return [...blogResults, ...toolResults].slice(0, 8);
  })();

  function updateSearch(event) {
    setSearch(event.target.value);
    setSearchOpen(true);
  }

  function closeSearch() {
    setSearch("");
    setSearchOpen(false);
    setShowSearch(false);
  }

  //  Close dropdown on outside click
  useEffect(() => {
    const handleClick = () => setSearchOpen(false);
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        background: "rgba(9, 9, 14, 0.75)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
        boxShadow: "none"
      }}
    >
      <Toolbar sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
        
        {/* LOGO */}
        <Box component={Link} to="/" sx={{ display: "flex", alignItems: "center", gap: 1.5, flexShrink: 0, textDecoration: "none" }}>
          <img
            src="/icon.png"
            alt=""
            width="32"
            height="32"
            style={{ borderRadius: "8px", boxShadow: "0 0 15px rgba(99, 102, 241, 0.4)" }}
          />
          <Typography fontWeight="800" sx={{ fontFamily: "'Outfit', sans-serif", fontSize: "1.15rem", letterSpacing: "-0.5px", background: "linear-gradient(90deg, #fff 30%, #a5b4fc 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            AICentralStore
          </Typography>
        </Box>

        {/* DESKTOP NAV LINKS */}
        <Box
          component="nav"
          aria-label="Main navigation"
          sx={{
            display: { xs: "none", md: "flex" },
            alignItems: "center",
            gap: 4,
            ml: 2,
            mr: "auto"
          }}
        >
          {[
            { label: "Explore", path: "/" },
            { label: "Submit Tool", path: "/submit-ai" },
            { label: "Download App", path: "/download-app" },
            { label: "About", path: "/about" },
            { label: "Contact", path: "/contact" }
          ].map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Typography
                key={item.path}
                component={Link}
                to={item.path}
                aria-current={isActive ? "page" : undefined}
                sx={{
                  textDecoration: "none",
                  fontSize: "14px",
                  fontWeight: 600,
                  fontFamily: "'Outfit', sans-serif",
                  color: isActive ? "primary.light" : "text.secondary",
                  cursor: "pointer",
                  position: "relative",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    color: "primary.light"
                  },
                  "&::after": {
                    content: '""',
                    position: "absolute",
                    bottom: "-4px",
                    left: 0,
                    width: isActive ? "100%" : "0%",
                    height: "2px",
                    backgroundColor: "primary.main",
                    transition: "width 0.2s ease"
                  },
                  "&:hover::after": {
                    width: "100%"
                  }
                }}
              >
                {item.label}
              </Typography>
            );
          })}
        </Box>

        {/* DESKTOP SEARCH */}
        <Box
          role="search"
          aria-label="Site search"
          sx={{
            display: { xs: "none", md: "block" },
            position: "relative",
            width: 300,
            ml: "auto",
            minWidth: 0,
            transition: "0.3s",
          "&:hover": { borderColor: "#6366f1" },
          "&:focus-within": {
            borderColor: "#6366f1",
            boxShadow: "0 0 20px rgba(99,102,241,0.5)"
          }
          }}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => { if (e.key === "Escape") setSearchOpen(false); }}
        >
          <input
            value={search}
            onChange={updateSearch}
            onFocus={() => setSearchOpen(true)}
            aria-label="Search tools and guides"
            placeholder="Search AI tools or guides..."
            style={{
              width: "100%",
              padding: "10px 16px",
              borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.03)",
              color: "white",
              outline: "none",
              fontSize: "14px",
              fontFamily: "'Inter', sans-serif",
              transition: "all 0.3s ease"
            }}
          />

          {/* RESULTS */}
          {results.length > 0 && (
            <Box
              sx={{
                position: "absolute",
                top: "110%",
                left: 0,
                right: 0,
                background: "#111",
                borderRadius: 2,
                border: "1px solid rgba(255,255,255,0.1)",
                zIndex: 999,
                maxHeight: 300,          
                overflowY: "auto",       

                "&::-webkit-scrollbar": {
                  width: "6px"
                },
                "&::-webkit-scrollbar-thumb": {
                  background: "#444",
                  borderRadius: "10px"
                }
              }}
            >
              {results.map((r, i) => (
                <Box
                  key={i}
                  component={Link}
                  to={`/${r.type === "blog" ? "blog" : "ai"}/${r.slug}`}
                  sx={{
                    display: "block",
                    color: "inherit",
                    textDecoration: "none",
                    p: 2,
                    cursor: "pointer",
                    borderBottom: "1px solid rgba(255,255,255,0.05)",
                    "&:hover": { background: "rgba(255,255,255,0.05)" }
                  }}
                  onClick={closeSearch}
                >
                  <Typography fontWeight="bold" fontSize={13}>
                    {r.title}
                  </Typography>
                  <Typography fontSize={11} color="gray">
                    {r.type === "blog" ? "📝 Blog" : "🤖 AI Tool"} •{" "}
                    {r.description}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        {/* MOBILE SEARCH ICON & HAMBURGER MENU */}
        <Box sx={{ display: { xs: "flex", md: "none" }, alignItems: "center", gap: 1, ml: "auto" }}>
          <IconButton aria-label="Toggle site search" aria-expanded={showSearch} onClick={() => {
            setShowSearch(!showSearch);
            setSearchOpen(!showSearch);
          }}>
            <SearchIcon sx={{ color: "#aaa", "&:hover": { color: "#fff" } }} />
          </IconButton>
          <IconButton aria-label="Open navigation" aria-expanded={mobileOpen} onClick={handleDrawerToggle}>
            <MenuIcon sx={{ color: "#aaa", "&:hover": { color: "#fff" } }} />
          </IconButton>
        </Box>

        {/* MOBILE SEARCH PANEL */}
        {showSearch && (
          <Box
            role="search"
            aria-label="Site search"
            sx={{
              display: { xs: "block", md: "none" },
              position: "absolute",
              top: "64px",
              left: 0,
              width: "100%",
              p: 2,
              background: "#111",
              zIndex: 999
            }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => { if (e.key === "Escape") setShowSearch(false); }}
          >
            <input
              value={search}
              onChange={updateSearch}
              onFocus={() => setSearchOpen(true)}
              aria-label="Search tools and guides"
              placeholder="Search..."
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #333",
                background: "#000",
                color: "white"
              }}
            />

            {/* MOBILE RESULTS */}
            {results.length > 0 && (
              <Box
                sx={{
                  mt: 2,
                  maxHeight: "60vh",     
                  overflowY: "auto",

                  "&::-webkit-scrollbar": {
                    width: "6px"
                  },
                  "&::-webkit-scrollbar-thumb": {
                    background: "#444"
                  }
                }}
              >
                {results.map((r, i) => (
                  <Box
                    key={i}
                    component={Link}
                    to={`/${r.type === "blog" ? "blog" : "ai"}/${r.slug}`}
                    sx={{
                      display: "block",
                      color: "inherit",
                      textDecoration: "none",
                      p: 2,
                      cursor: "pointer",
                      borderBottom: "1px solid rgba(255,255,255,0.05)"
                    }}
                    onClick={closeSearch}
                  >
                    <Typography fontWeight="bold" fontSize={13}>
                      {r.title}
                    </Typography>
                    <Typography fontSize={11} color="gray">
                      {r.type === "blog" ? "📝 Blog" : "🤖 AI Tool"}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        )}
      </Toolbar>

      {/* MOBILE DRAWER */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        slotProps={{
          paper: {
            sx: {
              width: 280,
              background: "rgba(9, 9, 14, 0.95)",
              backdropFilter: "blur(20px)",
              borderLeft: "1px solid rgba(255, 255, 255, 0.08)",
              padding: "24px 16px",
              display: "flex",
              flexDirection: "column",
              gap: 3
            }
          }
        }}
      >
        {/* Drawer Header */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box component={Link} to="/" sx={{ display: "flex", alignItems: "center", gap: 1.5, textDecoration: "none" }} onClick={() => setMobileOpen(false)}>
            <img
              src="/icon.png"
              alt=""
              width="28"
              height="28"
              style={{ borderRadius: "8px", boxShadow: "0 0 15px rgba(99, 102, 241, 0.4)" }}
            />
            <Typography fontWeight="800" sx={{ fontFamily: "'Outfit', sans-serif", fontSize: "1.05rem", letterSpacing: "-0.5px", background: "linear-gradient(90deg, #fff 30%, #a5b4fc 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              AICentralStore
            </Typography>
          </Box>
          <IconButton aria-label="Close navigation" onClick={handleDrawerToggle} sx={{ color: "#aaa", "&:hover": { color: "#fff" } }}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.08)" }} />

        {/* Drawer Navigation Links */}
        <List sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {[
            { label: "Explore", path: "/" },
            { label: "Submit Tool", path: "/submit-ai" },
            { label: "Download App", path: "/download-app" },
            { label: "About", path: "/about" },
            { label: "Contact", path: "/contact" }
          ].map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <ListItem key={item.path} disablePadding>
                <ListItemButton
                  component={Link}
                  to={item.path}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  sx={{
                    borderRadius: "12px",
                    py: 1.5,
                    px: 2,
                    background: isActive ? "rgba(99, 102, 241, 0.1)" : "transparent",
                    border: isActive ? "1px solid rgba(99, 102, 241, 0.25)" : "1px solid transparent",
                    color: isActive ? "primary.light" : "text.secondary",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      background: "rgba(255, 255, 255, 0.04)",
                      color: "primary.light",
                      transform: "translateX(4px)"
                    }
                  }}
                >
                  <ListItemText
                    primary={
                      <Typography
                        sx={{
                          fontSize: "15px",
                          fontWeight: isActive ? 700 : 600,
                          fontFamily: "'Outfit', sans-serif",
                        }}
                      >
                        {item.label}
                      </Typography>
                    }
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Drawer>
    </AppBar>
  );
}
