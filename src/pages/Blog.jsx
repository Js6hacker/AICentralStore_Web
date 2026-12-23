import { Link, useParams, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent
} from "@mui/material";
import { Helmet } from "react-helmet-async";

const siteUrl = "https://www.aicentralstore.com/";

export default function Blog() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [blogs, setBlogs] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [visibleCount, setVisibleCount] = useState(3);
  const blog = blogs?.find((entry) => entry.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  //  Fetch blogs
  useEffect(() => {
    const controller = new AbortController();
    fetch("/blogs.json", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Could not load guides");
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Invalid guides response");
        setBlogs(data);
      })
      .catch(() => { if (!controller.signal.aborted) setLoadError(true); });
    return () => controller.abort();
  }, []);

  //  Redirect if not found
  useEffect(() => {
    if (blogs && !blog) navigate("/", { replace: true });
  }, [blog, blogs, navigate]);

  //  Infinite scroll
  useEffect(() => {
    function handleScroll() {
      if (
        window.innerHeight + window.scrollY >=
        document.body.offsetHeight - 200
      ) {
        setVisibleCount((prev) => prev + 2);
      }
    }

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  //  Extract headings
  const headings = useMemo(() => {
    if (!blog) return [];
    return blog.content
      .split("\n")
      .filter((l) => l.startsWith("## "))
      .map((l) => l.replace("## ", ""));
  }, [blog]);

  // Related blogs
  const related = useMemo(() => {
    return blogs?.filter((b) => b.slug !== slug).slice(0, 3) ?? [];
  }, [blogs, slug]);

  //  AI internal links
  const aiLinks = {
    ChatGPT: "/ai/chatgpt",
    Gemini: "/ai/gemini",
    Claude: "/ai/claude",
    Midjourney: "/ai/midjourney"
  };

  function linkify(text) {
    return text.split(/\b(ChatGPT|Gemini|Claude|Midjourney)\b/g).map((part, i) =>
      i % 2 ? (
        <a key={i} href={aiLinks[part]} style={{ color: "#818cf8", fontWeight: 500 }}>
          {part}
        </a>
      ) : part
    );
  }

  //  Extract FAQs
  function extractFAQs(content) {
    const lines = content.split("\n");
    const faqs = [];
    let q = null;

    lines.forEach((line) => {
      if (line.includes("?")) q = line;
      else if (q && line.trim()) {
        faqs.push({
          "@type": "Question",
          name: q,
          acceptedAnswer: {
            "@type": "Answer",
            text: line
          }
        });
        q = null;
      }
    });

    return faqs.slice(0, 5);
  }

  if (loadError) {
    return <Container sx={{ pt: 14, pb: 8 }}><Typography role="status">This guide is temporarily unavailable.</Typography></Container>;
  }
  if (!blog) return null;

  return (
    <Container maxWidth="lg" sx={{ pt: 10, pb: 6 }}>
      <Helmet>
        <title>{blog.title}</title>
        <meta name="description" content={blog.description} />
        <meta property="og:image" content={`/blog-images/${blog.slug}.jpg`} />


        {/* FAQ Schema */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: extractFAQs(blog.content)
          })}
        </script>

        {/* Breadcrumb Schema */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
              {
                "@type": "ListItem",
                position: 2,
                name: blog.title,
                item: new URL(`blog/${encodeURIComponent(blog.slug)}`, siteUrl).href
              }
            ]
          })}
        </script>
      </Helmet>

      <Grid container spacing={4} maxWidth="lg"
          sx={{
            overflowX: "hidden"   
          }}>
        {/* MAIN */}
        <Grid size={{ xs: 12, md: 8 }}>
          {/* Breadcrumb */}
          <Box component="nav" aria-label="Breadcrumb" sx={{ mb: 2, color: "#aaa" }}>
            <Link to="/" style={{ color: "inherit" }}>Home</Link>
            <span aria-hidden="true"> {" > "} </span>
            <span aria-current="page">{blog.title}</span>
          </Box>

          {/* HERO IMAGE */}
          <Box sx={{ height: 280, mb: 4, borderRadius: 4, overflow: "hidden", aspectRatio: "16 / 9",background: "#111"}}>
            <img
              src={`/blog-images/${blog.slug}.jpg`}
              alt={blog.title}
              onError={(e) => {
                e.currentTarget.hidden = true;
              }}
              style={{
                width: "100%",
                height: "100%",
                maxWidth: "100%",
                objectFit: "cover",
                objectPosition: "center",
                verticalAlign: "middle"
              }}
            />
          </Box>

          {/* Title */}
          <Typography variant="h3" fontWeight="bold" mb={2}>
            {blog.title}
          </Typography>

          <Typography color="#aaa" mb={2}>
            {blog.description}
          </Typography>

          <Typography sx={{ mb: 3, color: "#777" }}>
            🕒 {Math.ceil(blog.content.split(" ").length / 200)} min read
          </Typography>

          {/* CONTENT */}
          <Box sx={{ fontSize: 18, lineHeight: 1.9 }}>
            {blog.content
              .replace(/\*\*/g, "")
              .split("\n")
              .map((line, i) => {
                const clean = line.toLowerCase();

                //  Remove bad generated text
                if (clean.includes("meta description")) return null;
                if (clean.includes("internal linking")) return null;
                if (clean.includes("link \"")) return null;

                if (line.startsWith("# ")) return null;

                if (line.startsWith("## ")) {
                  const text = line.replace("## ", "");
                  const id = text.toLowerCase().replace(/\s+/g, "-");

                  return (
                    <h2
                      key={i}
                      id={id}
                      style={{
                        marginTop: "40px",
                        borderLeft: "4px solid #6366f1",
                        paddingLeft: "10px"
                      }}
                    >
                      {text}
                    </h2>
                  );
                }

                if (line.startsWith("### "))
                  return <h3 key={i}>{line.replace("### ", "")}</h3>;

                if (line.startsWith("- "))
                  return <li key={i}>{line.replace("- ", "")}</li>;

                // FAQ styling
                if (line.startsWith("Q:")) {
                  return (
                    <Box key={i} sx={{ mt: 3 }}>
                      <Typography fontWeight="bold" color="#818cf8">
                        {line}
                      </Typography>
                    </Box>
                  );
                }

                if (line.startsWith("A:")) {
                  return (
                    <Typography key={i} sx={{ mb: 2, color: "#ccc" }}>
                      {line}
                    </Typography>
                  );
                }

                return (
                  <p key={i}>{linkify(line)}</p>
                );
              })}
          </Box>

          {/* RELATED BLOGS */}
          <Box mt={6} sx={{ pt: 6,pb: 3, borderTop: "1px solid #333", }}>
            <Typography variant="h5" mb={4} sx={{pb:2}}>
              Related Blogs
            </Typography>

            <Grid container spacing={2}>
              {related.map((b) => (
                <Grid size={{ xs: 12, sm: 4 }} key={b.slug}>
                  <Card
                    onClick={() => navigate(`/blog/${b.slug}`)}
                    sx={{ cursor: "pointer",borderRadius: 3, background: "rgba(255,255,255,0.05)" ,transition: "0.3s",
                border: "1px solid rgba(255,255,255,0.08)",
                "&:hover": {
                  transform: "translateY(-5px)",
                  borderColor: "#6366f1"
                }}}
                  >
                    <CardContent>
                      <Typography fontWeight="bold">{b.title}</Typography>
                      <Typography color="gray">{b.description}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* INFINITE BLOGS */}
          <Box mt={8} sx={{ pt: 5, borderTop: "1px solid #333" }}>
            <Typography variant="h5" mb={4} sx={{pb:2}}>
              More Blogs
            </Typography>

            {blogs
              .filter((b) => b.slug !== slug)
              .slice(0, visibleCount)
              .map((b) => (
                <Box
                  key={b.slug}
                  sx={{
                    mb: 3,
                    p: 2,
                    borderRadius: 3,
                    background: "rgba(255,255,255,0.05)",
                    cursor: "pointer",
                    transition: "0.3s",
                    border: "1px solid rgba(255,255,255,0.08)",
                    "&:hover": {
                      transform: "translateY(-5px)",
                      borderColor: "#6366f1"
                    }
                  }}
                  onClick={() => navigate(`/blog/${b.slug}`)}
                >
                  <Typography fontWeight="bold">{b.title}</Typography>
                  <Typography color="gray">{b.description}</Typography>
                </Box>
              ))}
          </Box>
        </Grid>

        {/* TOC */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Box sx={{ position: "sticky", top: 100 }}>
            <Typography fontWeight="bold" mb={2}>
              Contents
            </Typography>

            {headings.map((h, i) => (
              <Typography
                key={i}
                sx={{ cursor: "pointer", color: "#aaa" }}
                onClick={() => {
                  const id = h.toLowerCase().replace(/\s+/g, "-");
                  document.getElementById(id)?.scrollIntoView({
                    behavior: "smooth"
                  });
                }}
              >
                {h}
              </Typography>
            ))}
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
}
