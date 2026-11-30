import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  FileText,
  Image,
  Loader2,
  LogOut,
  Save,
  Trash2,
  Upload,
  UserRound,
  BriefcaseBusiness,
  Sparkles,
  History,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  adminRequest,
  contentOptions,
  initialContent,
  sessionOptions,
  type Admin,
  type Media,
  type ContentResult,
} from "@/lib/admin-api";
import { portfolioSchema, type PortfolioContent } from "@/lib/portfolio-schema";
import { ContentFields } from "@/components/admin/ContentFields";
export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Portfolio Admin — Jaffar Raza" },
      {
        name: "description",
        content: "Private portfolio content and media management for Jaffar Raza.",
      },
      { property: "og:title", content: "Portfolio Admin — Jaffar Raza" },
      { property: "og:description", content: "Private content and media management." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  beforeLoad: async ({ context }) => {
    let admin: Admin | null = null;
    try {
      admin = (await context.queryClient.fetchQuery(sessionOptions)).admin;
    } catch {
      /* No service or expired session. */
    }
    if (!admin) throw redirect({ to: "/auth", replace: true });
    return { admin };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(contentOptions),
  component: AdminPage,
});
const groups = [
  {
    name: "Overview",
    icon: UserRound,
    keys: ["name", "email", "phone", "location", "summary", "about", "goal"],
  },
  { name: "Project", icon: BriefcaseBusiness, keys: ["project"] },
  { name: "Skills", icon: Sparkles, keys: ["skills"] },
  { name: "Journey", icon: History, keys: ["experience", "education", "training", "languages"] },
  {
    name: "Media",
    icon: Image,
    keys: ["resumeUrl", "portraitUrl", "projectImageUrl", "projectVideoUrl"],
  },
] as const;
function AdminPage() {
  const { queryClient, admin } = Route.useRouteContext();
  const navigate = useNavigate();
  const { data } = useSuspenseQuery(contentOptions);
  const [draft, setDraft] = useState<PortfolioContent>(() => structuredClone(data.content));
  const [revision, setRevision] = useState(data.revision);
  const [tab, setTab] = useState("Overview");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [baseline, setBaseline] = useState(JSON.stringify(data.content));
  const dirty = JSON.stringify(draft) !== baseline;
  const group = groups.find((g) => g.name === tab) || groups[0];
  const media = useQuery({
    queryKey: ["admin-media"],
    queryFn: () => adminRequest<{ media: Media[] }>("/media"),
    enabled: tab === "Media",
    retry: false,
  });
  const status = useQuery({
    queryKey: ["admin-status"],
    queryFn: () => adminRequest<{ uploads: boolean }>("/status"),
    retry: false,
  });
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function handleError(err: unknown) {
    setError(err instanceof Error ? err.message : "The request failed.");
    try {
      const result = await adminRequest<{ admin: Admin | null }>("/session");
      if (!result.admin) {
        await queryClient.cancelQueries();
        queryClient.clear();
        await navigate({ to: "/auth", replace: true });
      }
    } catch {
      /* Keep the error visible during service outages. */
    }
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    const parsed = portfolioSchema.safeParse(draft);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Check your fields.");
      setSaving(false);
      return;
    }
    try {
      const result = await adminRequest<{ content: PortfolioContent; revision: number }>(
        "/content",
        { method: "PUT", body: JSON.stringify({ content: parsed.data, revision }) },
      );
      const readback = await adminRequest<{ content: PortfolioContent; revision: number }>(
        "/content",
      );
      setDraft(readback.content);
      setBaseline(JSON.stringify(readback.content));
      setRevision(result.revision);
      setSaved(true);
      queryClient.setQueryData<ContentResult>(contentOptions.queryKey, {
        ...readback,
        connected: true,
      });
      toast.success("Portfolio changes saved");
    } catch (err) {
      await handleError(err);
    } finally {
      setSaving(false);
    }
  }
  async function logout() {
    if (dirty && !window.confirm("Discard unsaved changes and sign out?")) return;
    await queryClient.cancelQueries();
    try {
      await adminRequest("/logout", { method: "POST" });
      queryClient.clear();
      await navigate({ to: "/auth", replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-out failed.");
    }
  }
  async function uploadFile(
    file: File | undefined,
    field: "resumeUrl" | "portraitUrl" | "projectImageUrl" | "projectVideoUrl",
  ) {
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      setError("Choose a file smaller than 20 MB.");
      return;
    }
    const expected =
      field === "resumeUrl"
        ? ["application/pdf"]
        : field === "projectVideoUrl"
          ? ["video/mp4"]
          : ["image/jpeg", "image/png", "image/webp"];
    if (!expected.includes(file.type)) {
      setError("This file type does not match the selected media field.");
      return;
    }
    setUploading(true);
    setError("");
    const body = new FormData();
    body.set("file", file);
    try {
      const result = await adminRequest<{ media: Media }>("/media", { method: "POST", body });
      setDraft((old) => ({ ...old, [field]: result.media.url }));
      setSaved(false);
      await queryClient.invalidateQueries({ queryKey: ["admin-media"] });
      toast.success("File uploaded. Save changes to publish it.");
    } catch (err) {
      await handleError(err);
    } finally {
      setUploading(false);
    }
  }
  async function removeFile(file: Media) {
    if (!window.confirm(`Delete ${file.name}? This cannot be undone.`)) return;
    try {
      await adminRequest(`/media/${encodeURIComponent(file.id)}`, { method: "DELETE" });
      await queryClient.invalidateQueries({ queryKey: ["admin-media"] });
    } catch (err) {
      await handleError(err);
    }
  }
  return (
    <div className="admin-page">
      <header className="admin-header">
        <div>
          <span className="wordmark">
            jaffar<span>.</span>
          </span>
          <span className="admin-header-label">Portfolio admin</span>
        </div>
        <div className="admin-header-actions">
          <Button asChild variant="outline" size="sm">
            <Link to="/" target="_blank">
              View portfolio <ArrowUpRight />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            title="Sign out"
            aria-label="Sign out"
            onClick={logout}
          >
            <LogOut />
          </Button>
        </div>
      </header>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <p className="section-eyebrow">Workspace</p>
          <nav aria-label="Admin sections">
            {groups.map((item) => (
              <Button
                key={item.name}
                variant={tab === item.name ? "secondary" : "ghost"}
                onClick={() => setTab(item.name)}
              >
                <item.icon />
                {item.name}
              </Button>
            ))}
          </nav>
          <p className="admin-account">
            {admin.email}
            <br />
            <span>Administrator</span>
          </p>
        </aside>
        <main className="admin-editor">
          <form onSubmit={save}>
            <div className="admin-editor-heading">
              <div>
                <p className="section-eyebrow">Portfolio / {tab}</p>
                <h1>{tab}</h1>
              </div>
              <div className="admin-save">
                <span role="status">
                  {dirty ? "Unsaved changes" : saved ? "All changes saved" : "Up to date"}
                </span>
                <Button type="submit" disabled={saving || uploading || !dirty || !data.connected}>
                  {saving ? <Loader2 className="animate-spin" /> : saved ? <Check /> : <Save />}Save
                  changes
                </Button>
              </div>
            </div>
            {!data.connected && (
              <p role="alert" className="admin-notice">
                Portfolio storage is unavailable. Changes cannot be saved until the Railway service
                reconnects.
              </p>
            )}
            {error && (
              <p role="alert" className="admin-notice text-destructive">
                {error}
              </p>
            )}
            <div className="admin-fields">
              {group.keys.map((key) => (
                <ContentFields
                  key={key}
                  label={key.charAt(0).toUpperCase() + key.slice(1).replace(/Url$/, " URL")}
                  value={draft[key]}
                  template={initialContent[key]}
                  onChange={(value) => {
                    setDraft((old) => ({ ...old, [key]: value }));
                    setSaved(false);
                  }}
                />
              ))}
            </div>
          </form>
          {tab === "Media" && (
            <section className="admin-media">
              <h2>Upload files</h2>
              {!status.data?.uploads && (
                <p className="admin-notice">
                  Add Cloudinary credentials in Railway to enable uploads.
                </p>
              )}
              <div className="admin-upload-grid">
                {(
                  [
                    { field: "resumeUrl", label: "Resume PDF", accept: "application/pdf" },
                    {
                      field: "portraitUrl",
                      label: "Portrait",
                      accept: "image/jpeg,image/png,image/webp",
                    },
                    {
                      field: "projectImageUrl",
                      label: "Project image",
                      accept: "image/jpeg,image/png,image/webp",
                    },
                    { field: "projectVideoUrl", label: "Project video", accept: "video/mp4" },
                  ] as const
                ).map((item) => (
                  <label className="admin-upload" key={item.field}>
                    <Upload />
                    <strong>{item.label}</strong>
                    <input
                      aria-label={`Upload ${item.label}`}
                      type="file"
                      accept={item.accept}
                      disabled={uploading || !status.data?.uploads}
                      onChange={(e) => {
                        void uploadFile(e.target.files?.[0], item.field);
                        e.target.value = "";
                      }}
                    />
                  </label>
                ))}
              </div>
              {uploading && <p role="status">Uploading file…</p>}
              <h2>Uploaded files</h2>
              {media.isError && (
                <p role="alert">Files could not be loaded. Try opening Media again.</p>
              )}
              {media.data?.media.length === 0 && (
                <p className="text-muted-foreground text-sm">No uploaded files yet.</p>
              )}
              <div className="admin-media-list">
                {media.data?.media.map((file) => (
                  <article key={file.id}>
                    {file.type === "image" ? <img src={file.url} alt={file.name} /> : <FileText />}
                    <a href={file.url} target="_blank" rel="noreferrer">
                      {file.name}
                    </a>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Delete ${file.name}`}
                      title="Delete file"
                      onClick={() => void removeFile(file)}
                    >
                      <Trash2 />
                    </Button>
                  </article>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
