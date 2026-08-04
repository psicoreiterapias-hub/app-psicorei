/**
 * Frases adicionales del manual Goiz → preguntas infantiles.
 * Se fusionan con TECHNICAL_TO_PLAIN_QUESTION en lexicon.ts
 */
import { childQuestion, childQuestionShort } from "./simple-question";

export const EXTRA_SYMPTOM_PHRASES: Record<string, string> = {
  // Digestivo
  constipación: childQuestion("te cuesta hacer popó o vas poco al baño"),
  constipacion: childQuestion("te cuesta hacer popó o vas poco al baño"),
  "reflujo gastroesofágico": childQuestion(
    "después de comer te sube ardor o comida hacia la garganta"
  ),
  "reflujo gastroesofagico": childQuestion(
    "después de comer te sube ardor o comida hacia la garganta"
  ),
  regurgitación: childQuestion("te regresa la comida hacia la boca"),
  regurgitacion: childQuestion("te regresa la comida hacia la boca"),
  "mala absorción de nutrientes": childQuestion(
    "comes normal pero te sientes débil o bajas de peso"
  ),
  "retardo en el vaciamiento gástrico": childQuestion(
    "después de comer sientes la panza muy llena por mucho rato"
  ),
  "boca seca": childQuestion("sientes la boca seca con frecuencia"),
  "aftas bucales": childQuestion("te salen llagas o úlceras en la boca"),
  caries: childQuestion("te duelen los dientes o tienes caries"),
  gingivitis: childQuestion("te sangran o duelen las encías"),
  halitosis: childQuestion("tienes mal aliento con frecuencia"),
  bruxismo: childQuestion("aprietas o rechinan los dientes al dormir"),
  odinofagia: childQuestionShort("te duele tragar"),
  odinofagea: childQuestionShort("te duele tragar"),
  "hemorragia gingival": childQuestion("te sangran las encías al cepillarte"),
  "tos productiva": childQuestion("al toser te sale flema o mocos"),
  "tos (paroxística)": childQuestion(
    "tienes tos fuerte que te ahoga o no te deja respirar"
  ),
  "tos paroxistica": childQuestion(
    "tienes tos fuerte que te ahoga o no te deja respirar"
  ),
  rinorrea: childQuestion("se te escurre la nariz con frecuencia"),
  rinorrrea: childQuestion("se te escurre la nariz con frecuencia"),
  "aumento de secreción traqueobronquiales": childQuestion(
    "tienes mucha flema o mocos en el pecho"
  ),
  broncoconstricción: childQuestion("sientes el pecho apretado o te cuesta respirar"),
  broncoconstriccion: childQuestion("sientes el pecho apretado o te cuesta respirar"),
  pleuresia: childQuestionShort("te duele el pecho al respirar o toser"),

  // Dolor (términos del manual)
  lumbalgia: childQuestionShort("te duele la espalda baja"),
  cervicalgia: childQuestionShort("te duele el cuello"),
  odontalgia: childQuestionShort("te duelen los dientes"),
  coxalgia: childQuestionShort("te duele la cadera"),
  "dolor retrocular": childQuestionShort("te duele detrás del ojo"),
  "dolor perianal": childQuestionShort("te duele cerca del ano"),
  "dolor renoureteral": childQuestion(
    "te duele un lado de la espalda baja cuando haces pipí"
  ),
  "dolor de miembros pélvicos": childQuestion(
    "te duele abajo, en la zona íntima o entre las piernas"
  ),
  "dolor de miembros pelvicos": childQuestion(
    "te duele abajo, en la zona íntima o entre las piernas"
  ),
  "dolor de mp": childQuestion("te duele abajo, en la zona íntima o entre las piernas"),
  "dolor de mt": childQuestionShort("te duelen los músculos"),
  "dolor posterior de mp": childQuestion(
    "te duele la parte de atrás, abajo, cerca de la zona íntima"
  ),

  // Urinario / genital
  hematuria: childQuestion("tu pipí sale con sangre o color rojo"),
  "micción dolorosa": childQuestion("te arde o duele cuando haces pipí"),
  "miccion dolorosa": childQuestion("te arde o duele cuando haces pipí"),
  "incontinencia urinaria": childQuestion("a veces se te escapa la pipí"),
  "retención de orina": childQuestion(
    "te cuesta empezar a hacer pipí o sientes que no vacías bien"
  ),
  "retencion de orina": childQuestion(
    "te cuesta empezar a hacer pipí o sientes que no vacías bien"
  ),
  "goteo terminal": childQuestion("después de hacer pipí sigue goteando un poco"),
  verrugas: childQuestion("te salen verrugas en la piel"),
  "verrugas genitales": childQuestion("te salen verrugas o bultitos en la zona íntima"),

  // General / sistema
  "malestar general": childQuestion("te sientes mal o sin energía casi todo el día"),
  sudoración: childQuestion("sudas mucho, incluso sin hacer ejercicio"),
  sudoracion: childQuestion("sudas mucho, incluso sin hacer ejercicio"),
  somnolencia: childQuestion("tienes mucho sueño durante el día"),
  anemia: childQuestion("te sientes muy débil o te cansas con poco esfuerzo"),
  arritmia: childQuestion("sientes que el corazón late raro, muy fuerte o irregular"),
  taquicardia: childQuestion("sientes el corazón muy acelerado"),
  bradicardia: childQuestion("sientes el corazón muy lento o débil"),
  "hipertensión arterial": childQuestion(
    "te han dicho que tienes la presión alta o sientes la cabeza muy pesada"
  ),
  "hipertension arterial": childQuestion(
    "te han dicho que tienes la presión alta o sientes la cabeza muy pesada"
  ),
  hiperglicemia: childQuestion(
    "tienes mucha sed, muchas ganas de hacer pipí o mucha hambre"
  ),
  polifagia: childQuestion("tienes mucha hambre todo el tiempo"),
  polidipsia: childQuestion("tienes mucha sed todo el tiempo"),
  cefelea: childQuestionShort("te duele la cabeza"),
  diarrrea: childQuestion("haces popó líquido o vas al baño muchas veces"),

  // Neurológico / mental
  "rigidez de nuca": childQuestion("te cuesta mover el cuello o te duele mucho"),
  "confusión mental": childQuestion(
    "te cuesta pensar claro o te confundes con facilidad"
  ),
  "confusion mental": childQuestion(
    "te cuesta pensar claro o te confundes con facilidad"
  ),
  desconcentración: childQuestion("te cuesta prestar atención o concentrarte"),
  desconcentracion: childQuestion("te cuesta prestar atención o concentrarte"),
  amnesia: childQuestion("se te olvidan cosas que acabas de hacer o decir"),
  "amnesia temporal": childQuestion("se te olvidan cosas de hace poco"),
  "pérdida de la memoria a corto plazo": childQuestion(
    "se te olvidan cosas que pasaron hace poco"
  ),
  "perdida de la memoria a corto plazo": childQuestion(
    "se te olvidan cosas que pasaron hace poco"
  ),
  "parálisis facial": childQuestion(
    "un lado de la cara se siente débil o cuesta moverlo"
  ),
  "paralisis facial": childQuestion(
    "un lado de la cara se siente débil o cuesta moverlo"
  ),
  ceguera: childQuestion("ves borroso o no ves bien"),
  "alteraciones visuales": childQuestion("ves borroso o notas cambios en la vista"),

  // Emocional
  agresividad: childQuestion("te enojas o pegas con mucha facilidad"),
  "baja autoestima": childQuestion("te sientes mal contigo mismo con frecuencia"),
  "alteraciones del sueño": childQuestion(
    "duermes mal, te cuesta dormir o te despiertas mucho"
  ),
  "alteraciones del estado de ánimo": childQuestion(
    "te sientes triste, irritable o de mal humor sin saber por qué"
  ),
  "alteraciones del estado de animo": childQuestion(
    "te sientes triste, irritable o de mal humor sin saber por qué"
  ),
  "alteraciones en el estado de ánimo": childQuestion(
    "te sientes triste, irritable o de mal humor sin saber por qué"
  ),
  "alteracion peristáltica": childQuestion(
    "tu panza se mueve raro o sientes cambios en la digestión"
  ),

  // Piel / ojos
  conjuntivitis: childQuestion("te pican, lloran o se ponen rojos los ojos"),
  cianosis: childQuestion("tus labios o uñas se ven azules o morados"),
  costras: childQuestion("te salen costras en la piel"),
  "pie de atleta": childQuestion("te pica o te raja la piel entre los dedos del pie"),
  hirsutismo: childQuestion("te crece mucho vello donde antes no tenías"),

  // Ginecológico
  "alteraciones menstruales": childQuestion(
    "tu periodo llega irregular o muy diferente de lo normal"
  ),
  "irregularidad de los ciclos menstruales": childQuestion(
    "tu periodo no llega cuando debería o cambia mucho"
  ),
  metrorragias: childQuestion("sangras fuera de los días de tu periodo"),
  "metrorragias irregulares": childQuestion("sangras fuera de los días de tu periodo"),
  polimenorrea: childQuestion("tu periodo llega muy seguido"),
  hipermenorrea: childQuestion("en tu periodo sangras mucho más de lo normal"),
  "inflamación parotídea": childQuestion(
    "te hincha la mejilla o la zona cerca de la oreja"
  ),
  "inflamacion parotidea": childQuestion(
    "te hincha la mejilla o la zona cerca de la oreja"
  ),

  // Otros
  "propensión a infecciones": childQuestion("te enfermas seguido"),
  "propension a infecciones": childQuestion("te enfermas seguido"),
  adinamia: childQuestion("te sientes sin fuerzas para moverte"),
  "infarto al miocardio": childQuestion(
    "te duele mucho el pecho o el brazo y te falta el aire"
  ),
  "úlcera de decúbito": childQuestion(
    "tienes llagas en la piel por estar mucho acostado"
  ),
  "ulcera de decubito": childQuestion(
    "tienes llagas en la piel por estar mucho acostado"
  ),
  "movimiento descoordinado": childQuestion(
    "te cuesta coordinar los movimientos o caminas torpe"
  ),
  "parálisis muscular": childQuestion("algún músculo se siente débil o cuesta moverlo"),
  "paralisis muscular": childQuestion("algún músculo se siente débil o cuesta moverlo"),
  "parálisis muscular ascendente": childQuestion(
    "sientes las piernas flojas o débiles y eso va subiendo hacia el resto del cuerpo"
  ),
};
