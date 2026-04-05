const Footer = () => (
  <footer className="bg-foreground py-10 px-6">
    <div className="max-w-6xl mx-auto text-center">
      <p className="text-background/60 font-body text-sm">
        © {new Date().getFullYear()} Elegancia en Nogal. Todos los derechos reservados.
      </p>
    </div>
  </footer>
);

export default Footer;
