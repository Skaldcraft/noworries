import { Helmet } from 'react-helmet-async';
import { ExternalLink } from 'lucide-react';
import Footer from '@/components/Footer';

const AmazonIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '8px' }}>
        <path d="M6.5 8c0 .828.672 1.5 1.5 1.5s1.5-.672 1.5-1.5-.672-1.5-1.5-1.5-1.5.672-1.5 1.5zm10 0c0 .828.672 1.5 1.5 1.5s1.5-.672 1.5-1.5-.672-1.5-1.5-1.5-1.5.672-1.5 1.5zM12 3C6.48 3 2 7.48 2 13s4.48 10 10 10 10-4.48 10-10S17.52 3 12 3zm3.5 13c0 1.93-1.57 3.5-3.5 3.5S8.5 17.93 8.5 16 10.07 12.5 12 12.5s3.5 1.57 3.5 3.5z" fill="currentColor"/>
    </svg>
);

const pills = [
    { emoji: '👨', text: 'Para Papá' },
    { emoji: '👩', text: 'Para Mamá' },
    { emoji: '🎅', text: 'Amigo invisible' },
    { emoji: '💕', text: 'Pareja' },
    { emoji: '🎧', text: 'Adolescentes' },
    { emoji: '✈️', text: 'Viajeros' },
    { emoji: '🍳', text: 'Cocinillas' },
    { emoji: '🐾', text: 'Mascotas' },
    { emoji: '🕹️', text: 'Gamers / Tecnológicos' },
    { emoji: '👴', text: 'Abuelos' },
    { emoji: '🤝', text: 'Mejor amigo/a' },
    { emoji: '✨', text: 'Y muchos más' }
];

function PromotionPage() {
    const canonicalUrl = 'https://noworries.gift/regalos-sin-estres';

    return (
        <div className="min-h-screen bg-[#f9f9f9] px-0 py-0 text-[#444] selection:bg-primary selection:text-white overflow-x-hidden md:px-3 md:py-3 lg:px-6 lg:py-6 xl:px-8 xl:py-8">
            <div className="min-h-screen bg-white md:rounded-[1.5rem] md:shadow-[0_18px_42px_-34px_rgba(28,25,23,0.1)] lg:rounded-[2.5rem] lg:shadow-[0_24px_64px_-40px_rgba(28,25,23,0.14)]">
                <Helmet>
                    <title>Regalos Sin Estrés | noworries.gift</title>
                    <meta name="description" content="Déjate de búsquedas agobiantes. Selección curada de regalos perfectos por perfiles y presupuestos." />
                    <link rel="canonical" href={canonicalUrl} />
                    <meta property="og:title" content="Regalos Sin Estrés | noworries.gift" />
                    <meta property="og:description" content="Déjate de búsquedas agobiantes. Selección curada de regalos perfectos por perfiles y presupuestos." />
                    <meta property="og:url" content={canonicalUrl} />
                </Helmet>

                <style>{`
                    @keyframes nw-fade-down { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
                    @keyframes nw-fade-up { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
                    @keyframes nw-fade-up-sm { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                    @keyframes nw-scale-in { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
                    @keyframes nw-shimmer { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
                    @keyframes nw-bounce-right { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(5px); } }
                    .nw-anim-fade-down { animation: nw-fade-down 0.6s ease-out both; }
                    .nw-anim-fade-up { animation: nw-fade-up 1s cubic-bezier(0, 0.55, 0.45, 1) both; }
                    .nw-anim-fade-up-sm { animation: nw-fade-up-sm 0.8s cubic-bezier(0, 0.55, 0.45, 1) both; }
                    .nw-anim-fade-up-cta { animation: nw-fade-up-sm 0.8s cubic-bezier(0, 0.55, 0.45, 1) 1.5s both; }
                    .nw-anim-fade-up-cta-sub { animation: nw-fade-up-sm 0.8s cubic-bezier(0, 0.55, 0.45, 1) 1.7s both; }
                    .nw-anim-fade-up-inset { animation: nw-fade-up-sm 0.8s cubic-bezier(0, 0.55, 0.45, 1) 1.9s both; }
                    .nw-anim-shimmer { background-size: 180% 180%; animation: nw-shimmer 9s ease-in-out infinite; }
                    .nw-anim-pill { animation: nw-scale-in 0.5s ease-out both; }
                    .nw-anim-bounce-right { animation: nw-bounce-right 1.5s ease-in-out infinite; }
                    .nw-anim-on-view { opacity: 0; animation: nw-fade-up 0.8s cubic-bezier(0, 0.55, 0.45, 1) forwards; }
                    .nw-anim-on-view-scale { opacity: 0; animation: nw-scale-in 0.5s ease-out forwards; }
                    .nw-card-hover { transition: all 0.5s ease; }
                    .nw-card-hover:hover { transform: translateY(-10px); }
                    .nw-btn-hover { transition: all 0.3s ease; }
                    .nw-btn-hover:hover { transform: scale(1.05); }
                    .nw-btn-hover:active { transform: scale(0.95); }
                    @media (prefers-reduced-motion: reduce) {
                        .nw-anim-fade-down, .nw-anim-fade-up, .nw-anim-fade-up-sm, .nw-anim-fade-up-cta, .nw-anim-fade-up-cta-sub, .nw-anim-fade-up-inset,
                        .nw-anim-shimmer, .nw-anim-pill, .nw-anim-bounce-right, .nw-anim-on-view, .nw-anim-on-view-scale { animation: none; opacity: 1; }
                        .nw-card-hover:hover { transform: none; }
                        .nw-btn-hover:hover { transform: none; }
                    }
                `}</style>

                <header className="container mx-auto px-6 pt-7 pb-1.5 sm:pt-8 sm:pb-2 md:pt-9 md:pb-3 flex justify-center">
                    <div className="nw-anim-fade-down" style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
                        <span style={{ fontSize: '1.32rem', color: '#666', fontFamily: "'Outfit', serif", fontWeight: 700, letterSpacing: '0.01em', textTransform: 'lowercase' }}>visita ⮕</span>
                        <a href="https://noworries.gift/" style={{ textDecoration: 'none', color: 'inherit', fontFamily: "'Outfit', serif", fontWeight: 700, fontSize: '1.75rem', letterSpacing: '-0.05em', display: 'inline-block' }}>
                            noworries.gift 🎁
                        </a>
                    </div>
                </header>

                <main>
                    <section className="container mx-auto px-6 pt-7 pb-6 text-center sm:pt-8 sm:pb-8 md:pt-10 md:pb-10 lg:pt-12 lg:pb-10">
                    <h1 className="nw-anim-fade-up font-['Outfit'] font-bold text-[clamp(2rem,6vw,4.25rem)] leading-[1.06] sm:leading-[1.04] mb-4 sm:mb-5 tracking-tight whitespace-normal sm:whitespace-nowrap text-[#1C1917]">
                        El{' '}
                        <span
                            className="bg-clip-text text-transparent nw-anim-shimmer"
                            style={{
                                backgroundImage: 'linear-gradient(135deg, #FBBF24, #D97706, #FBBF24)',
                            }}
                        >
                            Regalo
                        </span>{' '}
                        Ideal en dos{' '}
                        <span
                            className="bg-clip-text text-transparent nw-anim-shimmer"
                            style={{
                                backgroundImage: 'linear-gradient(135deg, #4ADE80, #15803D, #4ADE80)',
                                animationDelay: '0.4s',
                            }}
                        >
                            Clics
                        </span>
                    </h1>

                    <h2 className="nw-anim-fade-up-sm font-['Outfit'] text-[clamp(1.28rem,3.05vw,2.05rem)] font-bold tracking-tight mt-8 sm:mt-9 mb-4 sm:mb-5 text-[#1C1917]"
                        style={{ animationDelay: '0.2s' }}>
                        Deja de buscar. Empieza a encontrar.
                    </h2>

                    <p className="nw-anim-fade-up-sm mx-auto max-w-[44rem] text-[#666] text-[clamp(1rem,2.1vw,1.3rem)] font-normal leading-[1.62] sm:leading-[1.65] mb-6 sm:mb-8"
                        style={{ animationDelay: '0.35s' }}>
                        Navegamos por el caos de Amazon por ti. Una selección corta,<br /> inteligente y directa para que elijas el regalo perfecto<br /> en menos de 2 minutos.
                    </p>

                    <div className="max-w-5xl mx-auto mb-9 sm:mb-12 grid grid-cols-2 sm:grid-cols-4 gap-x-5 sm:gap-x-6 gap-y-2.5 sm:gap-y-3 text-center">
                        {pills.map((pill, i) => (
                            <div
                                key={i}
                                className="nw-anim-pill font-medium text-[1.08rem] sm:text-[1.16rem] text-[#444] flex items-center gap-1.5 sm:gap-2 justify-center"
                                style={{ animationDelay: `${0.1 * i}s` }}
                            >
                                <span className="text-[1.7rem] leading-none">{pill.emoji}</span>
                                <span>{pill.text}</span>
                            </div>
                        ))}
                    </div>

                    <div className="nw-anim-fade-up-cta">
                        <a
                            href="https://noworries.gift/"
                            className="inline-flex w-full max-w-[20rem] sm:w-auto sm:max-w-none sm:min-w-[17rem] justify-center items-center bg-[#228B22] text-white px-8 py-4 rounded-full font-semibold text-[1.05rem] tracking-[0.01em] shadow-[0_12px_26px_-12px_rgba(34,139,34,0.7)] hover:bg-[#1f7a1f] hover:-translate-y-1 hover:shadow-[0_16px_30px_-12px_rgba(34,139,34,0.7)] transition-all duration-300 group"
                        >
                            <AmazonIcon />
                            Regalo rápido
                            <span className="nw-anim-bounce-right ml-2">
                                <ExternalLink size={20} />
                            </span>
                        </a>
                    </div>
                    <p className="nw-anim-fade-up-cta-sub mt-6 text-[#999] italic text-[clamp(0.9rem,2vw,1rem)] font-normal" style={{ textAlign: 'center' }}>
                        Pruébalo, es más rápido y eficiente que preguntarle a tu grupo de WhatsApp.
                    </p>

                    <div className="nw-anim-fade-up-inset mt-5 sm:mt-6 mb-2 pt-7 sm:pt-8 pb-8 sm:pb-10 px-6 sm:px-10 rounded-2xl border border-zinc-200 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.09)] max-w-[56rem] mx-auto text-center">
                        <h2 className="font-['Outfit'] font-bold text-[clamp(1.32rem,3.1vw,2.1rem)] text-center tracking-tight mb-5 text-[#1C1917]">
                            El atajo inteligente entre tú y el regalo ideal
                        </h2>
                        <p className="mx-auto max-w-[40rem] text-[#666] text-[clamp(0.98rem,1.95vw,1.14rem)] font-normal leading-[1.68] text-center">
                            Ni miles de pestañas abiertas ni horas perdidas. Solo los mejores perfiles y presupuestos organizados para que regalar sea, por fin, superfácil.
                        </p>
                    </div>

                </section>

                    <section className="bg-zinc-50 rounded-[5rem_5rem_0_0] pt-10 sm:pt-12 pb-20 sm:pb-24 border-t border-black/5 md:rounded-[3.25rem_3.25rem_1.5rem_1.5rem] lg:rounded-[4.5rem_4.5rem_2.5rem_2.5rem] xl:pt-14 xl:pb-28">
                        <div className="container mx-auto px-6">
                        <span className="nw-anim-on-view block text-center text-[#228B22] font-black tracking-[0.4em] text-sm mb-8 uppercase">
                            NO MÁS ESTRÉS
                        </span>
                        <h2 className="font-['Outfit'] font-bold text-4xl sm:text-6xl text-center mb-8 sm:mb-10 tracking-tighter text-[#1C1917]">Tan simple como práctico</h2>
                        <h3 className="font-['Outfit'] font-bold text-[clamp(1.15rem,2.7vw,1.9rem)] text-center tracking-tight mb-6 text-[#1C1917]">
                            Acierta siempre, incluso con los que «tienen de todo».
                        </h3>
                        <p className="mx-auto max-w-4xl text-center text-[#666] text-[clamp(1rem,2.05vw,1.2rem)] font-normal leading-relaxed mb-12 sm:mb-16">
                            Filtramos las opciones más originales según su personalidad y tu presupuesto.<br /> Menos opciones mediocres, más aciertos memorables. Desde el gran regalo de amor<br /> hasta el pequeño detalle de compromiso.
                        </p>

                        <div className="mt-12 mb-24 mx-auto">
                            <p className=" text-[#666] text-[clamp(1rem,2.1vw,1.3rem)] font-normal leading-[1.65] text-center mb-6 max-w-[44rem] mx-auto">
                                Un regalo menos del que preocuparte, un momento más para disfrutar
                            </p>
                            <a href="https://noworries.gift/" target="_blank" rel="noopener noreferrer" className="block max-w-2xl mx-auto">
                                <video
                                    autoPlay
                                    loop
                                    muted
                                    playsInline
                                    poster="/images/cabecera.jpg"
                                    preload="metadata"
                                    className="w-full rounded-3xl shadow-xl"
                                >
                                    <source src="/images/no-mas-estres.mp4" type="video/mp4" />
                                    Tu navegador no soporta video HTML5
                                </video>
                            </a>
                            <p className=" text-[#666] text-[clamp(0.98rem,1.95vw,1.14rem)] leading-[1.68] text-center mt-5 max-w-[40rem] mx-auto font-normal">
                                Clica en el vídeo, respira hondo y piensa solo en la persona,<br />no en el caos de opciones.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8 items-stretch max-w-5xl mx-auto">
                            {[
                                {
                                    icon: '🎯',
                                    title: 'Define',
                                    lead: 'Define el perfil y tu presupuesto',
                                    desc: 'Dinos para quién buscas y cuánto quieres gastar. Sin cuestionarios eternos, solo lo que importa para empezar.'
                                },
                                {
                                    icon: '✨',
                                    title: 'Filtra',
                                    lead: 'Mira nuestra selección (al grano)',
                                    desc: 'Olvida las 50 pestañas abiertas. Filtramos el caos de Amazon por ti para mostrarte solo 4 o 5 opciones que realmente encajan.'
                                },
                                {
                                    icon: '🎁',
                                    title: 'Acierta',
                                    lead: 'Acierta y olvídate',
                                    desc: 'Elige tu favorito, cómpralo con un clic y disfruta de la tranquilidad de haber encontrado el detalle perfecto sin agobios.'
                                }
                            ].map((feature, i) => (
                                <div
                                    key={i}
                                    className="nw-card-hover bg-white p-8 rounded-[2.25rem] text-center shadow-[0_10px_32px_-16px_rgba(0,0,0,0.08)] border border-black/5 hover:shadow-2xl h-full min-h-[21.5rem] flex flex-col justify-start"
                                    style={{ animation: `nw-fade-up 0.8s cubic-bezier(0,0.55,0.45,1) ${i * 0.2}s both` }}
                                >
                                    <div className="text-5xl mb-6 drop-shadow-lg">{feature.icon}</div>
                                    <h3 className="font-['Outfit'] font-bold text-[1.6rem] mb-4 text-[#1C1917]">{feature.title}</h3>
                                    <p className=" text-[#1C1917] font-semibold leading-snug mb-3 max-w-[30ch] mx-auto text-base">{feature.lead}</p>
                                    <p className=" text-[#666] font-normal leading-relaxed max-w-[33ch] mx-auto text-[1rem]">{feature.desc}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-14 sm:mt-20 text-center">
                            <span className="block text-center text-[#228B22] font-black tracking-[0.4em] text-sm mb-8 uppercase">
                                GARANTÍA NO WORRIES
                            </span>
                            <h2 className="font-['Outfit'] font-bold text-4xl sm:text-6xl text-center mb-6 tracking-tighter text-[#1C1917]">
                                Selección manual libre de estrés
                            </h2>
                            <h3 className="font-['Outfit'] font-bold text-[clamp(1.15rem,2.7vw,1.9rem)] text-center tracking-tight mb-2 text-[#1C1917]">
                                Con las mejores opciones de Amazon
                            </h3>
                        </div>

                            <div className="mt-10 sm:mt-14 text-center">
                            <a
                                href="https://noworries.gift/"
                                className="nw-btn-hover inline-flex w-full max-w-[20rem] sm:w-auto sm:max-w-none sm:min-w-[17rem] justify-center items-center bg-[#228B22] text-white px-8 py-4 rounded-full font-semibold text-[1.05rem] tracking-[0.01em] shadow-[0_12px_26px_-12px_rgba(34,139,34,0.7)] hover:bg-[#1f7a1f] hover:-translate-y-1 hover:shadow-[0_16px_30px_-12px_rgba(34,139,34,0.7)] transition-all duration-300"
                            >
                                <AmazonIcon />
                                ¡Busco un regalo!
                            </a>
                            <p className="mt-6 text-[#999] italic text-[clamp(0.9rem,2vw,1rem)] max-w-2xl mx-auto font-normal">
                                Desde «Mi suegra es difícil» hasta «Mi pareja tiene de todo». Tenemos el perfil exacto.
                            </p>
                        </div>
                        </div>
                    </section>
                </main>

                <div className="md:rounded-b-[1.5rem] lg:rounded-b-[2.5rem] overflow-hidden bg-[#1C1917]">
                    <Footer />
                </div>
            </div>
        </div>
    );
}

export default PromotionPage;