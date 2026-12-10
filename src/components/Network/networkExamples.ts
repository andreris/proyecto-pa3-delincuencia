import type { CommunityCategory } from '../../../server/src/community';

interface NetworkExample {
  id: string;
  category: CommunityCategory;
  district: string;
  time: string;
  title: string;
  description: string;
}

export const NETWORK_EXAMPLES: NetworkExample[] = [
  {
    id: 'ejemplo-01', category: 'robo', district: 'Miraflores', time: '18:40',
    title: 'Robo de una mochila en un paradero',
    description: 'Una persona reporta que su mochila desapareció mientras esperaba el bus. El aviso describe el lugar y la hora aproximada.'
  },
  {
    id: 'ejemplo-02', category: 'incendio', district: 'Barranco', time: '18:16',
    title: 'Humo en un local comercial',
    description: 'Vecinos observan humo cerca de un local cerrado. En este ejemplo, los bomberos acordonan la entrada para revisar el origen.'
  },
  {
    id: 'ejemplo-03', category: 'asalto', district: 'Surquillo', time: '17:58',
    title: 'Asalto reportado cerca de un mercado',
    description: 'Un comerciante avisa que una persona fue amenazada para quitarle su bolso. El reporte no identifica a la víctima.'
  },
  {
    id: 'ejemplo-04', category: 'accidente', district: 'Jesús María', time: '17:25',
    title: 'Choque leve en un cruce',
    description: 'Dos autos quedaron detenidos cerca de la esquina tras un choque menor. Un carril quedó disponible para circular.'
  },
  {
    id: 'ejemplo-05', category: 'acoso', district: 'Lince', time: '16:47',
    title: 'Aviso de acoso en una zona comercial',
    description: 'Una persona pidió ayuda en un negocio después de que alguien la siguiera varias cuadras. El aviso omite datos personales.'
  },
  {
    id: 'ejemplo-06', category: 'arma', district: 'La Victoria', time: '16:04',
    title: 'Reporte de amenaza armada',
    description: 'Comerciantes comunican una posible amenaza cerca de una esquina. En este ejemplo, una patrulla llega a verificar el aviso.'
  },
  {
    id: 'ejemplo-07', category: 'robo', district: 'San Miguel', time: '15:38',
    title: 'Robo de una bicicleta junto a una plaza',
    description: 'El propietario reporta que su bicicleta ya no estaba en el estacionamiento al volver de una tienda cercana.'
  },
  {
    id: 'ejemplo-08', category: 'incendio', district: 'Pueblo Libre', time: '15:02',
    title: 'Amago de incendio en un taller',
    description: 'Trabajadores salen del taller al notar humo y llaman a bomberos. El aviso de muestra se actualiza cuando se controla el humo.'
  },
  {
    id: 'ejemplo-09', category: 'accidente', district: 'San Borja', time: '14:41',
    title: 'Choque menor junto a una ciclovía',
    description: 'Un auto quedó detenido cerca de la ciclovía tras un choque. El aviso indica que el paso peatonal continúa libre.'
  },
  {
    id: 'ejemplo-10', category: 'asalto', district: 'Breña', time: '14:08',
    title: 'Asalto reportado en una calle comercial',
    description: 'Un vecino avisa que le quitaron sus pertenencias al salir de una tienda. El reporte describe el entorno sin señalar a ninguna persona.'
  }
];
