/* eslint-disable no-unused-vars */
import LegalPageLayout from '@/components/LegalPageLayout';

const sections = [
  {
    title: '1. Identificación del responsable',
    body: [
      'En esta página encontrarás la información legal que regula el uso de esta web y la relación entre las personas usuarias y el titular de noworries.gift.',
      'Esta web, https://noworries.gift/, se ajusta a la Ley Orgánica 3/2018, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD), al Reglamento General de Protección de Datos (RGPD) y a la Ley 34/2002, de servicios de la sociedad de la información (LSSI).'
    ]
  },
  {
    title: '2. Datos del titular',
    body: [
      'Titular: Ángel González Palenzuela',
      'NIF/CIF: 38078911L',
      'Correo electrónico: skald@skaldcraft.com',
      'Domicilio: Avenida de los telares, 30, 33401, Avilés, Asturias',
      'Actividad: Recomendación de productos y regalos a través de programas de afiliación.'
    ]
  },
  {
    title: '3. Objeto y uso de la web',
    body: [
      'noworries.gift recomienda productos y regalos y enlaza a tiendas de terceros. En esta web no se vende ningún producto ni se formaliza ninguna compra: no hay carrito, pago ni condiciones de contratación propias. Toda compra se realiza en la web del vendedor, con sus propias condiciones.',
      'El acceso a esta web no supone el inicio de una relación comercial con noworries.gift.',
      'Tienes que utilizar el sitio, sus servicios y contenidos conforme a la ley, la buena fe y el orden público. Queda prohibido usar la web con fines ilícitos o que perjudiquen su normal funcionamiento.'
    ]
  },
  {
    title: '4. Afiliación y publicidad',
    body: [
      'Los productos que se muestran en esta web contienen enlaces de afiliado y llevan a Amazon (principalmente amazon.es).',
      'Como afiliado de Amazon, el titular obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables según las condiciones del programa de afiliados de Amazon.',
      'Si compras a través de estos enlaces, noworries.gift recibe una pequeña comisión, pero tú pagas exactamente lo mismo.',
      'Los pedidos, los precios, la disponibilidad, la atención al cliente y las condiciones de venta se rigen por las políticas de Amazon. La información de productos y precios puede variar; prevalece la que figure en Amazon en el momento de la compra.'
    ]
  },
  {
    title: '5. Propiedad intelectual e industrial',
    body: [
      'Los contenidos de esta web (textos, diseño y selección de recomendaciones) pertenecen a su titular o se usan con autorización. Queda prohibida su reproducción, distribución o modificación total o parcial sin autorización.',
      'Las marcas, imágenes y nombres de productos mencionados pertenecen a sus respectivos titulares y se muestran solo con fines informativos y de recomendación.'
    ]
  },
  {
    title: '6. Protección de datos y cookies',
    body: [
      'El tratamiento de datos personales se explica en la política de privacidad de esta web. El uso de cookies, el consentimiento para las analíticas y cómo cambiar tu elección con el botón «Gestionar cookies» se explican en la política de cookies.',
      'La comunicación entre tu navegador y la web usa un canal cifrado mediante HTTPS.'
    ]
  },
  {
    title: '7. Garantías y responsabilidad',
    body: [
      'noworries.gift procura que la información sea correcta y esté actualizada, pero no garantiza la disponibilidad permanente de la web ni la ausencia de errores en contenidos facilitados por terceros.',
      'El titular no responde de los daños derivados de la falta de disponibilidad de la web, de la presencia de malware ajeno a su control o de los servicios y contenidos de terceros enlazados, sin perjuicio de los derechos que la normativa reconozca a las personas usuarias.'
    ]
  },
  {
    title: '8. Enlaces externos',
    body: [
      'La web enlaza a sitios y contenidos de terceros, principalmente Amazon.es, para facilitar el acceso a los productos recomendados.',
      'Al salir de noworries.gift, se aplican las condiciones, la política de privacidad y la política de cookies del sitio de destino.'
    ]
  },
  {
    title: '9. Ley aplicable y jurisdicción',
    body: [
      'Las relaciones entre noworries.gift y las personas usuarias se someten a la legislación española. En caso de conflicto, serán competentes los juzgados y tribunales que correspondan conforme a la normativa aplicable, incluidos los derechos de las personas consumidoras a acudir a los tribunales de su domicilio cuando la ley así lo prevea.'
    ]
  },
  {
    title: '10. Contacto',
    body: [
      'Si tienes cualquier duda sobre este aviso legal, escribe a skald@skaldcraft.com.'
    ]
  }
];

function AvisoLegalPage() {
  return (
    <LegalPageLayout
      title="Aviso legal | noworries.gift"
      description="Aviso legal de noworries.gift: datos del titular, uso de la web, afiliación de Amazon, propiedad intelectual y ley aplicable."
      intro="Última actualización: 17 de diciembre de 2026."
      sections={sections}
    />
  );
}

export default AvisoLegalPage;
