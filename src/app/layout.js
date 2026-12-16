import "./globals.css";
import { personalInfo } from "@/data/portfolioData";
import { ThemeProvider } from "@/components/ThemeProvider";
import CursorGlow from "@/components/CursorGlow";
import MouseGlow from "@/components/MouseGlow";
import Preloader from "@/components/Preloader";

export const metadata = {
  title: `${personalInfo.name} | ${personalInfo.role}`,
  description: personalInfo.shortBio,
  keywords: [
    "Atik Hassan",
    "Full Stack Developer",
    "Next.js Developer",
    "React Developer",
    "Frontend Developer",
    "Tailwind CSS",
    "JavaScript",
    "TypeScript",
    "Portfolio",
  ],
  authors: [{ name: personalInfo.name }],
  openGraph: {
    title: `${personalInfo.name} | ${personalInfo.role}`,
    description: personalInfo.shortBio,
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className="dark h-full antialiased"
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preload"
          as="image"
          href="/hero-poster.jpg"
          fetchPriority="high"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const saved = localStorage.getItem('portfolio-theme');
                if (saved === 'light') {
                  document.documentElement.classList.remove('dark');
                } else {
                  document.documentElement.classList.add('dark');
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-white text-slate-900 transition-colors duration-500 dark:bg-[#030712] dark:text-slate-100 selection:bg-blue-500/30 selection:text-blue-200">
        <Preloader />
        <ThemeProvider>{children}</ThemeProvider>

        {/* Global mouse-following ambient glow (behind interactive content). */}
        <MouseGlow />

        {/* One fixed, decorative glow layer for the whole app. Pointer events
            are disabled in CSS, so it never blocks navigation or forms. */}
        <CursorGlow />
      </body>
    </html>
  );
}
