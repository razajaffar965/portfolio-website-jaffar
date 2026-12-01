
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Code2,
  Download,
  Facebook,
  GraduationCap,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MessageSquare,
  Music2,
  Phone,
  Send,
  Smartphone,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { portfolio } from "@/lib/portfolio";
import OrbitPortrait from "@/components/OrbitPortrait";
import { socialLinks } from "@/lib/social-links";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Jaffar Raza — Developer & Creative Thinker" },
      {
        name: "description",
        content:
          "Explore Jaffar Raza’s portfolio: React Native Android development, MERN Stack, Generative AI training, and digital marketing experience in Rawalpindi, Pakistan.",
      },
      {
        property: "og:title",
        content: "Jaffar Raza — Developer & Creative Thinker",
      },
      {
        property: "og:description",
        content:
          "Computer Science student, React Native developer and digital marketer. Discover my work, journey and interactive developer world.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const sections = [
  "Home",
  "About",
  "Skills",
  "Projects",
  "Experience",
  "Contact",
];

// Your supplied project images.
const projectImages: Record<string, string> = {
  "My Recipe Teacher":
    "https://static.vecteezy.com/system/resources/previews/047/044/361/non_2x/black-cookbook-icon-with-bookmark-and-crossed-cutlery-vector.jpg",

  MyChat:
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRf2DCjISQkZREzDTuhlrUqQp10hEdI244iPTWhB_kFRQ&s",

  "Portfolio Website":
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQpCLsbe68LGYoFLzWXh2uPqxBXoz3WL8lJF5Lnrwq9hGN765tNG8VSHqP9&s=10",

  "Weather App":
    "https://static.vecteezy.com/system/resources/previews/041/854/206/non_2x/cloud-with-sun-cartoon-icon-hand-drawn-weather-forecast-logo-illustration-isolated-on-a-white-with-blue-background-free-vector.jpg",

  "Zameendost AI":
    "https://i.pinimg.com/originals/0c/27/21/0c2721817c29d656af203e5c2e696555.jpg",

  Luma:
    "https://cdn.dribbble.com/userupload/17039933/file/original-dbbc84c08bd6b4b49fc97827fa5be468.jpg?resize=752x&vertical=center",
};

function Eyebrow({ children }: { children: string }) {
  return <div className="section-eyebrow">{children}</div>;
}

function Index() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [siteContent, setSiteContent] = useState({
    ...portfolio,
    projects: portfolio.projects ?? [],
    portraitUrl: portfolio.portraitUrl || "/profile.jpg",
    projectImageUrl: "",
    projectVideoUrl: "",
  });

  const [projectOpen, setProjectOpen] = useState(false);
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);

  const [contactStatus, setContactStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");

  const [contactError, setContactError] = useState("");

  const reducedMotion = useReducedMotion();

  const selectedProject =
    siteContent.projects[activeProjectIndex] ??
    siteContent.projects[0] ??
    null;

  // Load portfolio content from MongoDB while preserving local project images.
  useEffect(() => {
    let active = true;

    fetch("/api/portfolio-admin/content", {
      headers: { Accept: "application/json" },
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => {
        if (active && result?.content) {
          const databaseProjects = Array.isArray(result.content.projects)
            ? result.content.projects
            : [];

          const updatedProjects = portfolio.projects.map((localProject) => {
            const databaseProject = databaseProjects.find(
              (item: { name?: string }) =>
                item.name === localProject.name,
            );

            return {
              ...localProject,
              ...databaseProject,
              imageUrl:
                projectImages[localProject.name] ||
                localProject.imageUrl,
            };
          });

          setSiteContent({
            ...portfolio,
            ...result.content,
            projects: updatedProjects,
            portraitUrl: "/profile.jpg",
          });
        }
      })
      .catch(() => {
        /* The bundled portfolio remains available when MongoDB is not configured. */
      });

    return () => {
      active = false;
    };
  }, []);

  const nameParts = siteContent.name.trim().split(/\s+/);
  const firstName = nameParts[0] || "Jaffar";
  const remainingName = nameParts.slice(1).join(" ");

  const explore = () => {
    const node = document.getElementById("skills");

    node?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
      block: "start",
    });
  };

  const contact = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (contactStatus === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    setContactStatus("sending");
    setContactError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          message,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error ||
            result.message ||
            "Your message could not be sent. Please try again.",
        );
      }

      setContactStatus("success");
      form.reset();
    } catch (error) {
      setContactStatus("error");
      setContactError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    }
  };

  return (
    <>
      <header className="site-header">
        <div className="page-wrap header-inner">
          <a
            className="wordmark"
            href="#home"
            aria-label={`${siteContent.name} home`}
          >
            {firstName.toLowerCase()}
            <span>.</span>
          </a>

          <nav
            className={`navigation ${menuOpen ? "mobile-open" : ""}`}
            aria-label="Main navigation"
          >
            {sections.map((section) => (
              <a
                className={section === "Home" ? "active" : ""}
                key={section}
                href={`#${section.toLowerCase()}`}
                onClick={() => setMenuOpen(false)}
              >
                {section}
              </a>
            ))}

            <a className="nav-connect" href={`mailto:${siteContent.email}`}>
              Let’s talk <ArrowUpRight size={13} />
            </a>
          </nav>

          <Button
            className="mobile-menu-button"
            variant="ghost"
            size="icon"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-grid" />

          <div className="page-wrap hero-inner">
            <motion.div
              className="hero-copy"
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="availability">
                <i className="status-dot" /> Open to part-time opportunities
              </div>

              <p className="hero-eyebrow">Hello, I’m</p>

              <h1>
                {firstName} <span>{remainingName ? `${remainingName}.` : ""}</span>
              </h1>

              <p className="hero-role">
                Developer. <span>Creative thinker.</span> Lifelong learner.
              </p>

              <p className="hero-summary">{siteContent.summary}</p>

              <div className="hero-actions">
                <Button onClick={explore}>
                  <Sparkles size={15} /> Explore My World{" "}
                  <ArrowUpRight size={15} />
                </Button>

                <Button asChild variant="outline">
                  <a href="#projects">
                    View Projects <ArrowRight size={15} />
                  </a>
                </Button>
              </div>

              <a
                className="resume-link"
                href={siteContent.resumeUrl}
                download="Jaffar-Raza-Resume.pdf"
              >
                <Download size={13} />
                Download Resume
              </a>

              <div className="hero-meta">
                <span>
                  <MapPin size={12} /> Rawalpindi, Pakistan
                </span>
                <span>
                  <GraduationCap size={13} /> Computer Science Student
                </span>
              </div>
            </motion.div>

            <OrbitPortrait imageUrl={siteContent.portraitUrl} />
          </div>
        </section>

        <div className="expertise-strip">
          <div className="page-wrap expertise-inner">
            <span>Building at the intersection of</span>

            <div className="expertise-item">
              <Smartphone size={19} /> React Native
            </div>

            <div className="expertise-item">
              <Code2 size={20} /> MERN Stack
            </div>

            <div className="expertise-item">
              <Sparkles size={19} /> Generative AI
            </div>

            <div className="expertise-item">
              <BriefcaseBusiness size={18} /> Digital Marketing
            </div>
          </div>
        </div>

        <section className="content-section" id="about">
          <div className="page-wrap about-layout">
            <div className="about-copy">
              <Eyebrow>01 / A little about me</Eyebrow>

              <h2>
                Curiosity drives me.
                <br />
                <span>Building defines me.</span>
              </h2>

              <p>{siteContent.about}</p>
              <p>{siteContent.goal}</p>

              <Button asChild variant="link" className="p-0">
                <a href="#contact">
                  Let’s connect <ArrowUpRight size={15} />
                </a>
              </Button>
            </div>

            <div className="about-facts">
              <div className="fact">
                <strong>3.39</strong>
                <span>Current BSCS CGPA</span>
              </div>

              <div className="fact">
                <strong>5th</strong>
                <span>Semester · Computer Science</span>
              </div>

              <div className="fact">
                <strong>2+ years</strong>
                <span>Freelance marketing experience</span>
              </div>

              <div className="fact">
                <strong>Always</strong>
                <span>Learning something new</span>
              </div>
            </div>
          </div>
        </section>

        <section className="content-section" id="skills">
          <div className="page-wrap">
            <Eyebrow>02 / My toolkit</Eyebrow>

            <div className="section-heading">
              <h2>
                A technical mind.
                <br />
                <span>A creative perspective.</span>
              </h2>

              <p>
                The tools and skills I bring to the table, and the ones I’m
                growing into.
              </p>
            </div>

            <div className="skills-grid">
              {siteContent.skills.map((group, index) => {
                const Icon =
                  [Terminal, Sparkles, BriefcaseBusiness][index] ?? Code2;

                return (
                  <article className="skill-card" key={group.title}>
                    <Icon className="skill-icon" size={25} />
                    <h3>{group.title}</h3>

                    <div className="tag-list">
                      {group.items.map((item) => (
                        <span className="tag" key={item}>
                          {item}
                        </span>
                      ))}
                    </div>

                    <p className="learning-note">{group.note}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Projects Section */}
        <section className="content-section" id="projects">
          <div className="page-wrap">
            <Eyebrow>03 / Selected work</Eyebrow>

            <div className="section-heading">
              <h2>
                From an idea
                <br />
                <span>to something useful.</span>
              </h2>

              <p>Learning by building. Here’s what I’m working on right now.</p>
            </div>

            <div className="projects-grid">
              {siteContent.projects.map((project, index) => {
                const imageUrl =
                  project.imageUrl || projectImages[project.name];

                return (
                  <motion.article
                    className="project-card"
                    key={project.name}
                    initial={reducedMotion ? false : { opacity: 0, y: 30 }}
                    whileInView={reducedMotion ? {} : { opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: index * 0.08 }}
                  >
                    <div className="project-art">
                      {imageUrl ? (
                        <img
                          className="project-media-image"
                          src={imageUrl}
                          alt={`${project.name} project`}
                          loading="lazy"
                        />
                      ) : (
                        <div className="project-placeholder">
                          <Code2 size={42} />
                        </div>
                      )}
                    </div>

                    <div className="project-copy">
                      <div className="project-status">
                        <span>{project.status}</span>
                        <span>{project.platform}</span>
                      </div>

                      <h3>{project.name}</h3>
                      <p>{project.description}</p>

                      <div className="tag-list">
                        {project.technologies.map((technology) => (
                          <span className="tag" key={technology}>
                            {technology}
                          </span>
                        ))}
                      </div>

                      <Button
                        variant="outline"
                        className="project-details-button"
                        onClick={() => {
                          setActiveProjectIndex(index);
                          setProjectOpen(true);
                        }}
                      >
                        View Project Details
                        <ArrowUpRight size={16} />
                      </Button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="content-section" id="experience">
          <div className="page-wrap">
            <Eyebrow>04 / Experience & education</Eyebrow>

            <div className="section-heading">
              <h2>
                Learning through
                <br />
                <span>real work and study.</span>
              </h2>
            </div>

            <div className="timeline-layout">
              <div className="timeline-column">
                <h3>
                  <BriefcaseBusiness size={19} /> Experience
                </h3>

                {siteContent.experience.map((item) => (
                  <article className="timeline-item" key={item.title}>
                    <h4>{item.title}</h4>
                    <span className="timeline-date">
                      {item.organization}
                      <br />
                      {item.duration}
                    </span>
                    <ul>
                      {item.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </article>
                ))}

                <h3>
                  <Sparkles size={19} /> Training
                </h3>

                <article className="timeline-item">
                  <h4>{siteContent.training.title}</h4>
                  <span className="timeline-date">
                    {siteContent.training.organization}
                    <br />
                    {siteContent.training.duration}
                  </span>
                  <p>{siteContent.training.description}</p>
                </article>
              </div>

              <div className="timeline-column">
                <h3>
                  <GraduationCap size={20} /> Education
                </h3>

                {siteContent.education.map((item) => (
                  <article className="timeline-item" key={item.title}>
                    <h4>{item.title}</h4>
                    <span className="timeline-date">{item.detail}</span>
                    <p>{item.organization}</p>
                  </article>
                ))}

                <h3>
                  <MessageSquare size={18} /> Languages
                </h3>

                <div className="language-row">
                  {siteContent.languages.map((language) => (
                    <span key={language.name}>
                      <strong>{language.name}</strong>
                      {language.level}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="content-section" id="contact">
          <div className="page-wrap contact-layout">
            <div>
              <Eyebrow>05 / Let’s make a connection</Eyebrow>

              <h2 className="contact-heading">
                A conversation could be
                <br />
                the start of something great.
              </h2>

              <p className="contact-intro">
                Have a project in mind or a part-time opportunity?
                <br />
                I’d love to hear from you.
              </p>

              <div className="contact-links">
                <a href={`mailto:${siteContent.email}`}>
                  <Mail size={17} />
                  {siteContent.email}
                  <ArrowUpRight size={13} />
                </a>

                <a href={`tel:${siteContent.phone.replace(/[^\d+]/g, "")}`}>
                  <Phone size={17} />
                  {siteContent.phone}
                </a>

                <span>
                  <MapPin size={17} />
                  {siteContent.location}
                </span>
              </div>
            </div>

            <form className="contact-form" onSubmit={contact}>
              <div className="form-row">
                <label>
                  Your name
                  <input
                    name="name"
                    placeholder="Name"
                    required
                    maxLength={120}
                    autoComplete="name"
                    disabled={contactStatus === "sending"}
                  />
                </label>

                <label>
                  Email address
                  <input
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                    disabled={contactStatus === "sending"}
                  />
                </label>
              </div>

              <label>
                Your message
                <textarea
                  name="message"
                  placeholder="Tell me what you have in mind…"
                  required
                  maxLength={5000}
                  disabled={contactStatus === "sending"}
                />
              </label>

              <Button type="submit" disabled={contactStatus === "sending"}>
                {contactStatus === "success" ? (
                  <Check size={16} />
                ) : (
                  <Send size={16} />
                )}

                {contactStatus === "sending"
                  ? "Sending..."
                  : contactStatus === "success"
                    ? "Message Sent"
                    : "Let’s Connect"}

                {contactStatus !== "sending" && <ArrowUpRight size={15} />}
              </Button>

              <p className="form-note" role="status" aria-live="polite">
                {contactStatus === "success"
                  ? `Thank you! Your message has been sent. I'll get back to you at ${siteContent.email}.`
                  : contactStatus === "error"
                    ? contactError
                    : contactStatus === "sending"
                      ? "Sending your message. Please wait..."
                      : `Your message will be sent directly to ${siteContent.email}.`}
              </p>
            </form>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="page-wrap footer-inner">
          <a className="wordmark" href="#home">
            {firstName.toLowerCase()}
            <span>.</span>
          </a>

          <p>
            © {new Date().getFullYear()} {siteContent.name}. Built with
            curiosity & a little creativity.
          </p>

          <div className="footer-socials" aria-label="Social media links">
            <a
              href={socialLinks.instagram || undefined}
              aria-label="Instagram"
              title="Instagram"
              target="_blank"
              rel="noreferrer"
            >
              <Instagram size={17} />
            </a>

            <a
              href={socialLinks.tiktok || undefined}
              aria-label="TikTok"
              title="TikTok"
              target="_blank"
              rel="noreferrer"
            >
              <Music2 size={17} />
            </a>

            <a
              href={socialLinks.linkedin || undefined}
              aria-label="LinkedIn"
              title="LinkedIn"
              target="_blank"
              rel="noreferrer"
            >
              <Linkedin size={17} />
            </a>

            <a
              href={socialLinks.fiverr || undefined}
              aria-label="Fiverr"
              title="Fiverr"
              target="_blank"
              rel="noreferrer"
            >
              <span className="social-letter fiverr-mark">fi</span>
            </a>

            <a
              href={socialLinks.facebook || undefined}
              aria-label="Facebook"
              title="Facebook"
              target="_blank"
              rel="noreferrer"
            >
              <Facebook size={17} />
            </a>

            <a
              href={socialLinks.whatsapp || undefined}
              aria-label="WhatsApp"
              title="WhatsApp"
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={17} />
            </a>
          </div>

          <a className="back-top" href="#home">
            Back to top <ArrowDown className="inline rotate-180 ml-2" size={12} />
          </a>
        </div>
      </footer>

      <Dialog open={projectOpen} onOpenChange={setProjectOpen}>
        <DialogContent>
          {selectedProject && (
            <>
              <DialogTitle>{selectedProject.name}</DialogTitle>

              <DialogDescription>
                {selectedProject.platform} project · {selectedProject.status}
              </DialogDescription>

              <div className="project-art min-h-64">
                <img
                  className="project-media-image"
                  src={
                    selectedProject.imageUrl ||
                    projectImages[selectedProject.name]
                  }
                  alt={`${selectedProject.name} preview`}
                />
              </div>

              <div className="modal-body">
                <p>{selectedProject.description}</p>

                <p>
                  <strong>Platform:</strong> {selectedProject.platform}
                  <br />
                  <strong>Status:</strong> {selectedProject.status}
                </p>

                <div className="tag-list">
                  {selectedProject.technologies.map((technology) => (
                    <span className="tag" key={technology}>
                      {technology}
                    </span>
                  ))}
                </div>
              </div>

              <Button asChild variant="outline">
                <a
                  href={`mailto:${siteContent.email}?subject=${encodeURIComponent(
                    `Enquiry about ${selectedProject.name}`,
                  )}`}
                >
                  Ask about this project <Mail size={15} />
                </a>
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
