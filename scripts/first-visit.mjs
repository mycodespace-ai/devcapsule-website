import fs from "node:fs";
import path from "node:path";

// Optional, release-specific editorial material. Older content keeps the README landing page.
export function firstVisit(dir, version, presentations, pages, assets, hash) {
  const file = "website-content/first-visit.json";
  if (!fs.existsSync(path.join(dir, file))) return null;
  const read = (name) => {
    const source = path.join(dir, name);
    if (!fs.statSync(source).isFile() || fs.realpathSync(source) !== fs.realpathSync(dir) + path.sep + name)
      throw new Error("Expected a regular first-visit input: " + name);
    const text = fs.readFileSync(source, "utf8");
    hash.update(name + "\0" + text + "\0");
    return text;
  };
  const data = JSON.parse(read(file));
  if (data.release !== version) return null;
  const demo = presentations.find((p) => p.url === "/presentations/todo-fastapi-postgres-react/");
  if (!demo) throw new Error("First visit requires the recorded full-stack presentation");
  const checkLink = (slug) => {
    if (!pages.some((p) => p.url === "/docs/current/" + slug + "/"))
      throw new Error("Missing first-visit guide: " + slug);
  };
  const guides = new Set(data.profiles.map(([id]) => id));
  for (const profile of data.profiles) checkLink(profile[5]);
  for (const c of data.chapters) {
    checkLink(c.docs);
    if (!guides.has(c.guide) || !Object.hasOwn(data.tourReasons, c.id))
      throw new Error("Missing quickstart or explanation for " + c.id);
  }
  for (const name of ["starter.webm", "starter.vtt", "starter.png"]) {
    const asset = "website-content/" + name;
    if (!fs.existsSync(path.join(dir, asset))) throw new Error("Missing starter media: " + asset);
    assets.add(asset);
  }
  const folder = "devcapsule-src/devcapsule/assets/project_profiles/static_web/";
  const starter = read(folder + "site_index.html")
    .replaceAll("{{PROJECT_NAME}}", "Stone Mill Bakery")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(
      '<link rel="stylesheet" href="css/styles.css">',
      () => "<style>" + read(folder + "site_styles.css") + "</style>",
    );
  return { ...data, starter, recording: demo.doc, media: demo.media.slice(1) };
}
