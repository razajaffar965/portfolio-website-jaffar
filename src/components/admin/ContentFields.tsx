/* eslint-disable react-refresh/only-export-components */
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const names: Record<string, string> = {
  resumeUrl: "Resume URL",
  portraitUrl: "Portrait URL",
  projectImageUrl: "Project image URL",
  projectVideoUrl: "Project video URL",
  goal: "Current focus",
  points: "Highlights",
  items: "Skills",
  detail: "Details",
};

export function emptyTemplate(value: unknown): unknown {
  if (typeof value === "string") return "";
  if (Array.isArray(value)) return [];
  if (value && typeof value === "object")
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, emptyTemplate(v)]));
  return value;
}

export function ContentFields({
  value,
  template,
  onChange,
  label = "",
}: {
  value: unknown;
  template: unknown;
  onChange: (value: unknown) => void;
  label?: string;
}) {
  if (typeof value === "string") {
    const multiline = ["Summary", "About", "Current focus", "Description", "Highlights"].includes(
      label,
    );
    return (
      <label className="admin-field">
        <span>{label}</span>
        {multiline ? (
          <Textarea
            value={value}
            maxLength={6000}
            rows={4}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : (
          <Input value={value} maxLength={6000} onChange={(e) => onChange(e.target.value)} />
        )}
      </label>
    );
  }
  if (Array.isArray(value)) {
    const example = Array.isArray(template) ? template[0] : "";
    return (
      <fieldset className="admin-array">
        <legend>{label}</legend>
        {value.map((item, index) => (
          <div className="admin-array-item" key={index}>
            <ContentFields
              value={item}
              template={example}
              label={`${label} ${index + 1}`}
              onChange={(updated) => onChange(value.map((old, i) => (i === index ? updated : old)))}
            />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={`Remove ${label} ${index + 1}`}
              title={`Remove ${label} ${index + 1}`}
              onClick={() => onChange(value.filter((_, i) => i !== index))}
            >
              <Trash2 />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onChange([...value, emptyTemplate(example)])}
        >
          <Plus /> Add {label.toLowerCase()}
        </Button>
      </fieldset>
    );
  }
  if (value && typeof value === "object") {
    const templateObject =
      template && typeof template === "object" ? (template as Record<string, unknown>) : {};
    return (
      <div className="admin-field-grid">
        {Object.entries(value).map(([key, item]) => (
          <ContentFields
            key={key}
            label={names[key] || key.charAt(0).toUpperCase() + key.slice(1)}
            value={item}
            template={templateObject[key]}
            onChange={(updated) => onChange({ ...value, [key]: updated })}
          />
        ))}
      </div>
    );
  }
  return null;
}