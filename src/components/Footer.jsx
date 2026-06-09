import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="bg-foreground text-muted-foreground py-8 sm:py-10 border-t border-border/10 mt-12">
      <div className="max-w-[1100px] mx-auto px-6 text-center space-y-3">
        <p className="text-[13px] leading-relaxed max-w-xl mx-auto text-[#F4F1E8]/90">
          Los enlaces de esta web son de Amazon y son de afiliado. Si compras desde ellos, podemos ganar una pequeña comisión, y tú pagas exactamente lo mismo.
        </p>
        <div>
          <Link to="/como-funciona" className="text-[13px] text-[#F4F1E8] hover:text-[#C8E63A] transition-colors underline underline-offset-2">
            Cómo funciona NoWorries
          </Link>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[13px] text-[#F4F1E8]/85">
          <Link to="/aviso-legal" className="text-[#F4F1E8] hover:text-[#C8E63A] transition-colors">
            Aviso legal
          </Link>
          <span className="text-[#F4F1E8]/30">·</span>
          <Link to="/politica-privacidad" className="text-[#F4F1E8] hover:text-[#C8E63A] transition-colors">
            Política de privacidad
          </Link>
          <span className="text-[#F4F1E8]/30">·</span>
          <Link to="/politica-cookies" className="text-[#F4F1E8] hover:text-[#C8E63A] transition-colors">
            Política de cookies
          </Link>
        </div>
        <div className="pt-2.5 flex justify-center">
          <p className="text-[12px] font-semibold text-[#F4F1E8]/75 uppercase tracking-widest">
            © 2026 Skaldcraft
          </p>
        </div>
      </div>
    </footer>

  );
}

export default Footer;
