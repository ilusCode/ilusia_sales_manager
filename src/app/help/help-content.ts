import { IconName } from '../icon';
import { Section } from '../users/permissions';

/** Who may see an entry: those who may see that section; `users`, only administrators. */
export type HelpAudience = Section | 'users';

/** The colours of the app's labels: the plain one, and the four others. */
export type BadgeLook = 'warning' | 'info' | 'success' | 'danger' | 'neutral';

export interface HelpEntry {
  /** As it is called in the app. */
  title: string;
  /** What it means or does, in a sentence or two. */
  text: string;
  /** Without it, for everyone. */
  audience?: HelpAudience;
  /** Only for who may change things in that section, since its button needs it. */
  needsEdit?: boolean;
}

export interface IconEntry extends HelpEntry {
  icon: IconName;
}

/** A label as the app shows it: its text, or only its icon, in its colour. */
export interface StateEntry extends HelpEntry {
  look: BadgeLook;
  icon?: IconName;
}

export interface SectionEntry extends HelpEntry {
  icon: IconName;
  /** The colour of its tile in the menu. */
  color: string;
}

/** The buttons with an icon, which say what they do when the pointer rests on them. */
export const ICONS: readonly IconEntry[] = [
  { icon: 'plus', title: 'Nuevo', text: 'Crea algo nuevo: una venta, un pedido, un cliente…' },
  {
    icon: 'add',
    title: 'Agregar',
    text: 'Pone el producto en la venta, el pedido o la entrada que estás haciendo.',
  },
  { icon: 'minus', title: 'Quitar uno', text: 'Resta una pieza de ese producto.' },
  { icon: 'edit', title: 'Modificar', text: 'Abre lo que elegiste para cambiar sus datos.' },
  {
    icon: 'delete',
    title: 'Eliminar o quitar',
    text: 'Borra algo, como una imagen, un pago o un anticipo hecho por error. Pide confirmarlo.',
  },
  {
    icon: 'cancel',
    title: 'Cancelar',
    text: 'Cancela una venta, un pedido o una entrada. No se borra: queda guardado como cancelado y los productos regresan al inventario.',
  },
  { icon: 'close', title: 'Cerrar', text: 'Cierra la ventana abierta, igual que la tecla Esc.' },
  { icon: 'back', title: 'Volver', text: 'Regresa a la lista de donde llegaste.' },
  {
    icon: 'refresh',
    title: 'Actualizar',
    text: 'Vuelve a abrir la app con los datos y la versión más recientes. Lo que no guardaste se pierde.',
  },
  {
    icon: 'reminder',
    title: 'Avisos (la campana)',
    text: 'Junta lo que necesita atención: ventas vencidas, pedidos atrasados o de hoy y clientes por contactar.',
  },
  { icon: 'key', title: 'Cambiar mi contraseña', text: 'Pide la actual y la nueva dos veces.' },
  { icon: 'power', title: 'Salir', text: 'Cierra tu sesión en este equipo.' },
  { icon: 'menu', title: 'Más', text: 'En el teléfono, abre las demás secciones y tu perfil.' },
  { icon: 'previous', title: 'Anterior y siguiente', text: 'Cambian de página en las listas.' },
  {
    icon: 'payment',
    title: 'Registrar pago',
    text: 'Anota lo que el cliente paga de una venta pendiente, o el anticipo de un pedido.',
  },
  {
    icon: 'whatsapp',
    title: 'WhatsApp',
    text: 'Abre WhatsApp con el mensaje ya escrito, para cobrar o avisar de un pedido. Tú lo envías.',
  },
  {
    icon: 'receipt',
    title: 'Comprobante',
    text: 'Muestra el ticket con el logo, para verlo o descargarlo en PDF.',
  },
  { icon: 'print', title: 'Imprimir', text: 'Imprime la página o la guarda como PDF.' },
  { icon: 'download', title: 'Descargar', text: 'Guarda la lista o el reporte en Excel o PDF.' },
  {
    icon: 'share',
    title: 'Compartir',
    text: 'Envía el comprobante por otra app, como WhatsApp o el correo, donde se puede.',
  },
  {
    icon: 'barcode',
    title: 'Código de barras',
    text: 'En los buscadores, puedes escanear el código. En el inventario, descarga las etiquetas para imprimir.',
  },
  {
    icon: 'discount',
    title: 'Descuento',
    text: 'En una venta, quita pesos a cada pieza de un producto, o marca que se aplicó un descuento.',
  },
  {
    icon: 'return',
    title: 'Devolver productos',
    text: 'En una venta pagada, anota el dinero que se regresó y, si quieres, regresa los productos al inventario.',
    audience: 'sales',
    needsEdit: true,
  },
  {
    icon: 'deliver',
    title: 'Entregar',
    text: 'Entrega un pedido, todo o una parte: se hace la venta y los productos salen del inventario.',
    audience: 'orders',
    needsEdit: true,
  },
  {
    icon: 'check',
    title: 'Ya lo contacté',
    text: 'Marca que ya le recordaste al cliente la entrega de su pedido.',
    audience: 'orders',
    needsEdit: true,
  },
  {
    icon: 'noAnswer',
    title: 'No contesta',
    text: 'Anota que el cliente no contestó; la app te lo recuerda cada cierto tiempo.',
    audience: 'orders',
    needsEdit: true,
  },
  {
    icon: 'newCustomer',
    title: 'Nuevo cliente',
    text: 'Da de alta a un cliente sin salir de la venta o del pedido.',
    audience: 'customers',
    needsEdit: true,
  },
  {
    icon: 'createCategory',
    title: 'Crear categoría',
    text: 'Agrega una categoría nueva para los productos.',
    audience: 'inventory',
    needsEdit: true,
  },
  {
    icon: 'main',
    title: 'Hacer principal',
    text: 'Elige la imagen del producto que se ve en las listas.',
    audience: 'inventory',
    needsEdit: true,
  },
  {
    icon: 'expense',
    title: 'Registrar gasto',
    text: 'Anota el efectivo que sale de la caja, como un pago a un proveedor.',
    audience: 'cash',
    needsEdit: true,
  },
  {
    icon: 'cash',
    title: 'Contar efectivo',
    text: 'Compara lo que hay en la caja con lo que debería haber.',
    audience: 'cash',
    needsEdit: true,
  },
  {
    icon: 'backup',
    title: 'Respaldar ahora',
    text: 'Guarda una copia de todos los datos en este momento.',
    audience: 'backups',
    needsEdit: true,
  },
  {
    icon: 'current',
    title: 'Marcar como listo',
    text: 'Pasa el pedido a «Listo para entregar» cuando ya está preparado.',
    audience: 'orders',
    needsEdit: true,
  },
  {
    icon: 'restore',
    title: 'Regresar a por preparar',
    text: 'Devuelve a «Por preparar» un pedido marcado como listo por error.',
    audience: 'orders',
    needsEdit: true,
  },
  {
    icon: 'restore',
    title: 'Todavía no lo contacto',
    text: 'En un pedido, deshace «Ya lo contacté», para que vuelva a avisarte.',
    audience: 'orders',
    needsEdit: true,
  },
  {
    icon: 'restore',
    title: 'Restaurar',
    text: 'Deja todo como estaba en ese respaldo. Solo los administradores.',
    audience: 'users',
  },
];

/** The labels that say how something is going. */
export const STATES: readonly StateEntry[] = [
  {
    look: 'info',
    title: 'Pendiente de pago',
    text: 'La venta todavía tiene algo por pagar.',
    audience: 'sales',
  },
  {
    look: 'warning',
    icon: 'scheduled',
    title: 'Vence hoy',
    text: 'Hoy es el último día para pagar la venta.',
    audience: 'sales',
  },
  {
    look: 'info',
    icon: 'scheduled',
    title: 'Vence pronto',
    text: 'El pago de la venta vence en los próximos 3 días.',
    audience: 'sales',
  },
  {
    look: 'danger',
    icon: 'expired',
    title: 'Vencida',
    text: 'Ya pasó el día en que se tenía que pagar.',
    audience: 'sales',
  },
  {
    look: 'warning',
    title: 'Cancelada',
    text: 'La venta se canceló; sus productos regresaron al inventario.',
    audience: 'sales',
  },
  {
    look: 'warning',
    title: 'Con devolución',
    text: 'Se devolvió una parte de la venta. Si se devolvió todo, dice «Devuelta».',
    audience: 'sales',
  },
  {
    look: 'success',
    title: 'Descuento',
    text: 'La venta se hizo con un descuento.',
    audience: 'sales',
  },
  {
    look: 'info',
    icon: 'pending',
    title: 'Por preparar',
    text: 'El pedido todavía no está listo.',
    audience: 'orders',
  },
  {
    look: 'success',
    icon: 'current',
    title: 'Listo para entregar',
    text: 'El pedido ya está preparado y espera al cliente.',
    audience: 'orders',
  },
  {
    look: 'info',
    icon: 'partial',
    title: 'Entregado en parte',
    text: 'Ya se entregó una parte del pedido; el resto sigue pendiente.',
    audience: 'orders',
  },
  {
    look: 'neutral',
    icon: 'deliver',
    title: 'Entregado',
    text: 'El pedido se entregó completo.',
    audience: 'orders',
  },
  {
    look: 'warning',
    icon: 'cancel',
    title: 'Cancelado',
    text: 'El pedido se canceló; ya no aparta productos.',
    audience: 'orders',
  },
  {
    look: 'warning',
    icon: 'scheduled',
    title: 'Se entrega hoy',
    text: 'El pedido se entrega hoy y todavía no es la hora.',
    audience: 'orders',
  },
  {
    look: 'info',
    icon: 'scheduled',
    title: 'Se entrega pronto',
    text: 'El pedido se entrega en los próximos 3 días.',
    audience: 'orders',
  },
  {
    look: 'danger',
    icon: 'expired',
    title: 'Atrasado',
    text: 'Ya pasó la fecha y hora de entrega del pedido.',
    audience: 'orders',
  },
  {
    look: 'danger',
    title: 'Agotado',
    text: 'No queda ninguna pieza del producto.',
    audience: 'inventory',
  },
  {
    look: 'warning',
    title: 'Existencia baja',
    text: 'Quedan las piezas mínimas que pusiste al producto, o menos.',
    audience: 'inventory',
  },
  {
    look: 'success',
    icon: 'current',
    title: 'Vigente',
    text: 'El descuento se puede usar hoy.',
    audience: 'discounts',
  },
  {
    look: 'info',
    icon: 'scheduled',
    title: 'Programado',
    text: 'El descuento empieza más adelante.',
    audience: 'discounts',
  },
  {
    look: 'neutral',
    icon: 'expired',
    title: 'Vencido',
    text: 'Ya pasó la fecha final del descuento.',
    audience: 'discounts',
  },
  {
    look: 'neutral',
    icon: 'inactive',
    title: 'Inactivo',
    text: 'El descuento está apagado, aunque esté en sus fechas.',
    audience: 'discounts',
  },
  {
    look: 'info',
    icon: 'pending',
    title: 'Día en curso',
    text: 'El día todavía no termina; la caja se ve en vivo.',
    audience: 'cash',
  },
  {
    look: 'success',
    icon: 'closed',
    title: 'Corte hecho',
    text: 'El día ya terminó y su corte se cerró solo.',
    audience: 'cash',
  },
  {
    look: 'success',
    icon: 'current',
    title: 'El efectivo cuadra',
    text: 'Lo que se contó es lo que debía haber.',
    audience: 'cash',
  },
  {
    look: 'warning',
    icon: 'alert',
    title: 'Faltan o sobran',
    text: 'Lo que se contó no es lo que debía haber; al pasar el puntero dice cuánto.',
    audience: 'cash',
  },
  {
    look: 'neutral',
    icon: 'cash',
    title: 'Efectivo sin contar',
    text: 'Todavía nadie contó el efectivo de ese día.',
    audience: 'cash',
  },
];

/** The sections of the menu, in its order. */
export const SECTIONS_HELP: readonly SectionEntry[] = [
  {
    icon: 'home',
    color: '#00022c',
    title: 'Inicio',
    text: 'El resumen del día: lo vendido hoy, los pedidos por entregar y los productos por agotarse.',
  },
  {
    icon: 'cart',
    color: '#1a5cff',
    title: 'Ventas',
    text: 'Cobrar productos, ver las ventas hechas y lo que los clientes deben en «Pendientes de pago». Una venta puede pagarse con varias formas, quedar pendiente o en mensualidades.',
    audience: 'sales',
  },
  {
    icon: 'deliver',
    color: '#6f2fe8',
    title: 'Pedidos',
    text: 'Lo que un cliente encarga para entregarse después: anticipos, fecha de entrega, avisos para contactarlo y entregas completas o en partes.',
    audience: 'orders',
  },
  {
    icon: 'inventory',
    color: '#00a3ad',
    title: 'Inventario',
    text: 'Los productos con su precio, costo y existencia; las entradas de mercancía, las etiquetas y la lista de compras.',
    audience: 'inventory',
  },
  {
    icon: 'customers',
    color: '#f07818',
    title: 'Clientes',
    text: 'Los datos de cada cliente, lo que debe y lo que ha comprado.',
    audience: 'customers',
  },
  {
    icon: 'discount',
    color: '#f03030',
    title: 'Descuentos',
    text: 'Porcentajes, pesos o precio de costo, para toda la venta, una categoría o ciertos productos, con fechas.',
    audience: 'discounts',
  },
  {
    icon: 'cash',
    color: '#24a32b',
    title: 'Caja',
    text: 'El corte de cada día por forma de pago, los gastos y el conteo del efectivo.',
    audience: 'cash',
  },
  {
    icon: 'report',
    color: '#d18f00',
    title: 'Reportes',
    text: 'Cómo le fue al negocio en un periodo: ventas, ganancia, gastos, lo más vendido y el inventario.',
    audience: 'reports',
  },
  {
    icon: 'history',
    color: '#f5348c',
    title: 'Historial',
    text: 'Cada cambio, con su fecha y quién lo hizo. Nadie puede borrarlo.',
    audience: 'history',
  },
  {
    icon: 'backup',
    color: '#1f8fe0',
    title: 'Respaldos',
    text: 'Copias de todos los datos, cada 10 minutos si hubo cambios, o cuando las pides.',
    audience: 'backups',
  },
  {
    icon: 'user',
    color: '#4b5ad8',
    title: 'Usuarios',
    text: 'Quién entra a la app, su rol y qué puede hacer cada empleado en cada sección.',
    audience: 'users',
  },
];

/** The words of the app that may not be obvious. */
export const WORDS: readonly HelpEntry[] = [
  {
    title: 'Folio',
    text: 'El número de cada cosa, en una etiqueta azul: V-0001 ventas, P-0001 pedidos, E-0001 entradas y D-0001 descuentos.',
  },
  {
    title: 'Público en general',
    text: 'Una venta sin cliente. Se paga completa en el momento; no puede quedar pendiente.',
    audience: 'sales',
  },
  {
    title: 'Pendiente de pago',
    text: 'Forma de pago para dejar a deber una venta, con un abono ahora o sin él.',
    audience: 'sales',
  },
  {
    title: 'Abono',
    text: 'Una parte de lo que se debe, pagada antes de terminar de pagarlo.',
    audience: 'sales',
  },
  {
    title: 'Plazos',
    text: 'Lo que se debe, partido en 2 a 6 pagos mensuales sin intereses.',
    audience: 'sales',
  },
  {
    title: 'Combinado',
    text: 'Pagar una misma venta con varias formas, como parte en efectivo y parte con tarjeta.',
    audience: 'sales',
  },
  {
    title: 'Anticipo',
    text: 'Lo que el cliente paga de un pedido antes de recibirlo; al entregarlo solo se cobra el resto.',
    audience: 'orders',
  },
  {
    title: 'Apartado',
    text: 'Las piezas reservadas para los pedidos abiertos, que ya no se pueden vender a alguien más.',
    audience: 'inventory',
  },
  {
    title: 'Existencia y disponible',
    text: 'Existencia son las piezas que hay; disponible, las que se pueden vender: la existencia menos lo apartado.',
    audience: 'inventory',
  },
  {
    title: 'Existencia mínima',
    text: 'Las piezas con las que el producto ya se avisa como por agotarse.',
    audience: 'inventory',
  },
  {
    title: 'SKU',
    text: 'El código de cada producto que pone la app: tres letras de la categoría y un número, como HOG-004.',
    audience: 'inventory',
  },
  {
    title: 'Entrada',
    text: 'Mercancía que llega a la tienda: sube la existencia y actualiza el costo.',
    audience: 'inventory',
  },
  {
    title: 'Corte de caja',
    text: 'Lo que entró y salió en el día, por forma de pago. Se cierra solo cuando termina el día.',
    audience: 'cash',
  },
  {
    title: 'Gasto',
    text: 'Efectivo que se saca de la caja para pagar algo.',
    audience: 'cash',
  },
  {
    title: 'Ganancia',
    text: 'Lo vendido menos el costo de lo vendido y los gastos.',
    audience: 'reports',
  },
  {
    title: 'Funciones',
    text: 'La columna de las tablas con los botones de cada fila.',
  },
  {
    title: 'Administrador y empleado',
    text: 'El administrador puede todo. El empleado, solo lo que un administrador le dio en cada sección.',
  },
  {
    title: 'Ver y Modificar',
    text: 'Lo que un empleado puede en cada sección. Con «Ver» la sección se muestra sin los botones que cambian algo; con «Modificar» se puede todo en ella. Reportes e Historial solo tienen «Ver», y en Respaldos el nivel alto se llama «Crear».',
  },
];
