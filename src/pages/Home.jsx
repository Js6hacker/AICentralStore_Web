import { useEffect, useState } from "react";
import { getAI } from "../services/api";
import AICard from "../components/AICard";
import SkeletonCard from "../components/SkeletonCard";
import {
  Alert,
  Box,
  Button,
  Typography,
  IconButton,
  Chip,
  Grid
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import { Link } from "react-router-dom";

const hiddenScrollbar = {
  scrollbarWidth: "none",
  "&::-webkit-scrollbar": { display: "none" }
};

export default function Home() {
  const [blogs, setBlogs] = useState([]);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    fetch("/blogs.json")
      .then((res) => res.json())
      .then(setBlogs)
      .catch(() => setBlogs([]));
  }, []);

  useEffect(() => {
    let active = true;
    getAI()
      .then((tools) => { if (active) setData(tools); })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);

  const categories = [...new Set(data.map((tool) => tool.category))];
  const query = search.trim().toLowerCase();
  const matches = data.filter((tool) =>
    (!selectedCategory || tool.category === selectedCategory) &&
    [tool.name, tool.category, tool.description].some((text) => text.toLowerCase().includes(query))
  );
  const grouped = new Map();
  for (const tool of matches) {
    if (!grouped.has(tool.category)) grouped.set(tool.category, []);
    grouped.get(tool.category).push(tool);
  }

  return (
    <Box sx={{ px: { xs: 2, md: 5 }, pb: 8, pt: 4 }}>
      
      {/* HERO */}
      <Box
        sx={{
          borderRadius: 6,
          mb: 6,
          mt: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          py: { xs: 6, md: 8 },
          px: 4,
          background: "linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(168, 85, 247, 0.06) 50%, rgba(9, 9, 14, 0) 100%)",
          border: "1px solid rgba(255, 255, 255, 0.05)",
          position: "relative",
          overflow: "hidden"
        }}
      >
        <Chip
          label="The Ultimate AI Directory of 2026"
          color="primary"
          variant="outlined"
          sx={{
            mb: 3,
            fontWeight: 600,
            letterSpacing: "0.5px",
            borderColor: "rgba(99, 102, 241, 0.3)",
            color: "primary.light",
            fontFamily: "'Outfit', sans-serif"
          }}
        />
        <Typography
          component="h1"
          variant="h2"
          fontWeight="800"
          sx={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: { xs: "2.3rem", md: "3.8rem" },
            letterSpacing: "-1.5px",
            lineHeight: 1.15,
            mb: 2,
            background: "linear-gradient(90deg, #fff 40%, #c7d2fe 70%, #818cf8 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent"
          }}
        >
          Discover the Next Gen <br /> of AI Tools 🚀
        </Typography>
        <Typography
          variant="h6"
          sx={{
            color: "text.secondary",
            maxWidth: 600,
            mb: 4,
            fontWeight: 400,
            fontSize: "1.05rem"
          }}
        >
          Explore, filter, and compare the best artificial intelligence tools to 10x your productivity.
        </Typography>

        {/* STATS BADGES */}
        {data.length > 0 && <Box
          sx={{
            display: "flex",
            gap: 5,
            flexWrap: "wrap",
            justifyContent: "center",
            mt: 2
          }}
        >
          {[
            { label: "AI Tools Index", val: data.length },
            { label: "Categories", val: categories.length }
          ].map((stat) => (
            <Box key={stat.label} sx={{ textAlign: "center" }}>
              <Typography variant="h4" fontWeight="800" color="primary.light" sx={{ fontFamily: "'Outfit', sans-serif" }}>
                {stat.val}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                {stat.label}
              </Typography>
            </Box>
          ))}
        </Box>}
      </Box>

      {/* SEARCH */}
      <Box
        role="search"
        aria-label="AI directory"
        sx={{
          mb: 4,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          background: "rgba(255, 255, 255, 0.02)",
          backdropFilter: "blur(12px)",
          borderRadius: 4,
          px: 3,
          height: 60,
          border: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow: "0 4px 30px rgba(0, 0, 0, 0.2)",
          transition: "all 0.3s ease",
          "&:hover": { borderColor: "rgba(99, 102, 241, 0.4)" },
          "&:focus-within": {
            borderColor: "#6366f1",
            boxShadow: "0 0 20px rgba(99, 102, 241, 0.2)"
          }
        }}
      >
        <SearchIcon sx={{ color: "text.secondary" }} />

        <input
          aria-label="Search AI tools"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search for tools by name, description or category..."
          style={{
            background: "transparent",
            border: "none",
            outline: "none",
            color: "white",
            width: "100%",
            fontSize: "16px",
            fontFamily: "Inter, sans-serif"
          }}
        />

        {search && (
          <IconButton aria-label="Clear search" onClick={() => setSearch("")}>
            <ClearIcon sx={{ color: "text.secondary" }} />
          </IconButton>
        )}
      </Box>

      {/* CATEGORY CHIPS */}
      {categories.length > 0 && <Box
        role="group"
        aria-label="Filter by category"
        sx={{
          display: "flex",
          gap: 1.5,
          overflowX: "auto",
          pb: 2,
          mb: 5,
          scrollBehavior: "smooth",
          ...hiddenScrollbar
        }}
      >
        <Chip
          label="All Categories"
          aria-pressed={selectedCategory === ""}
          onClick={() => setSelectedCategory("")}
          sx={{
            fontWeight: 600,
            fontSize: "13px",
            px: 1.5,
            py: 2.2,
            borderRadius: 3,
            backgroundColor: selectedCategory === "" ? "primary.main" : "rgba(255, 255, 255, 0.04)",
            border: "1px solid",
            borderColor: selectedCategory === "" ? "primary.main" : "rgba(255, 255, 255, 0.08)",
            color: selectedCategory === "" ? "#fff" : "text.secondary",
            cursor: "pointer",
            transition: "all 0.2s ease",
            "&:hover": {
              backgroundColor: selectedCategory === "" ? "primary.dark" : "rgba(255, 255, 255, 0.08)",
              borderColor: selectedCategory === "" ? "primary.dark" : "rgba(255, 255, 255, 0.15)"
            }
          }}
        />
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <Chip
              key={cat}
              label={cat}
              aria-pressed={isSelected}
              onClick={() => setSelectedCategory(cat)}
              sx={{
                fontWeight: 600,
                fontSize: "13px",
                px: 1.5,
                py: 2.2,
                borderRadius: 3,
                backgroundColor: isSelected ? "primary.main" : "rgba(255, 255, 255, 0.04)",
                border: "1px solid",
                borderColor: isSelected ? "primary.main" : "rgba(255, 255, 255, 0.08)",
                color: isSelected ? "#fff" : "text.secondary",
                cursor: "pointer",
                transition: "all 0.2s ease",
                "&:hover": {
                  backgroundColor: isSelected ? "primary.dark" : "rgba(255, 255, 255, 0.08)",
                  borderColor: isSelected ? "primary.dark" : "rgba(255, 255, 255, 0.15)"
                }
              }}
            />
          );
        })}
      </Box>}

      {/* LOADING */}
      {loading && (
        <Box role="status" aria-label="Loading AI tools" sx={{ display: "flex", gap: 3, overflowX: "auto", pb: 2, ...hiddenScrollbar }}>
          {[...Array(6)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </Box>
      )}

      {/* EMPTY */}
      {loadError && (
        <Alert severity="warning" action={<Button color="inherit" onClick={() => {
          setLoadError(false);
          setLoading(true);
          setAttempt(attempt + 1);
        }}>Retry</Button>}>
          The AI directory is temporarily unavailable.
        </Alert>
      )}

      {/* AI TOOLS CONTAINER */}
      {!loading && !loadError && (
        <Box sx={{ minHeight: "200px" }}>
          {matches.length === 0 && (
            <>
              <Typography role="status" color="text.secondary" sx={{ my: 4, textAlign: "center" }}>
                {data.length ? "No tools match your filters." : "No AI tools found"}
              </Typography>
              {(search || selectedCategory) && (
                <Button onClick={() => { setSearch(""); setSelectedCategory(""); }}>Clear filters</Button>
              )}
            </>
          )}
          {selectedCategory === "" ? (
            // Grouped Rows View
            categories.map((cat) => {
              const items = grouped.get(cat);
              if (!items) return null;

              return (
                <Box key={cat} sx={{ mb: 6 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", mb: 2.5 }}>
                    <Typography component="h2" variant="h5" fontWeight="750" sx={{ fontFamily: "Outfit, sans-serif", letterSpacing: "-0.5px" }}>
                      {cat}
                    </Typography>
                    <Button
                      size="small"
                      sx={{ p: 0, color: "primary.light", fontWeight: 600, "&:hover": { background: "transparent", textDecoration: "underline" } }}
                      aria-label={`View all ${cat} tools`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      View All ({items.length})
                    </Button>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      gap: 2.5,
                      overflowX: "auto",
                      overflowY: "hidden",
                      py: 1.5,
                      px: 0.5,
                      scrollBehavior: "smooth",
                      ...hiddenScrollbar
                    }}
                  >
                    {items.map((ai, i) => (
                      <Box key={ai.id || i} sx={{ flex: "0 0 auto", width: { xs: "min(85vw, 280px)", md: 320 } }}>
                        <AICard ai={ai} />
                      </Box>
                    ))}
                  </Box>
                </Box>
              );
            })
          ) : (
            // Single Category Grid View
            <Box sx={{ mb: 6 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
                <Typography component="h2" variant="h4" fontWeight="800" sx={{ fontFamily: "Outfit, sans-serif" }}>
                  {selectedCategory}
                </Typography>
                <Chip
                  label="Clear Filter"
                  onDelete={() => setSelectedCategory("")}
                  onClick={() => setSelectedCategory("")}
                  color="secondary"
                  variant="outlined"
                  size="small"
                />
              </Box>

              <Grid container spacing={3}>
                {matches.map((ai, i) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={ai.id || i}>
                      <AICard ai={ai} />
                    </Grid>
                  ))}
              </Grid>
            </Box>
          )}
        </Box>
      )}

      {/* BLOG SECTION (SEO BOOST) */}
      <Box sx={{ mt: 8 }}>
        <Box sx={{ borderTop: "1px solid rgba(255,255,255,0.06)", pt: 6, mb: 4 }}>
          <Typography component="h2" variant="h4" fontWeight="800" sx={{ fontFamily: "'Outfit', sans-serif" }}>
            AI Guides & Blogs 📝
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Read detailed guides, walk-throughs and tutorials to master artificial intelligence.
          </Typography>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))",
            gap: 3
          }}
        >
          {blogs.slice(0, 8).map((blog) => (
            <Box
              key={blog.slug}
              component={Link}
              to={`/blog/${blog.slug}`}
              sx={{
                p: 3.5,
                borderRadius: 4,
                background: "rgba(255,255,255,0.01)",
                color: "inherit",
                textDecoration: "none",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                border: "1px solid rgba(255,255,255,0.05)",
                "&:hover": {
                  transform: "translateY(-5px)",
                  borderColor: "rgba(99, 102, 241, 0.4)",
                  background: "rgba(99, 102, 241, 0.02)",
                  boxShadow: "0 10px 30px rgba(99, 102, 241, 0.05)"
                }
              }}
            >
              <Typography fontWeight="800" variant="h6" mb={1.5} sx={{ fontFamily: "'Outfit', sans-serif" }}>
                {blog.title}
              </Typography>

              <Typography color="text.secondary" fontSize={14} sx={{ lineHeight: 1.6 }}>
                {blog.description}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
