import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import ThemeToggle from "./ThemeToggle";
import HomeCta from "./HomeCta";
import { BRAND } from "@/lib/brand";
import { SITE } from "@/lib/site";

/**
 * Landing page — a SERVER component (see ADR-0007). Everything a search or
 * answer engine needs (the heading, the explanation, the FAQ, and the JSON-LD
 * structured data) is rendered on the server into the initial HTML. Only the
 * sign-in call-to-action is interactive, and it lives in <HomeCta>.
 */

// One source of truth for the FAQ: the visible text below AND the FAQPage
// structured data are both built from this array, so they can never disagree
// (answer engines expect the schema to match what's on the page).
const FAQ: { q: string; a: string }[] = [
  {
    q: "What is Steady Ripple?",
    a: "Steady Ripple is a calm, ADHD-friendly budgeting app that keeps your money and your time in one place. It shows the one number that matters and the single next thing to do, instead of charts and math.",
  },
  {
    q: "How is it different from other budgeting apps?",
    a: "Most budgeting apps assume you'll remember to come back, read a chart, and do the math. Steady Ripple is built the opposite way: your bills and your tasks live in one list sorted by what's due next, and the home screen shows your Safe-to-Spend plus the single next thing.",
  },
  {
    q: "What does \u201cSafe-to-Spend\u201d mean?",
    a: "Safe-to-Spend is the money you can spend right now without missing an upcoming bill. Steady Ripple works it out for you, so you don't have to budget by hand.",
  },
  {
    q: "Is my financial data private?",
    a: "Yes. Only you can see your data. Sign-in is passwordless (a one-time magic link by email), and the database independently enforces that you can only ever read your own rows.",
  },
];

/** JSON-LD structured data for search + answer engines. */
function StructuredData() {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        name: BRAND.name,
        url: `${SITE.url}/`,
        description: SITE.description,
        inLanguage: "en",
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE.url}/#app`,
        name: BRAND.name,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Web",
        url: `${SITE.url}/`,
        description: SITE.description,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE.url}/#faq`,
        mainEntity: FAQ.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // Safe: this is our own static, server-built object — no user input.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}

export default function Home() {
  return (
    <Box component="main" sx={{ bgcolor: "background.default" }}>
      <StructuredData />

      {/* Light/dark toggle, top-right. */}
      <Box sx={{ position: "absolute", top: 16, right: 16, zIndex: 1 }}>
        <ThemeToggle />
      </Box>

      {/* Hero */}
      <Box
        sx={{
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: 2,
          py: 6,
        }}
      >
        <Container maxWidth="sm">
          <Stack spacing={3} sx={{ alignItems: "center", textAlign: "center" }}>
            <Chip
              label="ADHD-friendly budgeting"
              color="tertiary"
              variant="outlined"
              sx={{ fontWeight: 600 }}
            />

            <Typography component="h1" variant="h1" color="text.primary">
              Steady Ripple
            </Typography>

            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ maxWidth: 440 }}
            >
              Small choices, steady ripples. Each decision about your money and
              your time builds on the last — until staying on top of things feels
              like a habit, not a battle.
            </Typography>

            <HomeCta />

            <Typography variant="body2" color="text.secondary" sx={{ pt: 2 }}>
              Your data stays private — only you can see it.
            </Typography>
          </Stack>
        </Container>
      </Box>

      {/* FAQ — calm, visible, and crawlable. Also the source of the FAQ schema. */}
      <Box sx={{ px: 2, pb: 10 }}>
        <Container maxWidth="sm">
          <Divider sx={{ mb: 6 }} />
          <Typography
            component="h2"
            variant="h3"
            color="text.primary"
            sx={{ mb: 4, textAlign: "center" }}
          >
            Questions, answered
          </Typography>

          <Stack spacing={4} component="dl" sx={{ m: 0 }}>
            {FAQ.map((item) => (
              <Box key={item.q} component="div">
                <Typography
                  component="dt"
                  variant="h4"
                  color="text.primary"
                  sx={{ mb: 1 }}
                >
                  {item.q}
                </Typography>
                <Typography
                  component="dd"
                  variant="body1"
                  color="text.secondary"
                  sx={{ m: 0 }}
                >
                  {item.a}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
