import { Armchair, ChefHat, BookOpen, DoorOpen, Table, Layers } from "lucide-react";

const services = [
  { icon: ChefHat, title: "Cocinas integrales", desc: "Diseño funcional y elegante para el corazón de tu hogar." },
  { icon: DoorOpen, title: "Closets", desc: "Maximiza tu espacio con soluciones de almacenamiento a medida." },
  { icon: Table, title: "Escritorios", desc: "Espacios de trabajo ergonómicos y con estilo profesional." },
  { icon: Armchair, title: "Muebles de sala", desc: "Piezas únicas que transforman tus espacios de vida." },
  { icon: BookOpen, title: "Bibliotecas", desc: "Organiza y exhibe con muebles diseñados para durar." },
  { icon: Layers, title: "Proyectos especiales", desc: "¿Tienes una idea única? La hacemos realidad." },
];

const ServicesSection = () => (
  <section className="py-20 px-6 bg-background">
    <div className="max-w-6xl mx-auto text-center">
      <h2 className="section-title mb-4">Nuestros servicios</h2>
      <p className="section-subtitle mx-auto mb-14">
        Fabricamos muebles de alta calidad con materiales premium y acabados impecables.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((s) => (
          <div key={s.title} className="card-elevated text-left group hover:border-accent transition-colors">
            <s.icon className="w-10 h-10 text-accent mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-semibold font-display mb-2 text-foreground">{s.title}</h3>
            <p className="text-muted-foreground font-body text-sm">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default ServicesSection;
