import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="bg-foreground text-[#4A4438] py-8 sm:py-10 border-t border-border/10 mt-12">
      <div className="max-w-[1100px] mx-auto px-6 text-center space-y-3">
        <p className="text-[13px] leading-relaxed max-w-xl mx-auto text-[#4A4438]">
          Los enlaces de esta web son de Amazon y son de afiliado. Si compras desde ellos, podemos ganar una pequeña comisión, y tú pagas exactamente lo mismo.
        </p>
        <div>
          <Link to="/como-funciona" className="text-[13px] text-[#2F2A22] hover:text-[#7EA100] transition-colors underline underline-offset-2">
            Cómo funciona NoWorries
          </Link>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[13px] text-[#4A4438]">
          <Link to="/aviso-legal" className="text-[#2F2A22] hover:text-[#7EA100] transition-colors">
            Aviso legal
          </Link>
          <span className="text-[#A59C8E]">·</span>
          <Link to="/politica-privacidad" className="text-[#2F2A22] hover:text-[#7EA100] transition-colors">
            Política de privacidad
          </Link>
          <span className="text-[#A59C8E]">·</span>
          <Link to="/politica-cookies" className="text-[#2F2A22] hover:text-[#7EA100] transition-colors">
            Política de cookies
          </Link>
        </div>
        <div className="pt-2.5 flex justify-center">
          <p className="text-[12px] font-semibold text-[#6D6558] uppercase tracking-widest">
            © 2026 Skaldcraft
          </p>
        </div>
      </div>
    </footer>

  );
}

export default Footer;
