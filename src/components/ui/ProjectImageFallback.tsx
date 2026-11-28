import type { Project } from "@/types";

// Shown when a project has no screenshot: gradient + title instead of a broken image.
export function ProjectImageFallback({ project, large = false }: { project: Pick<Project, "title" | "category">; large?: boolean }) {
  return (
    <div
      role="img"
      aria-label={project.title}
      className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600"
    >
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
      <span className={`relative font-black tracking-tighter text-white ${large ? "text-5xl md:text-6xl" : "text-3xl"}`}>
        {project.title}
      </span>
      <span className="relative text-[10px] font-black uppercase tracking-[0.25em] text-white/70">
        {project.category}
      </span>
    </div>
  );
}
