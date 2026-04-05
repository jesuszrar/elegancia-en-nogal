import heroImg from "@/assets/hero-workshop.jpg";

const HeroSection = () => {
  const scrollToQuote = () => {
    document.getElementById("cotizar")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      <img
        src={heroImg}
        alt="Taller de ebanistería artesanal"
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div
        className="absolute inset-0"
        style={{ background: "var(--gradient-hero)" }}
      />
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <p className="text-amber-300 font-body text-sm uppercase tracking-[0.3em] mb-4">
          Elegancia en Nogal
        </p>
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 font-display leading-tight">
          Muebles a la medida de tus sueños
        </h1>
        <p className="text-lg md:text-xl text-white/80 font-body mb-10 max-w-2xl mx-auto">
          Diseñamos y fabricamos muebles únicos de nogal con la más alta calidad en
          materiales y acabados. Cocinas, closets, escritorios y más.
        </p>
        <button onClick={scrollToQuote} className="btn-cta text-base md:text-lg">
          Cotiza ahora
        </button>
      </div>
    </section>
  );
};

export default HeroSection;
