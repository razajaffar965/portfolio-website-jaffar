
import { useEffect, useState } from "react";
import { Atom, Database, Github, Smartphone, Terminal } from "lucide-react";

const technologies = [
  { name: "React", Icon: Atom, className: "tech-react" },
  { name: "HTML5", Icon: null, mark: "5", className: "tech-html" },
  { name: "CSS3", Icon: null, mark: "3", className: "tech-css" },
  { name: "JavaScript", Icon: null, mark: "JS", className: "tech-js" },
  { name: "Node.js", Icon: Terminal, className: "tech-node" },
  { name: "MongoDB", Icon: Database, className: "tech-mongo" },
  { name: "GitHub", Icon: Github, className: "tech-github" },
  { name: "React Native", Icon: Smartphone, className: "tech-native" },
];

export default function OrbitPortrait({
  imageUrl = "",
}: {
  imageUrl?: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  return (
    <div
      className="portrait-stage"
      aria-label="Portrait with orbiting technology icons"
    >
      <div className="portrait-glow" />

      <div className="orbit orbit-outer" aria-hidden="true">
        {technologies.map(({ name, Icon, mark, className }, index) => (
          <div
            className={`orbit-item orbit-item-${index + 1} ${className}`}
            key={name}
            title={name}
          >
            {Icon ? (
              <Icon size={22} strokeWidth={1.8} />
            ) : (
              <strong
                className={`tech-mark tech-mark-${name
                  .toLowerCase()
                  .replace(/[^a-z]/g, "")}`}
              >
                {mark}
              </strong>
            )}
            <span className="sr-only">{name}</span>
          </div>
        ))}
      </div>

      <div
        className="portrait-frame"
        style={{
          borderRadius: "50%",
          overflow: "hidden",
          border: "2px solid rgba(120, 190, 255, 0.9)",
          boxShadow:
            "0 0 12px rgba(70, 160, 255, 0.65), 0 0 28px rgba(70, 160, 255, 0.4), 0 0 55px rgba(70, 160, 255, 0.2)",
        }}
      >
        {!imageFailed ? (
          <img
            src={imageUrl || "/profile.jpg"}
            alt="Jaffar Raza"
            onError={() => setImageFailed(true)}
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              objectFit: "cover",
              objectPosition: "center",
              borderRadius: "50%",
            }}
          />
        ) : (
          <div className="portrait-placeholder">
            <span className="portrait-initials">JR</span>
            <span>Add your photo</span>
            <small>public/profile.jpg</small>
          </div>
        )}
      </div>

      <div className="portrait-caption">
        <span className="status-dot" /> Building. Learning. Creating.
      </div>

      <p className="portrait-hint">
        A little bit of code, a lot of curiosity.
      </p>
    </div>
  );
}
