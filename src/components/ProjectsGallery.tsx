const projects = [
  {
    type: "video",
    category: "Cocina",
    title: "Cocina integral en nogal",
    place: "Sincelejo, Sucre",
    media: "/proyectos/cliente/videos/cocina-sincelejo-1.mp4",
    alt: "Video real de cocina integral en Sincelejo, Sucre",
  },
  {
    type: "video",
    category: "Cocina",
    title: "Cocina moderna en nogal",
    place: "Sincelejo, Sucre",
    media: "/proyectos/cliente/videos/cocina-sincelejo-2.mp4",
    alt: "Video real de cocina moderna en Sincelejo, Sucre",
  },
  {
    type: "image",
    category: "Closet",
    title: "Closet de madera",
    place: "Sincelejo, Sucre",
    media: "/proyectos/cliente/closet-sincelejo.jpg",
    alt: "Closet real de madera en Sincelejo, Sucre",
  },
  {
    type: "image",
    category: "Cocina",
    title: "Cocina integral",
    place: "Sincelejo, Sucre",
    media: "/proyectos/cliente/cocina-sincelejo.jpg",
    alt: "Cocina real en Sincelejo, Sucre",
  },
];

const WHATSAPP_PHONE = "573197962667";

const buildWhatsAppMessage = (projectTitle: string, projectPlace: string, projectCategory: string) => {
  const baseLines = [
    `Hola, vi el proyecto *${projectTitle}* y me interesa algo similar.`,
    `Referencia: ${projectPlace}`,
  ];

  if (projectCategory === "Cocina") {
    return [
      ...baseLines,
      `Busco una cocina con buen acabado, funcional y moderna, idealmente en tonos nogal.`,
      `Quisiera conocer precio estimado, tiempos de entrega y opciones de materiales.`,
      `¿Me pueden ayudar con la cotización?`,
    ].join("\n");
  }

  if (projectCategory === "Closet") {
    return [
      ...baseLines,
      `Busco un closet a medida con buena distribución interna y acabado elegante.`,
      `Quisiera conocer precio estimado, tiempos de entrega y opciones de organización interna.`,
      `¿Me pueden ayudar con la cotización?`,
    ].join("\n");
  }

  return [
    ...baseLines,
    `Quisiera recibir asesoría, precio estimado, tiempos de entrega y opciones de materiales.`,
    `¿Me pueden ayudar con la cotización?`,
  ].join("\n");
};

const openWhatsApp = (projectTitle: string, projectPlace: string, projectCategory: string) => {
  const message = buildWhatsAppMessage(projectTitle, projectPlace, projectCategory);

  window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
};

const ProjectsGallery = () => (
  <section id="proyectos" className="py-20 px-6 bg-secondary/30">
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="section-title mb-4">Proyectos realizados</h2>
        <p className="section-subtitle mx-auto">
          Algunos trabajos recientes de referencia. Puedes usar esta galería para mostrar tus proyectos a nuevos clientes.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <article
            key={project.title}
            className="group overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)]"
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              {project.type === "video" ? (
                <video
                  src={project.media}
                  aria-label={project.alt}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src={project.media}
                  alt={project.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <span className="absolute top-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white">
                {project.category} · {project.type === "video" ? "Video sin audio" : "Foto real"}
              </span>
            </div>

            <div className="p-4">
              <h3 className="font-display text-lg font-semibold text-foreground mb-1">
                {project.title}
              </h3>
              <p className="text-sm text-muted-foreground font-body">{project.place}</p>
              <button
                type="button"
                onClick={() => openWhatsApp(project.title, project.place, project.category)}
                className="mt-4 inline-flex items-center justify-center rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                Cotizar por WhatsApp
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

export default ProjectsGallery;
