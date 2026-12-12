import type { Ejercicio, Patron } from '../../dominio/tipos';

/** Ejemplo de cada ejercicio: cómo se hace, paso a paso, y el error más común. */
export interface EjemploEjercicio {
  pasos: string[];
  error: string;
}

type E = [pasos: string[], error: string];

// prettier-ignore
const EJEMPLOS: Record<string, E> = {
  // Empuje horizontal
  'press-banca': [['Acuéstate con los ojos bajo la barra, pies firmes en el suelo y escápulas juntas.', 'Baja la barra controlada hasta tocar la parte baja del pecho, codos a unos 45°.', 'Empuja hacia arriba y un poco hacia atrás hasta estirar los brazos.'], 'Rebotar la barra en el pecho o despegar la cadera del banco.'],
  'press-banca-smith': [['Coloca el banco para que la barra baje a la parte baja del pecho.', 'Quita los seguros girando la barra y baja en 2 segundos.', 'Empuja hasta casi estirar los codos y vuelve a bajar.'], 'Poner el banco muy atrás y bajar la barra al cuello.'],
  'press-banca-mancuernas': [['Siéntate con las mancuernas sobre los muslos y acuéstate llevándolas al pecho.', 'Baja hasta que los codos queden un poco por debajo del banco.', 'Empuja juntando ligeramente las mancuernas arriba.'], 'Abrir demasiado los codos (en cruz), lo que carga el hombro.'],
  'press-inclinado-barra': [['Banco a 30°. Escápulas juntas y pies firmes.', 'Baja la barra a la parte alta del pecho, bajo la clavícula.', 'Empuja hacia arriba en línea recta.'], 'Inclinar el banco a 45° o más: se convierte en ejercicio de hombro.'],
  'press-inclinado-smith': [['Banco a 30° bajo la barra para que baje a la parte alta del pecho.', 'Baja controlado en 2 segundos.', 'Empuja sin bloquear del todo los codos.'], 'Despegar la espalda del banco para mover más peso.'],
  'press-inclinado-mancuernas': [['Banco a 30°, mancuernas a la altura del pecho alto.', 'Baja con los codos a unos 45° del cuerpo.', 'Empuja hacia arriba hasta casi juntar las mancuernas.'], 'Bajar solo la mitad del recorrido.'],
  'press-inclinado-maquina': [['Ajusta el asiento para que las asas queden a la altura del pecho alto.', 'Empuja hasta casi estirar los brazos.', 'Vuelve despacio hasta sentir el estiramiento en el pecho.'], 'Encoger los hombros hacia las orejas al empujar.'],
  'press-pecho-polea': [['Poleas a la altura del pecho, da un paso al frente con un pie adelante.', 'Empuja las asas hacia delante juntándolas.', 'Regresa despacio hasta que las manos queden a la altura del pecho.'], 'Inclinar el cuerpo hacia delante para ayudarte con el peso.'],
  'press-pecho-bandas': [['Pasa la banda por la espalda a la altura de las axilas.', 'Empuja hacia delante hasta estirar los brazos.', 'Vuelve despacio sin dejar que la banda te jale.'], 'Soltar de golpe al volver: pierdes la mitad del trabajo.'],
  'flexiones': [['Manos un poco más abiertas que los hombros, cuerpo en línea recta.', 'Baja el pecho hasta casi tocar el suelo con los codos a 45°.', 'Empuja el suelo hasta estirar los brazos.'], 'Dejar caer la cadera o subir el trasero.'],
  'flexiones-inclinadas': [['Apoya las manos en un banco o mesa firme.', 'Baja el pecho hacia el borde con el cuerpo recto.', 'Empuja hasta estirar los brazos.'], 'Mirar hacia arriba y doblar el cuello.'],
  'flexiones-declinadas': [['Pies sobre un banco, manos en el suelo.', 'Baja controlado hasta casi tocar el suelo con la cara.', 'Empuja manteniendo el abdomen firme.'], 'Dejar que la espalda baja se hunda.'],
  'fondos-paralelas': [['Sujétate con los brazos estirados y el pecho un poco inclinado al frente.', 'Baja hasta que los hombros queden a la altura de los codos.', 'Empuja hasta estirar los brazos.'], 'Bajar demasiado: molesta el hombro.'],

  // Empuje vertical
  'press-militar-barra': [['Barra sobre el pecho alto, manos un poco más abiertas que los hombros.', 'Aprieta glúteos y abdomen y empuja la barra recta hacia arriba, metiendo la cabeza al pasar.', 'Baja controlado al pecho alto.'], 'Arquear mucho la espalda baja para empujar.'],
  'press-hombro-smith': [['Banco casi vertical bajo la barra.', 'Baja la barra hasta la altura de la barbilla.', 'Empuja hasta casi estirar los brazos.'], 'Bajar la barra por detrás de la cabeza.'],
  'press-hombro-mancuernas': [['Sentado con respaldo, mancuernas a la altura de las orejas.', 'Empuja hacia arriba juntándolas un poco.', 'Baja hasta que los codos queden a la altura de los hombros.'], 'Despegar la espalda del respaldo.'],
  'press-hombro-maquina': [['Ajusta el asiento: asas a la altura de los hombros.', 'Empuja hacia arriba sin bloquear los codos.', 'Baja despacio.'], 'Recorrido corto por usar demasiado peso.'],
  'press-arnold': [['Empieza con las mancuernas frente a la cara y las palmas hacia ti.', 'Al empujar, gira las palmas hacia delante.', 'Al bajar, vuelve a girar hasta la posición inicial.'], 'Hacer el giro tan rápido que se pierde el control.'],
  'press-hombro-kettlebell': [['Kettlebell en el hombro, apoyada en el antebrazo.', 'Empuja hacia arriba hasta estirar el brazo, abdomen firme.', 'Baja controlado al hombro. Cambia de lado.'], 'Inclinarse hacia el lado contrario al empujar.'],
  'press-hombro-bandas': [['Pisa la banda y lleva las manos a la altura de los hombros.', 'Empuja hacia arriba hasta estirar los brazos.', 'Baja despacio.'], 'Usar una banda tan dura que no puedes estirar los brazos.'],
  'flexiones-pica': [['Haz una V invertida: manos y pies en el suelo, cadera arriba.', 'Dobla los codos y lleva la cabeza hacia el suelo, entre las manos.', 'Empuja de vuelta.'], 'Bajar la cadera: se convierte en flexión normal.'],

  // Tracción vertical
  'dominadas': [['Cuélgate con las manos un poco más abiertas que los hombros, palmas al frente.', 'Lleva el pecho hacia la barra bajando los codos hacia las costillas.', 'Baja hasta estirar casi del todo los brazos.'], 'Balancearse o hacer medias repeticiones.'],
  'dominadas-supinas': [['Cuélgate con las palmas hacia ti, a la anchura de los hombros.', 'Sube hasta pasar la barbilla sobre la barra.', 'Baja controlado.'], 'Estirar el cuello para "llegar" a la barra.'],
  'dominadas-asistidas-banda': [['Pasa la banda por la barra y apoya una rodilla o pie en ella.', 'Sube llevando el pecho a la barra.', 'Baja despacio hasta estirar los brazos.'], 'Dejar que la banda te lance hacia arriba sin controlar.'],
  'dominadas-negativas': [['Sube con un salto o un banco hasta tener la barbilla sobre la barra.', 'Baja lo más lento que puedas, unos 4–5 segundos.', 'Vuelve a subir con ayuda y repite.'], 'Dejarse caer en el último tramo.'],
  'jalon-pecho': [['Ajusta el rodillo para que sujete tus muslos. Agarre un poco más abierto que los hombros.', 'Jala la barra hacia la parte alta del pecho, llevando los codos abajo.', 'Sube despacio hasta estirar los brazos.'], 'Echarse muy atrás y jalar con el peso del cuerpo.'],
  'jalon-agarre-cerrado': [['Usa el agarre en V o estrecho.', 'Jala hacia el pecho manteniendo el pecho alto.', 'Sube controlado.'], 'Encoger los hombros hacia las orejas.'],
  'jalon-polea-alta': [['De rodillas o sentado, sujeta el asa con una mano.', 'Jala llevando el codo hacia la cadera.', 'Vuelve estirando bien el brazo arriba.'], 'Girar el torso para mover el peso.'],
  'jalon-bandas': [['Ata la banda en alto y arrodíllate frente a ella.', 'Jala hacia el pecho bajando los codos.', 'Regresa despacio.'], 'Jalar solo con los brazos sin bajar los hombros.'],

  // Tracción horizontal
  'remo-barra': [['Pies a la anchura de la cadera, inclina el torso unos 45° con la espalda recta.', 'Jala la barra hacia el ombligo juntando las escápulas.', 'Baja controlado sin perder la postura.'], 'Redondear la espalda baja.'],
  'remo-smith': [['Inclina el torso con la espalda recta, barra a la altura de las rodillas.', 'Jala hacia el ombligo.', 'Baja despacio.'], 'Incorporarse cada vez más en cada repetición.'],
  'remo-mancuerna': [['Apoya una mano y una rodilla en el banco, espalda plana.', 'Jala la mancuerna hacia la cadera, codo pegado.', 'Baja estirando el brazo.'], 'Girar el torso para subir la mancuerna.'],
  'remo-pecho-apoyado-mancuernas': [['Banco a 30–45°, acuéstate boca abajo con una mancuerna en cada mano.', 'Jala ambas hacia la cadera juntando las escápulas.', 'Baja despacio.'], 'Despegar el pecho del banco.'],
  'remo-sentado-polea': [['Siéntate con las rodillas un poco dobladas y la espalda recta.', 'Jala el asa hacia el abdomen, pecho alto.', 'Regresa dejando que los hombros se estiren hacia delante.'], 'Mecerse hacia atrás y hacia delante.'],
  'remo-polea-una-mano': [['De pie o sentado frente a la polea, una mano en el asa.', 'Jala hacia la cadera.', 'Regresa estirando el brazo.'], 'Usar el giro del torso en vez de la espalda.'],
  'remo-invertido-smith': [['Barra a la altura de la cintura, cuélgate debajo con el cuerpo recto.', 'Jala el pecho hacia la barra.', 'Baja hasta estirar los brazos.'], 'Dejar caer la cadera.'],
  'remo-invertido-mesa': [['Acuéstate bajo una mesa firme y sujeta el borde.', 'Jala el pecho hacia la mesa con el cuerpo recto.', 'Baja despacio.'], 'Usar una mesa que se pueda volcar: prueba antes que sea estable.'],
  'remo-kettlebell': [['Apoya una mano en un banco o la rodilla, espalda plana.', 'Jala la kettlebell hacia la cadera.', 'Baja controlado.'], 'Jalar hacia el hombro en vez de la cadera.'],
  'remo-bandas': [['Ata la banda a la altura del pecho o pásala por los pies sentado.', 'Jala hacia el abdomen juntando las escápulas.', 'Regresa despacio.'], 'Soltar la tensión al volver.'],

  // Sentadilla
  'sentadilla': [['Barra sobre los trapecios, pies a la anchura de los hombros con las puntas un poco hacia fuera.', 'Baja llevando la cadera atrás y abajo hasta que los muslos queden paralelos al suelo.', 'Sube empujando el suelo, rodillas en línea con los pies.'], 'Que las rodillas se vayan hacia dentro al subir.'],
  'sentadilla-smith': [['Pies un poco por delante de la barra.', 'Baja hasta que los muslos queden paralelos al suelo.', 'Sube empujando con todo el pie.'], 'Poner los pies justo bajo la barra y levantar los talones.'],
  'sentadilla-frontal': [['Barra sobre los hombros delanteros, codos altos.', 'Baja con el torso muy erguido.', 'Sube manteniendo los codos arriba.'], 'Bajar los codos: la barra se cae hacia delante.'],
  'sentadilla-goblet': [['Sujeta una mancuerna vertical pegada al pecho.', 'Baja entre las rodillas con el torso erguido.', 'Sube empujando el suelo.'], 'Separar la mancuerna del pecho.'],
  'sentadilla-goblet-kettlebell': [['Sujeta la kettlebell por los lados del asa, pegada al pecho.', 'Baja con los codos por dentro de las rodillas.', 'Sube sin inclinarte hacia delante.'], 'Levantar los talones al bajar.'],
  'sentadilla-mancuernas': [['Una mancuerna en cada mano, a los lados.', 'Baja como en una sentadilla normal.', 'Sube con la espalda recta.'], 'Mirar al suelo y redondear la espalda.'],
  'prensa': [['Espalda pegada al respaldo, pies a la anchura de la cadera en el centro de la plataforma.', 'Baja hasta que las rodillas formen unos 90°.', 'Empuja sin bloquear del todo las rodillas.'], 'Bajar tanto que la cadera se despega del asiento.'],
  'sentadilla-bandas': [['Pisa la banda y pásala por los hombros.', 'Baja hasta que los muslos queden paralelos.', 'Sube empujando contra la banda.'], 'Rodillas hacia dentro al subir.'],
  'sentadilla-peso-corporal': [['Pies a la anchura de los hombros, brazos al frente.', 'Baja como si te sentaras en una silla.', 'Sube apretando los glúteos.'], 'Bajar solo un poco: busca al menos el paralelo.'],
  'sentadilla-pistola': [['Sujétate de un poste o marco de puerta, una pierna al frente.', 'Baja con la otra pierna lo más que puedas con control.', 'Sube ayudándote con los brazos lo justo.'], 'Dejar que la rodilla se vaya hacia dentro.'],

  // Bisagra de cadera
  'peso-muerto': [['Barra sobre la mitad del pie, sujétala con los brazos estirados por fuera de las piernas.', 'Pecho arriba, espalda plana; empuja el suelo y lleva la cadera al frente.', 'Baja la barra rozando las piernas.'], 'Redondear la espalda al levantar.'],
  'peso-muerto-rumano': [['De pie con la barra, rodillas un poco dobladas.', 'Lleva la cadera atrás y baja la barra rozando los muslos hasta sentir los isquios.', 'Vuelve llevando la cadera al frente.'], 'Doblar mucho las rodillas: se convierte en sentadilla.'],
  'peso-muerto-rumano-smith': [['Barra a la altura de la cadera, rodillas un poco dobladas.', 'Cadera atrás y baja hasta media espinilla.', 'Sube apretando glúteos.'], 'Despegar la barra del cuerpo.'],
  'peso-muerto-rumano-mancuernas': [['Mancuernas frente a los muslos.', 'Cadera atrás, baja rozando las piernas con la espalda plana.', 'Vuelve llevando la cadera al frente.'], 'Mirar hacia arriba y forzar el cuello.'],
  'peso-muerto-una-pierna': [['Mancuerna en la mano contraria a la pierna de apoyo.', 'Inclina el torso y lleva la pierna libre atrás, en línea con la espalda.', 'Vuelve arriba apretando el glúteo de apoyo.'], 'Abrir la cadera hacia un lado.'],
  'peso-muerto-kettlebell': [['Kettlebell entre los pies.', 'Cadera atrás, sujétala con la espalda plana.', 'Sube llevando la cadera al frente.'], 'Agacharse doblando la espalda en vez de la cadera.'],
  'swing-kettlebell': [['Kettlebell un poco delante de ti, cadera atrás.', 'Pásala entre las piernas y lanza la cadera al frente con fuerza.', 'Deja que suba hasta la altura del pecho y vuelva sola.'], 'Subirla con los brazos en vez de con la cadera.'],
  'hip-thrust-barra': [['Espalda alta apoyada en el banco, barra con protector sobre la cadera.', 'Sube la cadera hasta que el cuerpo quede recto de rodillas a hombros.', 'Aprieta glúteos 1 segundo y baja.'], 'Arquear la espalda baja arriba en vez de usar los glúteos.'],
  'hip-thrust-smith': [['Espalda alta en el banco, barra del Smith sobre la cadera.', 'Sube hasta quedar recto.', 'Aprieta y baja despacio.'], 'Pies demasiado cerca o lejos: busca rodillas a 90° arriba.'],
  'hip-thrust-mancuerna': [['Espalda alta en el banco, mancuerna sobre la cadera.', 'Sube la cadera.', 'Aprieta arriba 1 segundo y baja.'], 'Mover el cuello: mantén la mirada al frente.'],
  'puente-gluteos': [['Boca arriba, rodillas dobladas y pies en el suelo.', 'Sube la cadera apretando glúteos.', 'Baja despacio.'], 'Empujar con la espalda baja.'],
  'pull-through-polea': [['De espaldas a la polea baja, cuerda entre las piernas.', 'Cadera atrás dejando que la cuerda pase.', 'Lleva la cadera al frente y aprieta glúteos.'], 'Jalar con los brazos.'],
  'peso-muerto-bandas': [['Pisa la banda y sujétala con las manos.', 'Cadera atrás con la espalda plana.', 'Sube llevando la cadera al frente.'], 'Redondear la espalda.'],

  // Zancada
  'zancada-mancuernas': [['Una mancuerna en cada mano.', 'Da un paso largo al frente y baja hasta que la rodilla de atrás casi toque el suelo.', 'Empuja con el pie delantero para volver.'], 'Paso demasiado corto: la rodilla se va muy al frente.'],
  'zancada-smith': [['Un pie adelante y otro atrás bajo la barra.', 'Baja recto hasta casi tocar el suelo con la rodilla de atrás.', 'Sube y repite antes de cambiar de pierna.'], 'Inclinar el torso hacia delante.'],
  'sentadilla-bulgara': [['Pie de atrás sobre el banco, mancuernas en las manos.', 'Baja recto con la pierna de delante.', 'Sube empujando con el talón delantero.'], 'Pie de delante demasiado cerca del banco.'],
  'sentadilla-bulgara-smith': [['Pie de atrás sobre el banco bajo la barra.', 'Baja recto.', 'Sube empujando con la pierna de delante.'], 'Hacer fuerza con la pierna de atrás.'],
  'sentadilla-bulgara-corporal': [['Pie de atrás sobre el banco o una silla.', 'Baja hasta que el muslo de delante quede paralelo.', 'Sube con control.'], 'Perder el equilibrio por ir rápido.'],
  'subida-banco': [['Un pie completo sobre el banco.', 'Sube empujando con ese pie sin impulsarte con el de abajo.', 'Baja despacio.'], 'Impulsarse con la pierna del suelo.'],
  'zancada-atras': [['De pie, pies juntos.', 'Da un paso atrás y baja la rodilla hacia el suelo.', 'Vuelve empujando con el pie de delante.'], 'Dejar que la rodilla de delante se vaya hacia dentro.'],

  // Core
  'plancha': [['Antebrazos en el suelo, codos bajo los hombros.', 'Cuerpo recto de cabeza a talones, aprieta glúteos y abdomen.', 'Mantén la posición respirando normal.'], 'Dejar caer la cadera.'],
  'plancha-lateral': [['De lado, apoyado en un antebrazo y el borde del pie.', 'Sube la cadera hasta quedar recto.', 'Mantén y cambia de lado.'], 'Dejar caer la cadera hacia el suelo.'],
  'dead-bug': [['Boca arriba, brazos al techo y rodillas a 90°.', 'Baja un brazo y la pierna contraria sin despegar la espalda baja.', 'Vuelve y cambia de lado.'], 'Arquear la espalda al bajar la pierna.'],
  'crunch': [['Boca arriba, rodillas dobladas, manos en el pecho.', 'Sube los hombros del suelo apretando el abdomen.', 'Baja despacio.'], 'Jalar del cuello con las manos.'],
  'crunch-polea': [['De rodillas frente a la polea alta, cuerda junto a la cabeza.', 'Enróscate llevando los codos a los muslos.', 'Sube despacio.'], 'Sentarse sobre los talones en vez de doblar el tronco.'],
  'elevacion-piernas-colgado': [['Cuélgate de la barra.', 'Sube las piernas (o rodillas) hasta la cadera o más.', 'Baja sin balancearte.'], 'Usar el impulso del balanceo.'],
  'pallof-polea': [['De lado a la polea a la altura del pecho, asa en ambas manos.', 'Empuja las manos al frente sin dejar que el cuerpo gire.', 'Vuelve al pecho y repite.'], 'Dejar que la polea te gire.'],
  'pallof-bandas': [['De lado a la banda atada a la altura del pecho.', 'Empuja al frente resistiendo el giro.', 'Vuelve al pecho.'], 'Estar muy cerca: la banda no hace tensión.'],
  'lenador-polea': [['Polea alta a un lado, sujeta el asa con ambas manos.', 'Jala en diagonal hacia la rodilla contraria girando el tronco.', 'Vuelve despacio.'], 'Hacerlo solo con los brazos.'],
  'caminata-granjero': [['Una mancuerna pesada en cada mano.', 'Camina erguido con pasos cortos, hombros atrás.', 'Camina el tiempo o la distancia indicada.'], 'Inclinarse hacia un lado.'],

  // Aislamiento: pierna
  'extension-cuadriceps': [['Ajusta el respaldo: rodilla alineada con el eje de la máquina.', 'Estira las piernas y aprieta 1 segundo arriba.', 'Baja despacio.'], 'Bajar de golpe.'],
  'sissy-squat': [['Sujétate de algo firme y ponte de puntillas.', 'Lleva las rodillas al frente inclinándote atrás con la cadera recta.', 'Vuelve arriba.'], 'Doblar la cadera: se convierte en sentadilla.'],
  'curl-femoral-sentado': [['Ajusta el rodillo sobre los tobillos y el de los muslos firme.', 'Dobla las rodillas llevando los talones hacia abajo.', 'Vuelve despacio.'], 'Despegar la cadera del asiento.'],
  'curl-femoral-mancuerna': [['Boca abajo en el banco, mancuerna entre los pies.', 'Dobla las rodillas llevando la mancuerna hacia los glúteos.', 'Baja despacio.'], 'Usar demasiado peso: se cae la mancuerna.'],
  'curl-nordico': [['De rodillas, alguien te sujeta los tobillos (o un mueble firme).', 'Inclínate al frente lo más lento posible con la cadera recta.', 'Frena con las manos y vuelve a subir ayudándote.'], 'Doblar la cadera.'],
  'elevacion-gemelos-smith': [['Puntas de los pies sobre un disco o escalón, barra en los hombros.', 'Sube lo más alto posible.', 'Baja hasta estirar bien el talón.'], 'Hacer rebotes cortos.'],
  'elevacion-gemelos-mancuerna': [['Una pierna sobre un escalón, mancuerna en la mano del mismo lado.', 'Sube de puntillas.', 'Baja hasta estirar el talón.'], 'Doblar la rodilla para ayudarte.'],
  'elevacion-gemelos-corporal': [['Puntas sobre un escalón.', 'Sube de puntillas y aguanta 1 segundo.', 'Baja despacio.'], 'Ir rápido sin pausa arriba.'],
  'patada-gluteo-polea': [['Tobillera en la polea baja, apóyate en la máquina.', 'Lleva la pierna atrás apretando el glúteo.', 'Vuelve despacio.'], 'Arquear la espalda baja.'],
  'abduccion-bandas': [['Banda sobre las rodillas, sentado o de pie.', 'Abre las rodillas hacia fuera.', 'Vuelve despacio.'], 'Mover el torso en vez de la cadera.'],
  'aduccion-polea': [['Tobillera en la polea baja, de lado.', 'Lleva la pierna hacia la otra cruzando un poco.', 'Vuelve controlado.'], 'Girar la cadera.'],
  'aduccion-bandas': [['Banda atada en bajo, sujeta al tobillo.', 'Junta la pierna hacia la otra.', 'Vuelve controlado.'], 'Banda sin tensión.'],

  // Aislamiento: pecho y espalda
  'cruce-poleas': [['Poleas altas, un paso al frente.', 'Junta las manos frente a la cadera con los codos un poco doblados.', 'Abre despacio hasta sentir el pecho estirado.'], 'Doblar mucho los codos: se vuelve un press.'],
  'aperturas-mancuernas': [['Acostado, mancuernas arriba con los codos un poco doblados.', 'Abre los brazos hasta que las manos queden a la altura del pecho.', 'Junta de nuevo como si abrazaras un árbol.'], 'Bajar demasiado: carga el hombro.'],
  'pullover-polea': [['Frente a la polea alta, brazos estirados.', 'Baja la barra hasta los muslos sin doblar los codos.', 'Sube despacio.'], 'Doblar los codos y jalar con tríceps.'],
  'pullover-mancuerna': [['Espalda alta cruzada en el banco, mancuerna sobre el pecho.', 'Bájala por detrás de la cabeza con los brazos casi estirados.', 'Vuelve sobre el pecho.'], 'Bajar más de lo que el hombro permite.'],
  'encogimientos-mancuernas': [['Una mancuerna en cada mano.', 'Sube los hombros hacia las orejas.', 'Aguanta 1 segundo y baja.'], 'Girar los hombros en círculos.'],
  'encogimientos-smith': [['Barra delante de los muslos.', 'Sube los hombros recto.', 'Baja despacio.'], 'Doblar los codos.'],

  // Aislamiento: hombros
  'elevaciones-laterales': [['Mancuernas a los lados, codos un poco doblados.', 'Sube los brazos hacia los lados hasta la altura de los hombros.', 'Baja en 2 segundos.'], 'Balancear el cuerpo para subirlas.'],
  'elevaciones-laterales-polea': [['Polea baja al lado contrario de la mano que trabaja.', 'Sube el brazo hasta la altura del hombro.', 'Baja despacio.'], 'Subir por encima del hombro.'],
  'elevaciones-laterales-bandas': [['Pisa la banda y sujeta los extremos.', 'Sube los brazos hacia los lados.', 'Baja despacio.'], 'Encoger los hombros.'],
  'face-pull': [['Polea a la altura de la cara con cuerda.', 'Jala hacia la frente separando las manos y abriendo los codos.', 'Vuelve despacio.'], 'Jalar hacia el pecho en vez de la cara.'],
  'pajaros-mancuernas': [['Inclínate al frente con la espalda recta.', 'Abre los brazos hacia los lados apretando la parte trasera del hombro.', 'Baja despacio.'], 'Juntar las escápulas en vez de usar el hombro.'],

  // Aislamiento: brazos
  'curl-mancuernas': [['De pie, mancuernas a los lados, palmas al frente.', 'Sube doblando los codos sin moverlos de los costados.', 'Baja despacio.'], 'Balancear el cuerpo.'],
  'curl-martillo': [['Mancuernas a los lados, palmas hacia el cuerpo.', 'Sube doblando los codos.', 'Baja despacio.'], 'Adelantar los codos.'],
  'curl-inclinado': [['Banco a 45°, brazos colgando.', 'Sube sin adelantar los codos.', 'Baja hasta estirar del todo.'], 'Despegar la espalda del banco.'],
  'curl-barra-ez': [['Sujeta la barra EZ por la parte curva.', 'Sube doblando los codos.', 'Baja despacio.'], 'Echar la cadera adelante.'],
  'curl-polea': [['Frente a la polea baja con la barra o la cuerda.', 'Sube doblando los codos.', 'Baja controlado.'], 'Mover los codos.'],
  'curl-bandas': [['Pisa la banda.', 'Sube doblando los codos.', 'Baja despacio.'], 'Banda muy suave: busca llegar cerca del fallo.'],
  'extension-triceps-polea': [['Frente a la polea alta, codos pegados al cuerpo.', 'Estira los brazos hacia abajo.', 'Sube hasta 90° sin mover los codos.'], 'Despegar los codos del cuerpo.'],
  'extension-triceps-cabeza-polea': [['De espaldas a la polea, cuerda detrás de la cabeza.', 'Estira los brazos al frente y arriba.', 'Vuelve despacio.'], 'Abrir los codos.'],
  'extension-triceps-mancuerna': [['Sujeta una mancuerna con ambas manos sobre la cabeza.', 'Bájala por detrás de la cabeza.', 'Sube estirando los codos.'], 'Arquear la espalda.'],
  'press-frances-ez': [['Acostado, barra EZ sobre la frente con brazos estirados.', 'Dobla los codos llevando la barra hacia la frente.', 'Estira de nuevo.'], 'Mover los codos hacia delante y atrás.'],
  'extension-triceps-bandas': [['Banda atada en alto.', 'Estira los brazos hacia abajo con los codos pegados.', 'Vuelve despacio.'], 'Encoger los hombros.'],
  'fondos-banco': [['Manos en el borde del banco, piernas al frente.', 'Baja doblando los codos hasta 90°.', 'Empuja hasta estirar los brazos.'], 'Bajar demasiado: molesta el hombro.'],
};

const POR_PATRON: Record<Patron, E> = {
  empuje_horizontal: [['Escápulas juntas y abdomen firme.', 'Baja el peso controlado hacia el pecho.', 'Empuja hasta casi estirar los brazos.'], 'Rebotar o acortar el recorrido.'],
  empuje_vertical: [['Abdomen firme, peso a la altura de los hombros.', 'Empuja hacia arriba.', 'Baja controlado.'], 'Arquear la espalda baja.'],
  traccion_horizontal: [['Espalda recta y pecho alto.', 'Jala hacia el abdomen juntando las escápulas.', 'Regresa estirando los brazos.'], 'Usar el impulso del cuerpo.'],
  traccion_vertical: [['Brazos estirados arriba.', 'Jala llevando los codos hacia las costillas.', 'Regresa despacio.'], 'Balancearse.'],
  sentadilla: [['Pies a la anchura de los hombros.', 'Baja con la cadera atrás y abajo.', 'Sube empujando el suelo.'], 'Rodillas hacia dentro.'],
  bisagra: [['Espalda plana, rodillas un poco dobladas.', 'Lleva la cadera atrás.', 'Vuelve llevando la cadera al frente.'], 'Redondear la espalda.'],
  zancada: [['Un pie adelante y otro atrás.', 'Baja recto.', 'Sube empujando con la pierna de delante.'], 'Paso demasiado corto.'],
  core: [['Abdomen firme.', 'Muévete despacio sin arquear la espalda.', 'Respira normal.'], 'Aguantar la respiración.'],
  aislamiento: [['Fija la articulación que no se mueve.', 'Mueve el peso en todo el recorrido.', 'Baja en 2 segundos.'], 'Usar impulso.'],
};

/** Ejemplo del ejercicio: el suyo propio, o uno general de su patrón si es un ejercicio creado por ti. */
export function ejemploDe(ejercicio: Pick<Ejercicio, 'id' | 'patron'>): EjemploEjercicio & { general: boolean } {
  const propio = EJEMPLOS[ejercicio.id];
  const [pasos, error] = propio ?? POR_PATRON[ejercicio.patron];
  return { pasos, error, general: !propio };
}

export const IDS_CON_EJEMPLO = Object.keys(EJEMPLOS);

/** Búsqueda de video del ejercicio (se abre fuera de la app y necesita internet). */
export const videoDe = (nombre: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${nombre} técnica`)}`;
