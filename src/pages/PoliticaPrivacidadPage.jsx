/* eslint-disable no-unused-vars */
import LegalPageLayout from '@/components/LegalPageLayout';

const sections = [
  {
    title: '1. Responsable del tratamiento',
    body: [
      'Identidad del Responsable: Ángel González Palenzuela',
      'Nombre comercial: noworries.gift',
      'NIF/CIF: 38078911L',
      'Dirección: Avenida de los telares, 30, 33401, Avilés, Asturias',
      'Correo electrónico: skald@skaldcraft.com',
      'Actividad: Recomendación de productos y regalos a través de programas de afiliación.'
    ]
  },
  {
    title: '2. Datos que se recogen',
    body: [
      'Como cualquier sitio web, el servidor de alojamiento puede registrar datos técnicos de acceso, como la dirección IP, el tipo de dispositivo o el navegador, para el funcionamiento y la seguridad del sitio. Solo si aceptas la categoría Analíticas, Google Tag Manager (GTM-PLFGPH3F) podrá recoger datos de navegación con fines estadísticos a través de Google Analytics 4 (G-NTXV4LLQK8), la herramienta de medición configurada en su contenedor.',
      'Tus preferencias de uso, como favoritos o filtros, pueden guardarse en tu propio navegador.',
      'Esta web no dispone de formularios de contacto ni sistemas de suscripción, por lo que no se recaban nombres, correos electrónicos ni teléfonos de forma directa.'
    ]
  },
  {
    title: '3. Finalidad del tratamiento',
    body: [
      'Solo si aceptas la categoría Analíticas se cargará Google Tag Manager (GTM-PLFGPH3F) para recoger métricas de navegación mediante Google Analytics 4 (G-NTXV4LLQK8), la herramienta de medición configurada en su contenedor. Actualmente no se recogen métricas con herramientas de marketing.',
      'Los datos técnicos de acceso se tratan solo para el funcionamiento y la seguridad del sitio.',
      'También se usa para garantizar el correcto funcionamiento de los enlaces de afiliados de Amazon y el seguimiento de las compras adscritas.'
    ]
  },
  {
    title: '4. Base legal',
    body: [
      'La cookie técnica que guarda tu elección de consentimiento es necesaria para recordar tus preferencias. La carga de Google Tag Manager y de Google Analytics 4 (G-NTXV4LLQK8), la herramienta de medición de su contenedor solo se realiza con tu consentimiento previo para la categoría Analíticas. Si en el futuro se activa alguna herramienta de marketing, solo se cargará con tu consentimiento previo.'
    ]
  },
  {
    title: '5. Destinatarios',
    body: [
      'Amazon Services Europe: al hacer clic en un enlace de afiliado, Amazon utiliza cookies propias para rastrear la venta y atribuir la comisión correspondiente.',
      'Hosting: Hostinger, que proporciona el espacio para el funcionamiento de la web.',
      'Herramientas de análisis: Google Tag Manager (GTM-PLFGPH3F, Google), solo tras aceptar la categoría Analíticas; Google Analytics 4 (G-NTXV4LLQK8), la herramienta de medición configurada en su contenedor podrá tratar datos de navegación. Herramientas de marketing: actualmente ninguna.'
    ]
  },
  {
    title: '6. Derechos sobre tus datos',
    body: [
      'Cualquier persona tiene derecho a obtener confirmación sobre si en noworries.gift estamos tratando datos personales que le conciernen.',
      'Puedes solicitar el acceso, rectificación, supresión, limitación u oposición al tratamiento.',
      'Para ejercer estos derechos, escribe a skald@skaldcraft.com adjuntando una fotocopia de tu DNI para acreditar tu identidad.',
      'También tienes derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD).'
    ]
  },
  {
    title: '7. Secreto y seguridad',
    body: [
      'noworries.gift se compromete al uso y tratamiento de los datos respetando su confidencialidad.',
      'La web incluye un certificado SSL que garantiza que la transmisión de datos entre el servidor y el usuario sea cifrada y segura.'
    ]
  },
  {
    title: '8. Afiliados y terceros',
    body: [
      'La web ofrece contenidos patrocinados y enlaces de afiliados de Amazon.',
      'La información que aparece en esos enlaces es facilitada por los propios anunciantes, por lo que no se asume responsabilidad por posibles inexactitudes.',
      'Toda relación contractual que el usuario formalice con Amazon se entiende realizada única y exclusivamente entre el usuario y Amazon.'
    ]
  }
];

function PoliticaPrivacidadPage() {
  return (
    <LegalPageLayout
      title="Política de privacidad | noworries.gift"
      description="Política de privacidad de noworries.gift sobre datos, finalidad, base legal, derechos y seguridad."
      intro="Aquí se explica qué datos se recogen, para qué se usan y cómo puedes ejercer tus derechos."
      sections={[
        ...sections,
        {
          title: '9. Última actualización',
          body: ['17 de diciembre de 2026.']
        }
      ]}
    />
  );
}

export default PoliticaPrivacidadPage;
