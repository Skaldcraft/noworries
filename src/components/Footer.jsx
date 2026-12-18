import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="bg-foreground text-[#fdffea] py-8 sm:py-10 border-t border-border/10 mt-12">
      <div className="max-w-[1100px] mx-auto px-6 text-center space-y-3">
        <p className="text-[13px] leading-relaxed max-w-xl mx-auto text-[#fdffea]">
          Los enlaces de esta web son de Amazon y son de afiliado. Si compras desde ellos, podemos ganar una pequeña comisión, y tú pagas exactamente lo mismo.
        </p>
        <div>
          <Link to="/como-funciona" className="text-[13px] text-[#fdffea] hover:text-[#e3d4b8] transition-colors underline underline-offset-2">
            Cómo funciona NoWorries
          </Link>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[13px] text-[#fdffea]">
          <Link to="/sobre-nosotros" className="text-[#fdffea] hover:text-[#e3d4b8] transition-colors">
            Sobre nosotros
          </Link>
          <span className="text-[#fdffea]/55">·</span>
          <Link to="/aviso-legal" className="text-[#fdffea] hover:text-[#e3d4b8] transition-colors">
            Aviso legal
          </Link>
          <span className="text-[#fdffea]/55">·</span>
          <Link to="/politica-privacidad" className="text-[#fdffea] hover:text-[#e3d4b8] transition-colors">
            Política de privacidad
          </Link>
          <span className="text-[#fdffea]/55">·</span>
          <Link to="/politica-cookies" className="text-[#fdffea] hover:text-[#e3d4b8] transition-colors">
            Política de cookies
          </Link>
          <span className="text-[#fdffea]/55">·</span>
          <a href="mailto:skald@skaldcraft.com" className="text-[#fdffea] hover:text-[#e3d4b8] transition-colors">
            Contacto
          </a>
        </div>
        <div className="pt-2.5 flex justify-center">
          <p className="text-[12px] font-semibold text-[#fdffea] uppercase tracking-widest">
            © 2026 Skaldcraft
          </p>
        </div>
      </div>
    </footer>

  );
}

export default Footer;
