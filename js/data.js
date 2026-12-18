(function (global) {
  "use strict";

  const SKILLS_DATA = [
    // =========================================================================
    // 1. HABILIDADES PRINCIPALES (NÚCLEO TÉCNICO)
    // =========================================================================
    {
      id: "1.1",
      category: "principales",
      title: "Control y primer toque",
      subtitle: "Recepción limpia, control orientado y resolución bajo presión.",
      spaces: ["cancha", "parque", "casa"],
      optional: false,
      levels: {
        principiante: {
          focus: "Amortiguar el balón para que no se te escape lejos y dejarlo listo para tu siguiente acción en un solo gesto.",
          drills: [
            {
              id: "1.1-p1",
              title: "Control suave contra pared",
              meta: "3 series x 20 repeticiones · Casa / Parque",
              desc: "Pasa suave a una pared a 3-4 metros y frena el balón con el borde interno sin que rebote más de un paso."
            },
            {
              id: "1.1-p2",
              title: "Control orientado a un cono",
              meta: "4 series x 10 por lado · Parque / Cancha",
              desc: "Recibe un pase (o autopase) y, en el mismo primer toque, empuja el balón hacia la derecha o izquierda para salir caminando."
            },
            {
              id: "1.1-p3",
              title: "Recepción de balón alto sencillo",
              meta: "3 series x 12 repeticiones · Parque / Cancha",
              desc: "Lanza el balón con las manos hacia arriba y amortígualo con el empeine o el muslo antes de que dé dos botes."
            }
          ]
        },
        conocedor: {
          focus: "Perfilar el cuerpo antes de recibir (escaneo previo), absorber la energía del pase y atacar el espacio libre con el primer contacto.",
          drills: [
            {
              id: "1.1-c1",
              title: "Escaneo + control orientado en 2 direcciones",
              meta: "4 series x 12 rep · Cancha / Parque",
              desc: "Antes de que vuelva el pase de la pared, gira la cabeza para leer una referencia detrás y orienta el control hacia el lado contrario con el exterior o interior."
            },
            {
              id: "1.1-c2",
              title: "Control bajo presión simulada (límite 1.5s)",
              meta: "4 series x 8 rep · Cancha / Parque",
              desc: "Recibe un pase tenso de media distancia, oriéntalo para superar un cono-marca y ejecuta pase o tiro antes de 1.5 segundos."
            },
            {
              id: "1.1-c3",
              title: "Amortiguación aérea y salida rápida",
              meta: "3 series x 10 rep · Cancha / Parque",
              desc: "Balón picado o largo: absorbe con empeine/interior en caída y encadena conducción explosiva de 5 metros."
            }
          ]
        }
      }
    },
    {
      id: "1.2",
      category: "principales",
      title: "Pase y golpeo",
      subtitle: "Pase corto, pase alto, pase al hueco, tiro potente, tiro con efecto y tiro libre.",
      spaces: ["cancha", "parque", "casa"],
      optional: false,
      levels: {
        principiante: {
          focus: "Colocar bien el pie de apoyo al lado del balón y golpear en el centro de la pelota para lograr precisión antes que fuerza.",
          drills: [
            {
              id: "1.2-p1",
              title: "Pase corto firme a un objetivo",
              meta: "3 series x 25 pases · Casa / Parque",
              desc: "A 4-6 metros de una pared o marca, golpea con el borde interno manteniendo el tobillo firme y la mirada en el balón al impactar."
            },
            {
              id: "1.2-p2",
              title: "Tiro potente básico al arco",
              meta: "3 series x 10 tiros · Cancha",
              desc: "Conduce 3 pasos y golpea con los cordones (empeine) apuntando a las esquinas bajas, sin echar el cuerpo hacia atrás."
            },
            {
              id: "1.2-p3",
              title: "Pase alto para superar un obstáculo",
              meta: "3 series x 10 rep · Parque / Cancha",
              desc: "Coloca el pie de apoyo un poco más atrás y golpea debajo del balón para elevarlo sobre una zona marcada de 10-15 metros."
            }
          ]
        },
        conocedor: {
          focus: "Variar superficies de contacto (empeine total, interior con rosca, exterior) ajustando el ángulo de aproximación y el peso del pase.",
          drills: [
            {
              id: "1.2-c1",
              title: "Pase tenso + pase al hueco con ventaja",
              meta: "4 series x 10 rep · Cancha",
              desc: "Alterna pase raso firme al pie con pase filtrado en diagonal que muera en la zona de carrera de un supuesto extremo."
            },
            {
              id: "1.2-c2",
              title: "Definición tras conducción: potencia vs efecto",
              meta: "3 series x 8 tiros · Cancha",
              desc: "Desde la frontal del área, alterna golpeo seco de empeine al primer palo y rosca con interior al segundo palo."
            },
            {
              id: "1.2-c3",
              title: "Balón parado: tiro libre con barrera de conos",
              meta: "2 series x 8 ejecuciones · Cancha",
              desc: "Trabaja la rutina previa, pasos de carrera y punto de impacto lateral para superar la altura de barrera y caer rápido."
            }
          ]
        }
      }
    },
    {
      id: "1.3",
      category: "principales",
      title: "Conducción y regate",
      subtitle: "Balón pegado al pie, cambios de dirección, amagues y regate en espacios reducidos.",
      spaces: ["cancha", "parque", "casa"],
      optional: false,
      levels: {
        principiante: {
          focus: "Dar toques cortos para llevar el balón cerca del cuerpo mientras levantas la vista entre cada 2 o 3 contactos.",
          drills: [
            {
              id: "1.3-p1",
              title: "Zigzag suave entre 5 conos",
              meta: "4 pasadas · Casa / Parque / Cancha",
              desc: "Lleva el balón usando interior y exterior de ambos pies rodeando cada marca sin que se aleje más de medio metro."
            },
            {
              id: "1.3-p2",
              title: "Cambio de dirección con recorte simple",
              meta: "3 series x 10 giros · Casa / Parque",
              desc: "Avanza 4 metros, frena el balón con la planta o el interior y gira 180 grados para volver al punto de inicio."
            },
            {
              id: "1.3-p3",
              title: "Amague de cuerpo básico",
              meta: "3 series x 8 por lado · Parque / Casa",
              desc: "Frente a un cono, inclina el hombro hacia un lado sin tocar el balón y sal hacia el lado opuesto con el exterior."
            }
          ]
        },
        conocedor: {
          focus: "Conducción en velocidad con cambios de ritmo (frenado-arranque), fintas de torso y protección en espacios reducidos.",
          drills: [
            {
              id: "1.3-c1",
              title: "Caja reducida 3x3m: toques rápidos + salida",
              meta: "4 series x 30 seg · Casa / Parque",
              desc: "Combina pisadas, croqueta y arrastre dentro del cuadro; a la señal, acelera 5 metros protegiendo el balón."
            },
            {
              id: "1.3-c2",
              title: "Duelo 1v1 simulado: amague + cambio de ritmo",
              meta: "4 series x 6 por perfil · Parque / Cancha",
              desc: "Ataca un cono a ritmo medio, ejecuta finta (bicicleta o amague de tiro) y explota a máxima velocidad en los siguientes 4 metros."
            },
            {
              id: "1.3-c3",
              title: "Conducción de contraataque con cabeza arriba",
              meta: "4 pasadas de 25m · Cancha",
              desc: "Conduce con el exterior a alta velocidad tocando cada 2-3 zancadas y manteniendo visión periférica constante."
            }
          ]
        }
      }
    },
    {
      id: "1.4",
      category: "principales",
      title: "Ambos perfiles (pierna inhábil)",
      subtitle: "Uso funcional de la pierna no dominante en control, pase, regate y definición.",
      spaces: ["cancha", "parque", "casa"],
      optional: false,
      levels: {
        principiante: {
          focus: "Perder el miedo a usar tu pierna menos hábil en acciones simples: controlar y dar pases cortos seguros.",
          drills: [
            {
              id: "1.4-p1",
              title: "Pared exclusiva con pierna inhábil",
              meta: "3 series x 20 toques · Casa / Parque",
              desc: "Realiza controles y pases suaves solo con tu pierna menos hábil a 3 metros de la pared."
            },
            {
              id: "1.4-p2",
              title: "Conducción de ida y vuelta alternada",
              meta: "4 pasadas · Parque / Casa",
              desc: "Ve hacia adelante conduciendo solo con la pierna inhábil y regresa alternando ambos pies."
            },
            {
              id: "1.4-p3",
              title: "Definición cercana con pie inhábil",
              meta: "3 series x 8 tiros · Cancha",
              desc: "Desde dentro del área, busca remates rasos colocados con el borde interno de tu pierna menos hábil."
            }
          ]
        },
        conocedor: {
          focus: "Volver impredecible tu juego eliminando la dependencia de un perfil al recibir bajo presión y definir en ángulo cerrado.",
          drills: [
            {
              id: "1.4-c1",
              title: "Secuencia 2:1 (dos acciones inhábiles por una hábil)",
              meta: "4 series x 12 rep · Casa / Parque",
              desc: "En pared rápida a un toque y dos toques, fuerza que la mayoría de controles orientados y pases tensos salgan con el perfil débil."
            },
            {
              id: "1.4-c2",
              title: "Recorte hacia adentro y tiro con inhábil",
              meta: "3 series x 8 rep · Cancha",
              desc: "Partiendo desde banda, amaga salir por fuera, recorta hacia el centro y finaliza al segundo palo con tu pierna no dominante."
            },
            {
              id: "1.4-c3",
              title: "Cambio de orientación medio (15-20m)",
              meta: "3 series x 10 envíos · Cancha",
              desc: "Controla con la pierna hábil y envía pase tenso elevado de 15-20 metros con el empeine de la inhábil."
            }
          ]
        }
      }
    },

    // =========================================================================
    // 2. HABILIDADES SECUNDARIAS (FÍSICO Y LECTURA DE JUEGO)
    // =========================================================================
    {
      id: "2.1",
      category: "secundarias",
      title: "Velocidad y explosividad",
      subtitle: "Sprints cortos, aceleraciones/frenadas, pliometría y agilidad lateral.",
      spaces: ["cancha", "parque", "casa"],
      optional: false,
      levels: {
        principiante: {
          focus: "Aprender a arrancar rápido en los primeros 5 metros y frenar de forma segura doblando rodillas y cadera.",
          drills: [
            {
              id: "2.1-p1",
              title: "Aceleraciones cortas de 10 metros",
              meta: "5 pasadas (descanso 45s) · Parque / Cancha",
              desc: "Arranca inclinando el cuerpo hacia adelante, corre fuerte 10 metros y desacelera suavemente en los últimos 3."
            },
            {
              id: "2.1-p2",
              title: "Desplazamiento lateral entre dos puntos",
              meta: "4 series x 20 seg · Casa / Parque",
              desc: "Separa dos marcas a 3 metros, desplázate lateralmente bajando el centro de gravedad sin cruzar los pies."
            },
            {
              id: "2.1-p3",
              title: "Saltos suaves a un pie (estabilidad)",
              meta: "3 series x 6 por pierna · Casa / Parque",
              desc: "Salta hacia adelante aterrizando con rodilla estable y manteniendo el equilibrio 2 segundos."
            }
          ]
        },
        conocedor: {
          focus: "Potencia reactiva en los primeros 3 apoyos, desaceleración excéntrica y cambios de dirección a alta velocidad con estímulo.",
          drills: [
            {
              id: "2.1-c1",
              title: "Sprints 5-10-5 con frenado agresivo",
              meta: "4 pasadas (descanso 60s) · Parque / Cancha",
              desc: "Acelera 5m, clava frenado bajando cadera, gira 180 grados, sprinta 10m y vuelve 5m al máximo."
            },
            {
              id: "2.1-c2",
              title: "Pliometría reactiva + sprint de 10m",
              meta: "4 series x 4 saltos + sprint · Parque / Cancha",
              desc: "Realiza 4 saltos laterales rápidos con mínimo contacto en el suelo y sal inmediatamente en sprint lineal."
            },
            {
              id: "2.1-c3",
              title: "Arranque reactivo con balón",
              meta: "4 series x 4 rep · Cancha / Parque",
              desc: "De espaldas al objetivo, gira explosivo al escuchar una señal (o soltar el balón) y conduce 12 metros a máxima velocidad."
            }
          ]
        }
      }
    },
    {
      id: "2.2",
      category: "secundarias",
      title: "Resistencia y fuerza aplicada",
      subtitle: "Aguante hasta el minuto 90, fuerza de piernas, core y lucidez bajo fatiga.",
      spaces: ["cancha", "parque", "casa"],
      optional: false,
      levels: {
        principiante: {
          focus: "Construir base aeróbica y fuerza básica de piernas y abdomen para no quedarte sin aire ni piernas en el segundo tiempo.",
          drills: [
            {
              id: "2.2-p1",
              title: "Intervalos suaves 30s trote / 30s caminata",
              meta: "10 a 12 minutos · Parque / Cancha",
              desc: "Alterna 30 segundos de carrera fluida con 30 segundos caminando para acostumbrar al corazón a esfuerzos intermitentes."
            },
            {
              id: "2.2-p2",
              title: "Circuito base: sentadilla + zancada + plancha",
              meta: "3 vueltas · Casa / Parque",
              desc: "12 sentadillas controladas, 8 zancadas por pierna y 25 segundos de plancha abdominal. Descansa 60s entre vueltas."
            }
          ]
        },
        conocedor: {
          focus: "Capacidad de repetir sprints (RSA), fuerza unilateral excéntrica y precisión técnica con pulsaciones altas.",
          drills: [
            {
              id: "2.2-c1",
              title: "RSA (Repeated Sprint Ability) + pase preciso",
              meta: "2 bloques x 6 rep (20s descanso) · Cancha / Parque",
              desc: "Sprint de 20m, trote de vuelta y ejecuta inmediatamente 2 pases tensos a un objetivo manteniendo la precisión bajo fatiga."
            },
            {
              id: "2.2-c2",
              title: "Fuerza unilateral: búlgara + puente glúteo + anti-rotación",
              meta: "3 series · Casa / Parque",
              desc: "8 sentadillas búlgaras por pierna (bajada en 3s), 12 puentes a una pierna y 30s de plancha con toque de hombros."
            }
          ]
        }
      }
    },
    {
      id: "2.3",
      category: "secundarias",
      title: "Juego sin balón y defensa",
      subtitle: "Desmarques, ocupación de espacios, perfil corporal y cobertura defensiva.",
      spaces: ["cancha", "parque"],
      optional: false,
      levels: {
        principiante: {
          focus: "No quedarte quieto mirando la pelota: muévete para ofrecer una línea de pase clara y, al defender, colócate de lado sin lanzarte.",
          drills: [
            {
              id: "2.3-p1",
              title: "Desmarque en 'L' hacia espacio libre",
              meta: "3 series x 8 movimientos · Parque / Cancha",
              desc: "Simula acercarte a un rival (cono) y luego corre en diagonal hacia un lado libre para pedir el balón."
            },
            {
              id: "2.3-p2",
              title: "Postura defensiva de perfil (temporización)",
              meta: "3 series x 6 pasadas · Parque / Cancha",
              desc: "Retrocede en diagonal con rodillas semiflexionadas, un pie más adelantado que el otro, sin cruzar las piernas."
            }
          ]
        },
        conocedor: {
          focus: "Manipular la atención del marcador con movimientos de distracción, cerrar líneas de pase interiores y orientar al rival hacia la banda.",
          drills: [
            {
              id: "2.3-c1",
              title: "Desmarque de ruptura a espalda de línea",
              meta: "4 series x 6 rep · Cancha",
              desc: "Fija al marcador con paso hacia el poseedor, lee el momento en que el pasador levanta la cabeza y ataca el espacio a la espalda."
            },
            {
              id: "2.3-c2",
              title: "Acoso + cierre de línea de pase",
              meta: "3 series x 6 rep · Cancha / Parque",
              desc: "Aproxima rápido en los primeros 3 metros, frena a distancia de brazo y perfila el cuerpo para negar el carril central."
            }
          ]
        }
      }
    },
    {
      id: "2.4",
      category: "secundarias",
      title: "Visión de juego y toma de decisiones",
      subtitle: "Lectura del entorno, anticipación y rapidez decisional.",
      spaces: ["cancha", "parque", "casa"],
      optional: false,
      levels: {
        principiante: {
          focus: "Mirar alrededor antes de que llegue el balón para saber si tienes espacio para girar o si conviene pasar de primera.",
          drills: [
            {
              id: "2.4-p1",
              title: "Chequeo de hombro antes de recibir",
              meta: "3 series x 15 rep · Casa / Parque",
              desc: "Pasa a la pared; mientras la pelota viaja hacia ti, mira rápidamente sobre tu hombro derecho o izquierdo antes de tocarla."
            },
            {
              id: "2.4-p2",
              title: "Decisión por color o número",
              meta: "3 series x 10 rep · Parque / Casa",
              desc: "Coloca 2 objetos de distinto color frente a ti. Antes de recibir el autopase, elige en voz alta hacia cuál vas a salir."
            }
          ]
        },
        conocedor: {
          focus: "Escanear en la ventana óptima (mientras el balón viaja), anticipar la presión y encadenar percepción-decisión-ejecución en <1 segundo.",
          drills: [
            {
              id: "2.4-c1",
              title: "Escaneo doble con estímulo cambiante",
              meta: "4 series x 12 rep · Parque / Cancha",
              desc: "Con ayuda de un compañero o app/tarjetas visuales detrás, identifica el color/número durante el viaje del pase y decide giro o pared."
            },
            {
              id: "2.4-c2",
              title: "Simulación de superioridad y tercer hombre",
              meta: "3 series x 8 secuencias · Cancha",
              desc: "Visualiza la presión de dos marcas de conos: atrae hacia una zona y descarga rápido hacia el espacio liberado."
            }
          ]
        }
      }
    },

    // =========================================================================
    // 3. HABILIDADES TERCIARIAS Y COMPLEMENTARIAS (SOPORTE)
    // =========================================================================
    {
      id: "3.1",
      category: "complementos",
      title: "Calentamiento, movilidad y recuperación",
      subtitle: "Entrada en calor, movilidad articular y estiramientos post-sesión.",
      spaces: ["cancha", "parque", "casa"],
      optional: false,
      levels: {
        principiante: {
          focus: "Preparar tobillos, rodillas y caderas antes de exigir velocidad, y bajar pulsaciones suavemente al terminar.",
          drills: [
            {
              id: "3.1-p1",
              title: "Movilidad articular básica (6 min)",
              meta: "Antes de cada sesión · Todos los espacios",
              desc: "Círculos de tobillo, apertura de cadera (10 por lado), balanceos suaves de pierna y 2 minutos de toques suaves."
            },
            {
              id: "3.1-p2",
              title: "Vuelta a la calma (5 min)",
              meta: "Al terminar · Todos los espacios",
              desc: "Camina 2 minutos respirando profundo y estira sin dolor gemelos, cuádriceps e isquiotibiales (25s por músculo)."
            }
          ]
        },
        conocedor: {
          focus: "Protocolo tipo FIFA 11+ reducido: activación neuromuscular, estabilidad de tobillo/rodilla y descarga miofascial post-carga.",
          drills: [
            {
              id: "3.1-c1",
              title: "Activación neuromuscular pre-campo (8-10 min)",
              meta: "Pre-sesión · Todos los espacios",
              desc: "Movilidad dinámica de cadera (90/90), skipping progresivo, activación de glúteo medio y 2 aceleraciones al 75%."
            },
            {
              id: "3.1-c2",
              title: "Recuperación post-sesión de alta carga",
              meta: "Post-sesión · Casa / Cancha",
              desc: "Desaceleración progresiva, liberación suave de fascia plantar/gemelo, movilidad torácica y rehidratación con electrolitos."
            }
          ]
        }
      }
    },
    {
      id: "3.2",
      category: "complementos",
      title: "Mentalidad y autoevaluación",
      subtitle: "Constancia, intensidad/concentración, simulación de partido y análisis en video.",
      spaces: ["cancha", "parque", "casa"],
      optional: true,
      levels: {
        principiante: {
          focus: "Entrenar con un objetivo claro cada día en lugar de patear sin rumbo, y aceptar el error como parte del aprendizaje.",
          drills: [
            {
              id: "3.2-p1",
              title: "Regla de la intención única",
              meta: "Antes de empezar · Opcional",
              desc: "Elige una sola cosa a mejorar hoy (ej. 'mirar antes de recibir') y evalúala del 1 al 5 al terminar."
            },
            {
              id: "3.2-p2",
              title: "Video rápido de 60 segundos",
              meta: "1 vez por semana · Opcional",
              desc: "Graba 1 minuto de tus controles o tiros con el móvil para ver tu postura corporal y pie de apoyo."
            }
          ]
        },
        conocedor: {
          focus: "Sostener intensidad mental en el minuto 80+, simular escenarios de partido real y auditar errores técnicos en video.",
          drills: [
            {
              id: "3.2-c1",
              title: "Bloque de presión de error cero",
              meta: "Últimos 10 min de sesión · Opcional",
              desc: "Fija un reto (ej. 10 controles orientados + pase limpio seguidos); si fallas en el 8, reinicias la serie."
            },
            {
              id: "3.2-c2",
              title: "Micro-análisis de clips propios",
              meta: "Semanal · Opcional",
              desc: "Revisa 3 acciones clave de tu último partido o sesión: evalúa perfil corporal previo, escaneo y primer toque."
            }
          ]
        }
      }
    },
    {
      id: "3.3",
      category: "complementos",
      title: "Hábitos y nutrición básica",
      subtitle: "Descanso, disciplina diaria, alimentación e hidratación de apoyo.",
      spaces: ["casa"],
      optional: true,
      levels: {
        principiante: {
          focus: "Dormir bien, llegar hidratado y comer algo ligero con energía antes de entrenar marca más diferencia que cualquier suplemento.",
          drills: [
            {
              id: "3.3-p1",
              title: "Checklist pre-entreno simple",
              meta: "60-90 min antes · Opcional",
              desc: "Bebe un vaso de agua y toma un snack fácil de digerir (ej. plátano o pan con mermelada) si entrenas con hambre."
            },
            {
              id: "3.3-p2",
              title: "Ventana de descanso (7-8 horas)",
              meta: "Diario · Opcional",
              desc: "Prioriza dormir 7-8 horas; es cuando el cuerpo asimila la coordinación y recupera los músculos."
            }
          ]
        },
        conocedor: {
          focus: "Periodizar combustible e hidratación alrededor de sesiones exigentes para sostener lucidez cognitiva y recuperación muscular.",
          drills: [
            {
              id: "3.3-c1",
              title: "Protocolo de hidratación y carbohidratos",
              meta: "Días de alta carga · Opcional",
              desc: "Asegura hidratación previa con una pizca de sodio en días calurosos y combina carbohidrato + proteína tras la sesión."
            },
            {
              id: "3.3-c2",
              title: "Consistencia invisible",
              meta: "Semanal · Opcional",
              desc: "Mantén horarios estables de sueño y evita entrenar máxima explosividad tras noches de mal descanso."
            }
          ]
        }
      }
    }
  ];

  // Catálogo de 29 ejercicios individuales (misma base que el libro de Excel).
  // phase: warmup | main | cooldown | complement · spaces: casa | cancha · minutes: duración estimada del bloque.
  const EXERCISES_DATA = [
    {
      id: "EJ-01", cat: "calentamiento", catLabel: "Calentamiento y movilidad", phase: "warmup",
      sub: "Activación Articular", title: "Movilidad articular dinámica",
      steps: [
        "Trote suave en el sitio — 2 min.",
        "Círculos de tobillo y flexo-extensión — 10 por pie.",
        "Círculos de rodilla — 10 por pierna.",
        "Movilidad de cadera 90/90 — 8 por lado.",
        "Apertura y cierre de cadera (aductor) — 10 repeticiones.",
        "Rotación torácica con manos al pecho — 8 por lado.",
        "Círculos de brazos y apertura/cierre de piernas — 30 s.",
        "Patadas suaves adelante y atrás — 10 por pierna.",
      ],
      summary: "Series: 1 ronda continua · Pausa: 10 s entre bloques · Total: 8-10 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "2x2 m",
      material: "Ninguno", minutes: 9,
      seriesLabel: "8 - 10 min", rest: "10 s entre bloques", focus: "Prevención de lesiones y preparación articular",
      photo: "assets/ejercicios/ej01.jpg"
    },
    {
      id: "EJ-02", cat: "calentamiento", catLabel: "Calentamiento y movilidad", phase: "warmup",
      sub: "Estiramiento Dinámico", title: "Activación tren inferior pre-balón",
      steps: [
        "Balanceo de pierna recta adelante/atrás — 10 por pierna.",
        "Balanceo lateral de pierna cruzada — 10 por pierna.",
        "Talón al glúteo caminando (cuádriceps) — 10 por pierna.",
        "Patada frontal controlada (isquiotibiales) — 10 por pierna.",
        "Zancada caminando con rotación de tronco — 8 por lado.",
        "Sentadilla lateral con peso (aductores) — 8 por lado.",
        "Elevación de talón y puntera (gemelo/tobillo) — 12 por pie.",
      ],
      summary: "Series: 2 rondas · Pausa entre rondas: 15-20 s · Total: 5-8 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "2x2 m",
      material: "Ninguno", minutes: 6,
      seriesLabel: "5 - 8 min (2 rondas)", rest: "15 - 20 s entre rondas", focus: "Elasticidad muscular y rango de movimiento",
      photo: "assets/ejercicios/ej02.jpg"
    },
    {
      id: "EJ-03", cat: "calentamiento", catLabel: "Calentamiento y movilidad", phase: "warmup",
      sub: "Activación con Balón", title: "Dominadas / Jueguitos con variantes",
      steps: [
        "Toques continuos con ambas piernas sin que caiga — 60 s.",
        "Toques solo con pierna derecha — 45 s.",
        "Toques solo con pierna izquierda — 45 s.",
        "Toques con un bote intermedio — 60 s.",
      ],
      summary: "Series: 1 ronda · Pausa: 15 s entre variantes · Total: 3-5 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "2x2 m",
      material: "Balón", minutes: 4,
      seriesLabel: "3 - 5 min", rest: "15 s entre variantes", focus: "Sensibilidad con el balón y coordinación",
      photo: "assets/ejercicios/ej03.jpg"
    },
    {
      id: "EJ-04", cat: "calentamiento", catLabel: "Calentamiento y movilidad", phase: "cooldown",
      sub: "Vuelta a la Calma", title: "Movilidad y respiración post-entreno",
      steps: [
        "Rotación de cadera de pie — 30 s por lado.",
        "Movilidad de tobillo en apoyo — 30 s por pie.",
        "Estiramiento de cuádriceps — 30 s por pierna.",
        "Estiramiento de isquiotibiales — 30 s por pierna.",
        "Respiración profunda diafragmática — 2 min.",
      ],
      summary: "Series: 1 ronda · Pausa: 10 s entre posiciones · Total: 10 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "2x2 m",
      material: "Ninguno", minutes: 10,
      seriesLabel: "10 min", rest: "10 s entre posiciones", focus: "Recuperación muscular y reducción de fatiga",
      photo: "assets/ejercicios/ej04.jpg"
    },
    {
      id: "EJ-05", cat: "control", catLabel: "Control y pase", phase: "main",
      sub: "Control Orientado", title: "Pase a pared con control orientado",
      steps: [
        "Pase firme a la pared a 3-4 m con borde interno — 12 repeticiones.",
        "Control orientado del rebote hacia un costado — 12 repeticiones.",
        "Cambiar de lado cada 6 repeticiones — 2 bloques.",
      ],
      summary: "Series: 3 · Pausa entre series: 30 s · Total: ~5 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "3x3 m",
      material: "Balón, Pared / Tabla", minutes: 5,
      seriesLabel: "3 series x 12 rep por perfil", rest: "30 s", focus: "Perfilación corporal y primer control bajo presión",
      photo: "assets/ejercicios/ej05.jpg"
    },
    {
      id: "EJ-06", cat: "control", catLabel: "Control y pase", phase: "main",
      sub: "Primer Toque", title: "Pase y control limpio al primer toque",
      steps: [
        "Pase a la pared y devolución al primer toque — 30 pases.",
        "Control que deje el balón muerto o listo para jugar — 30 pases.",
        "Alternar pie derecho e izquierdo cada 10 pases — 3 bloques.",
      ],
      summary: "Series: 3 · Pausa entre series: 30 s · Total: ~5 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "3x3 m",
      material: "Balón, Pared / Tabla", minutes: 5,
      seriesLabel: "3 series x 30 pases", rest: "30 s", focus: "Precisión de recepción y velocidad de ejecución",
      photo: "assets/ejercicios/ej06.jpg"
    },
    {
      id: "EJ-07", cat: "control", catLabel: "Control y pase", phase: "main",
      sub: "Superficies de Contacto", title: "Pases a pared con múltiples superficies",
      steps: [
        "Pases con borde interno — 6 pases.",
        "Pases con borde externo — 6 pases.",
        "Pases con empeine — 6 pases.",
        "Variante con bote previo — 6 pases.",
      ],
      summary: "Series: 3 · Pausa entre series: 30 s · Total: 4-5 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "3x3 m",
      material: "Balón, Pared / Tabla", minutes: 5,
      seriesLabel: "3 series x 6 pases por superficie", rest: "30 s", focus: "Dominio de superficies del pie y pierna inhábil",
      photo: "assets/ejercicios/ej07.jpg"
    },
    {
      id: "EJ-08", cat: "control", catLabel: "Control y pase", phase: "main",
      sub: "Control Aéreo", title: "Pases y control sin que caiga el balón",
      steps: [
        "Voleas de primera contra la pared sin que caiga — 60 s.",
        "Control con toques intermedios sin que toque el suelo — 60 s.",
        "Alternar pie hábil e inhábil — 60 s.",
      ],
      summary: "Series: 3 · Pausa entre series: 30 s · Total: 3-4 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "3x3 m",
      material: "Balón, Pared / Tabla", minutes: 4,
      seriesLabel: "3 series x 60 s", rest: "30 s", focus: "Recursos técnicos en el aire y reflejos",
      photo: "assets/ejercicios/ej08.jpg"
    },
    {
      id: "EJ-09", cat: "control", catLabel: "Control y pase", phase: "main",
      sub: "Control y Potencia", title: "Bombazo a pared y control de rebote",
      steps: [
        "Golpeo con máxima potencia contra la pared — 6 repeticiones.",
        "Amortiguar y controlar el rebote con una pierna — 6 repeticiones.",
        "Repetir con la otra pierna — 6 repeticiones.",
        "Alternar piernas al controlar — 6 repeticiones.",
      ],
      summary: "Series: 4 · Pausa entre series: 30 s · Total: ~4 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "5x5 m",
      material: "Balón, Pared sólida", minutes: 4,
      seriesLabel: "4 series x 6 rep", rest: "30 s", focus: "Absorción de impacto y potencia de golpeo",
      photo: "assets/ejercicios/ej09.jpg"
    },
    {
      id: "EJ-10", cat: "conduccion", catLabel: "Conducción y regate", phase: "main",
      sub: "Control Cercano", title: "Conducción en 8 entre dos referencias",
      steps: [
        "Conducir dibujando un ocho entre 2 referencias — 45 s.",
        "Mantener el balón pegado al pie en cada curva — 45 s.",
        "Cambiar de sentido cada 15 s — 45 s.",
        "Subir el ritmo sin perder el control — 45 s.",
      ],
      summary: "Series: 4 · Pausa entre series: 30 s · Total: ~3 min.",
      spaces: ["casa"], spaceLabel: "Casa / Espacio Reducido", minSpace: "2x2 m",
      material: "Balón, 2 Conos / Botellas", minutes: 3,
      seriesLabel: "4 series x 45 s", rest: "30 s", focus: "Conducción en espacios muy reducidos",
      photo: "assets/ejercicios/ej10.jpg"
    },
    {
      id: "EJ-11", cat: "conduccion", catLabel: "Conducción y regate", phase: "main",
      sub: "Pisadas / Suelas", title: "Slalom con suelas (Tac-Tac)",
      steps: [
        "Desplazar el balón lateralmente con la planta derecha — 40 s.",
        "Repetir con la planta izquierda — 40 s.",
        "Alternar plantas en zigzag corto — 40 s.",
        "Máxima frecuencia sin perder el balón — 40 s.",
      ],
      summary: "Series: 4 · Pausa entre series: 30 s · Total: ~3 min.",
      spaces: ["casa"], spaceLabel: "Casa / Espacio Reducido", minSpace: "2x2 m",
      material: "Balón, 2 Conos / Botellas", minutes: 3,
      seriesLabel: "4 series x 40 s", rest: "30 s", focus: "Agilidad de pies y control en baldosa",
      photo: "assets/ejercicios/ej11.jpg"
    },
    {
      id: "EJ-12", cat: "conduccion", catLabel: "Conducción y regate", phase: "main",
      sub: "Zigzag Técnico", title: "Zigzag en línea recta (3 variantes)",
      steps: [
        "Zigzag entre 4-5 conos alternando ambos pies — 5 pasadas.",
        "Zigzag solo con pie derecho — 5 pasadas.",
        "Zigzag solo con pie izquierdo — 5 pasadas.",
      ],
      summary: "Series: 3 variantes x 5 pasadas · Pausa entre pasadas: 30 s · Total: 15 pasadas.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "5x5 m",
      material: "Balón, 4-5 Conos", minutes: 5,
      seriesLabel: "15 pasadas (3 variantes x 5)", rest: "30 s entre pasadas", focus: "Coordinación bilateral y dominio de pierna inhábil",
      photo: "assets/ejercicios/ej12.jpg"
    },
    {
      id: "EJ-13", cat: "conduccion", catLabel: "Conducción y regate", phase: "main",
      sub: "Cambios de Dirección", title: "Conducción con frenos y giros bruscos",
      steps: [
        "Conducir a alta velocidad al cono y frenar en seco — 3 repeticiones.",
        "Girar 180° protegiendo el balón y volver — 3 repeticiones.",
        "Girar 90° y acelerar al siguiente punto — 3 repeticiones.",
      ],
      summary: "Series: 3 · Pausa entre series: 45 s · Total: ~6 min.",
      spaces: ["cancha"], spaceLabel: "Cancha / Patio Amplio", minSpace: "10x10 m",
      material: "Balón, 4 Conos", minutes: 6,
      seriesLabel: "3 series x 3 rep (ida/vuelta)", rest: "45 s", focus: "Protección de balón y cambio de ritmo con pelota",
      photo: "assets/ejercicios/ej13.jpg"
    },
    {
      id: "EJ-14", cat: "conduccion", catLabel: "Conducción y regate", phase: "main",
      sub: "Regate 1v1", title: "Conducción + Dribbling en espacio reducido",
      steps: [
        "Conducir rápido y amagar frente al cono — 4 repeticiones.",
        "Autopase y recorte al lado opuesto — 4 repeticiones.",
        "Salir en velocidad tras el recorte — 4 repeticiones.",
        "Repetir por ambos perfiles — 4 repeticiones.",
      ],
      summary: "Series: 4 · Pausa entre series: 45 s · Total: ~5 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "5x5 m",
      material: "Balón, 3-4 Conos", minutes: 5,
      seriesLabel: "4 series x 4 rep", rest: "45 s", focus: "Desborde real y amplitud de engaño",
      photo: "assets/ejercicios/ej14.jpg"
    },
    {
      id: "EJ-15", cat: "velocidad", catLabel: "Velocidad y agilidad", phase: "main",
      sub: "Pliometría Frontal", title: "Saltos explosivos hacia adelante",
      steps: [
        "Saltos horizontales consecutivos con ambas piernas — 5 saltos.",
        "Máxima distancia sin perder el equilibrio al caer — 5 saltos.",
        "Reactividad inmediata en cada aterrizaje — 5 saltos.",
      ],
      summary: "Series: 3 · Pausa entre series: 45 s · Total: ~4 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "5x5 m",
      material: "Ninguno / Conos guía", minutes: 4,
      seriesLabel: "3 series x 5 rep", rest: "45 s", focus: "Potencia de arranque en carrera",
      photo: "assets/ejercicios/ej15.jpg"
    },
    {
      id: "EJ-16", cat: "velocidad", catLabel: "Velocidad y agilidad", phase: "main",
      sub: "Pliometría Lateral", title: "Saltos laterales explosivos",
      steps: [
        "Saltos laterales de lado a lado — 5 saltos.",
        "Aterrizaje estable con rodilla alineada — 5 saltos.",
        "Salida rápida tras el último salto — 5 saltos.",
      ],
      summary: "Series: 3 · Pausa entre series: 45 s · Total: ~4 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "3x3 m",
      material: "Ninguno / Cono central", minutes: 4,
      seriesLabel: "3 series x 5 rep", rest: "45 s", focus: "Agilidad lateral y estabilidad de tobillo/rodilla",
      photo: "assets/ejercicios/ej16.jpg"
    },
    {
      id: "EJ-17", cat: "velocidad", catLabel: "Velocidad y agilidad", phase: "main",
      sub: "Agilidad con Conos", title: "Suicidios / Cambios de dirección en línea",
      steps: [
        "Ir al 2.º cono y volver al 1.º — 1 repetición.",
        "Ir al 3.º cono y volver al 2.º — 1 repetición.",
        "Ir al 4.º cono y volver al 3.º — 1 repetición.",
        "Sprint final al 4.º cono — 1 repetición.",
      ],
      summary: "Series: 3 (4 tramos por serie) · Pausa entre series: 45 s-1 min · Total: ~5 min.",
      spaces: ["cancha"], spaceLabel: "Cancha / Patio Amplio", minSpace: "10x10 m",
      material: "4 Conos / Botellas", minutes: 5,
      seriesLabel: "3 series x 3 rep", rest: "45 s - 1 min", focus: "Frenado excéntrico y reaceleración",
      photo: "assets/ejercicios/ej17.jpg"
    },
    {
      id: "EJ-18", cat: "velocidad", catLabel: "Velocidad y agilidad", phase: "main",
      sub: "Agilidad en Y", title: "Trote y explosión lateral en Y",
      steps: [
        "Avanzar al trote hasta el cono central — 1 repetición.",
        "Explotar a máxima velocidad a un cono abierto — 3-4 repeticiones por lado.",
        "Volver al centro y repetir al lado contrario — 3-4 repeticiones por lado.",
      ],
      summary: "Series: 3 · Pausa entre series: 40 s · Total: ~4 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "5x5 m",
      material: "4 Conos / Botellas", minutes: 4,
      seriesLabel: "3 series x 3-4 rep por lado", rest: "40 s", focus: "Cambio de marcha (ritmo bajo a sprint)",
      photo: "assets/ejercicios/ej18.jpg"
    },
    {
      id: "EJ-19", cat: "velocidad", catLabel: "Velocidad y agilidad", phase: "main",
      sub: "Velocidad Pura", title: "Sprints cortos de 15 metros al 100%",
      steps: [
        "Arranque explosivo de 15 m al 100% — 7 sprints.",
        "Volver caminando al punto de inicio — 7 sprints.",
        "Repetir la serie manteniendo la máxima velocidad — 7 sprints.",
      ],
      summary: "Series: 2 x 7 sprints · Pausa entre sprints: 20 s · Pausa entre series: 2 min.",
      spaces: ["cancha"], spaceLabel: "Cancha", minSpace: "15x3 m",
      material: "2 Conos de referencia", minutes: 8,
      seriesLabel: "2 series x 7 sprints", rest: "20 s / 2 min", focus: "Velocidad máxima en distancias reales de partido",
      photo: "assets/ejercicios/ej19.jpg"
    },
    {
      id: "EJ-20", cat: "fuerza", catLabel: "Fuerza y core", phase: "main",
      sub: "Fuerza Tren Inferior", title: "Sentadillas y Estocadas (Peso Corporal)",
      steps: [
        "Sentadilla profunda controlada — 12-15 repeticiones.",
        "Zancada alterna con rodilla alineada — 12-15 repeticiones.",
        "Bajar en 2 s y subir en 1 s — 12-15 repeticiones.",
      ],
      summary: "Series: 3 · Pausa entre series: 45 s · Total: ~5 min.",
      spaces: ["casa"], spaceLabel: "Casa / Espacio Reducido", minSpace: "2x2 m",
      material: "Ninguno", minutes: 5,
      seriesLabel: "3 series x 12-15 rep", rest: "45 s", focus: "Resistencia muscular y estabilidad en duelos",
      photo: "assets/ejercicios/ej20.jpg"
    },
    {
      id: "EJ-21", cat: "fuerza", catLabel: "Fuerza y core", phase: "main",
      sub: "Potencia Tren Inferior", title: "Sentadillas y Estocadas con Salto",
      steps: [
        "Sentadilla con salto vertical máximo — 8-10 repeticiones.",
        "Zancada con salto alternando piernas — 8-10 repeticiones.",
        "Aterrizaje suave con rodilla estable — 8-10 repeticiones.",
      ],
      summary: "Series: 3 · Pausa entre series: 60 s · Total: ~5 min.",
      spaces: ["casa"], spaceLabel: "Casa / Espacio Reducido", minSpace: "2x2 m",
      material: "Ninguno", minutes: 5,
      seriesLabel: "3 series x 8-10 rep", rest: "60 s", focus: "Fuerza explosiva y salto",
      photo: "assets/ejercicios/ej21.jpg"
    },
    {
      id: "EJ-22", cat: "fuerza", catLabel: "Fuerza y core", phase: "main",
      sub: "Estabilidad de Core", title: "Circuito de Planchas (Baja, Alta, Toco-Toco y Superman)",
      steps: [
        "Plancha baja sobre antebrazos — 30-45 s.",
        "Plancha alta tocando hombros alternos — 30-45 s.",
        "Plancha Superman (brazo y pierna contrarios) — 30-45 s.",
      ],
      summary: "Series: 3 circuitos completos · Pausa entre circuitos: 30 s · Total: ~5 min.",
      spaces: ["casa"], spaceLabel: "Casa / Espacio Reducido", minSpace: "2x2 m",
      material: "Ninguno / Colchoneta", minutes: 5,
      seriesLabel: "3 series x 30-45 s", rest: "30 s", focus: "Conexión tren superior-inferior y equilibrio",
      photo: "assets/ejercicios/ej22.jpg"
    },
    {
      id: "EJ-23", cat: "fuerza", catLabel: "Fuerza y core", phase: "main",
      sub: "Pliometría Básica", title: "Saltos a un pie y dos pies (Adelante/Atrás)",
      steps: [
        "Saltos a un pie hacia adelante y atrás — 10 repeticiones.",
        "Saltos a dos pies hacia adelante y atrás — 10 repeticiones.",
        "Alternar apoyo manteniendo el tobillo estable — 10 repeticiones.",
      ],
      summary: "Series: 3 · Pausa entre series: 45 s · Total: ~4 min.",
      spaces: ["casa"], spaceLabel: "Casa / Espacio Reducido", minSpace: "2x2 m",
      material: "Ninguno", minutes: 4,
      seriesLabel: "3 series x 10 rep", rest: "45 s", focus: "Reactividad de tobillo y prevención de esguinces",
      photo: "assets/ejercicios/ej23.jpg"
    },
    {
      id: "EJ-24", cat: "definicion", catLabel: "Definición y remate", phase: "main",
      sub: "Puntería en Casa", title: "Tiro de precisión a blancos en pared",
      steps: [
        "Rematar a los blancos en movimiento — 6 tiros con pierna hábil.",
        "Rematar a los blancos con pierna inhábil — 6 tiros.",
        "Alternar ángulos altos y bajos — 6 tiros.",
      ],
      summary: "Series: 3 · Pausa entre series: 60 s · Total: 6-8 min.",
      spaces: ["casa"], spaceLabel: "Casa / Pared", minSpace: "5x5 m",
      material: "Balón, Cinta / Papel, Pared", minutes: 7,
      seriesLabel: "3 series x 6 tiros por pierna", rest: "60 s", focus: "Precisión de golpeo sin necesidad de arco",
      photo: "assets/ejercicios/ej24.jpg"
    },
    {
      id: "EJ-25", cat: "definicion", catLabel: "Definición y remate", phase: "main",
      sub: "Puntería en Cancha", title: "Definición dirigida a postes/ángulos",
      steps: [
        "Remate desde distancia media a un palo — 6 tiros por pierna.",
        "Remate desde ángulo cerrado al segundo palo — 6 tiros por pierna.",
        "Priorizar colocación sobre potencia — 6 tiros por pierna.",
      ],
      summary: "Series: 3 · Pausa entre series: 60 s · Total: ~6 min.",
      spaces: ["cancha"], spaceLabel: "Cancha", minSpace: "15x15 m",
      material: "Balón, Arco o Conos", minutes: 6,
      seriesLabel: "3 series x 6 tiros por pierna", rest: "60 s", focus: "Colocación y calma frente al arco",
      photo: "assets/ejercicios/ej25.jpg"
    },
    {
      id: "EJ-26", cat: "definicion", catLabel: "Definición y remate", phase: "main",
      sub: "Situación Real", title: "Autopase en curva y remate de primera",
      steps: [
        "Autopase hacia adelante rodeando el cono — 5 repeticiones por perfil.",
        "Definir de primera sin frenar — 5 repeticiones por perfil.",
        "Alternar lado derecho e izquierdo — 5 repeticiones por perfil.",
      ],
      summary: "Series: 3 · Pausa entre series: 60 s · Total: ~6 min.",
      spaces: ["cancha"], spaceLabel: "Cancha", minSpace: "15x15 m",
      material: "Balón, 3-4 Conos, Arco", minutes: 6,
      seriesLabel: "3 series x 5 rep por perfil", rest: "60 s", focus: "Desmarque en ruptura y definición en carrera",
      photo: "assets/ejercicios/ej26.jpg"
    },
    {
      id: "EJ-27", cat: "definicion", catLabel: "Definición y remate", phase: "main",
      sub: "1v1 + Finalización", title: "Regate pronunciado y disparo rápido",
      steps: [
        "Encarar el cono en velocidad y amagar — 4 repeticiones por perfil.",
        "Recorte hacia adentro o afuera — 4 repeticiones por perfil.",
        "Disparar en 1-2 toques máximo — 4 repeticiones por perfil.",
      ],
      summary: "Series: 3 · Pausa entre series: 60 s · Total: ~6 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "5x5 m",
      material: "Balón, Conos, Arco/Pared", minutes: 6,
      seriesLabel: "3 series x 4 rep por perfil", rest: "60 s", focus: "Ejecución rápida bajo simulación de marca",
      photo: "assets/ejercicios/ej27.jpg"
    },
    {
      id: "EJ-28", cat: "mentalidad", catLabel: "Mentalidad y hábitos", phase: "complement",
      sub: "Resistencia bajo Fatiga", title: "Bloque extra de 5 minutos al límite",
      steps: [
        "Ejercicios técnicos de decisión rápida con cansancio — 5 min.",
        "Sin pausas entre acciones — 5 min.",
      ],
      summary: "Series: 1 bloque final · Pausa: sin descanso · Total: 5 min.",
      spaces: ["casa","cancha"], spaceLabel: "Ambos (Casa / Cancha)", minSpace: "3x3 m",
      material: "Balón", minutes: 5,
      seriesLabel: "5 min finales", rest: "Sin descanso", focus: "Lucidez mental en los minutos finales (min 85-90)",
      photo: "assets/ejercicios/ej28.jpg"
    },
    {
      id: "EJ-29", cat: "mentalidad", catLabel: "Mentalidad y hábitos", phase: "complement",
      sub: "Análisis Táctico", title: "Autoevaluación por video de partidos",
      steps: [
        "Grabar el partido completo — 1 vez por semana.",
        "Revisar movimientos sin balón, perfiles y espacios — 10 min.",
        "Anotar 3 errores y 3 aciertos para corregir — 5-10 min.",
      ],
      summary: "Series: 1 sesión semanal · Pausa: N/A · Total: 15-20 min.",
      spaces: ["casa"], spaceLabel: "Casa (Post-partido)", minSpace: "N/A",
      material: "Celular / Cámara", minutes: 18,
      seriesLabel: "15 - 20 min semanales", rest: "N/A", focus: "Visión de juego y toma de decisiones",
      photo: "assets/ejercicios/ej29.jpg"
    }
  ];

  const GEAR_RECOMMENDATIONS = [
    {
      name: "Balón N.º 5 de entrenamiento",
      use: "Imprescindible. Busca uno con buena retención de aire y costura termosellada para césped o pavimento.",
      tag: "Esencial",
      href: "#estructura-sesion"
    },
    {
      name: "Set de 10-20 platos / conos bajos",
      use: "Permiten marcar zonas de control orientado, slalom y referencias visuales en parque o patio.",
      tag: "Versátil",
      href: "#estructura-sesion"
    },
    {
      name: "Banda elástica de resistencia",
      use: "Ideal para activar glúteo medio y caderas antes de entrenar y prevenir lesiones de rodilla/tobillo.",
      tag: "Prevención",
      href: "#estructura-sesion"
    },
    {
      name: "Escalera de agilidad o vallas bajas",
      use: "Opcional para frecuencia de apoyos y trabajo reactivo en espacios de 4-5 metros.",
      tag: "Opcional",
      href: "#estructura-sesion"
    }
  ];

  global.CampoBaseData = {
    SKILLS_DATA: SKILLS_DATA,
    EXERCISES_DATA: EXERCISES_DATA,
    GEAR_RECOMMENDATIONS: GEAR_RECOMMENDATIONS
  };
})(window);
