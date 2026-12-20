import { Link } from 'react-router-dom';
import { AMAZON_CONFIG } from '@/config';
import { getEnglishDisclosure } from '@/data/english-site-content';

function Footer() {
  const isEnglish = AMAZON_CONFIG.SITE_VARIANT === 'en';
  return (
    <footer className="bg-foreground text-[#fdffea] py-8 sm:py-10 border-t border-border/10 mt-12">
      <div className="max-w-[1100px] mx-auto px-6 text-center space-y-3">
        <p className="text-[13px] leading-relaxed max-w-xl mx-auto text-[#fdffea]">
          {isEnglish
            ? getEnglishDisclosure(AMAZON_CONFIG.MARKET)
            : 'Los enlaces de esta web son de Amazon y son de afiliado. Si compras desde ellos, podemos ganar una pequeña comisión, y tú pagas exactamente lo mismo.'}
        </p>
        <div>
          <Link to={isEnglish ? '/how-it-works' : '/como-funciona'} className="text-[13px] text-[#fdffea] hover:text-[#e3d4b8] transition-colors underline underline-offset-2">
            {isEnglish ? 'How NoWorries works' : 'Cómo funciona NoWorries'}
          </Link>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[13px] text-[#fdffea]">
          <Link to={isEnglish ? '/about-us' : '/sobre-nosotros'} className="text-[#fdffea] hover:text-[#e3d4b8] transition-colors">
            {isEnglish ? 'About us' : 'Sobre nosotros'}
          </Link>
          <span className="text-[#fdffea]/55">·</span>
          <Link to={isEnglish ? '/legal-notice' : '/aviso-legal'} className="text-[#fdffea] hover:text-[#e3d4b8] transition-colors">
            {isEnglish ? 'Legal notice' : 'Aviso legal'}
          </Link>
          <span className="text-[#fdffea]/55">·</span>
          <Link to={isEnglish ? '/privacy-policy' : '/politica-privacidad'} className="text-[#fdffea] hover:text-[#e3d4b8] transition-colors">
            {isEnglish ? 'Privacy policy' : 'Política de privacidad'}
          </Link>
          <span className="text-[#fdffea]/55">·</span>
          <Link to={isEnglish ? '/cookie-policy' : '/politica-cookies'} className="text-[#fdffea] hover:text-[#e3d4b8] transition-colors">
            {isEnglish ? 'Cookie policy' : 'Política de cookies'}
          </Link>
        </div>
        <div className="pt-2.5 flex justify-center">
          <p className="text-[12px] font-semibold text-[#fdffea] uppercase tracking-widest">
            © {new Date().getFullYear()} Skaldcraft
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
