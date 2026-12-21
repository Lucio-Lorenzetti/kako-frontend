import { useEffect, useState } from "react";
import k1 from "../../assets/logo/k1.webp";
import a1 from "../../assets/logo/a1.webp";
import k2 from "../../assets/logo/k2.webp";
import o from "../../assets/logo/o.webp";
import p from "../../assets/logo/p.webp";
import a2 from "../../assets/logo/a2.webp";
import d from "../../assets/logo/d.webp";
import e from "../../assets/logo/e.webp";
import l from "../../assets/logo/l.webp";
import parcheCuerpo from "../../assets/logo/parche-cuerpo.webp";
import parcheBrazo from "../../assets/logo/parche-brazo.webp";
// ?inline: van dentro del código (20 KB), así el logo no espera otra descarga
import figura from "../../assets/logo/figura.webp?inline";
import brazo from "../../assets/logo/brazo.webp?inline";
import sombra from "../../assets/logo/sombra.webp";
import foto from "../../assets/logo/foto.webp";

// Medidas en píxeles del logo original (Logo-Color.png)
const ANCHO = 2039;
const ALTO = 1056;

// La O está cortada donde la tapa el muñequito: los parches la completan hasta que aparece
const LETRAS = [
  { id: "k1", caja: [0, 88, 437, 471], formas: [{ img: k1 }] },
  { id: "a1", caja: [453, 91, 521, 468], formas: [{ img: a1 }] },
  { id: "k2", caja: [995, 88, 437, 471], formas: [{ img: k2 }] },
  {
    id: "o",
    caja: [1400, 86, 497, 470],
    formas: [
      { img: o },
      { img: parcheCuerpo, clase: "hm-forma--cuerpo" },
      { img: parcheBrazo, clase: "hm-forma--brazo" },
    ],
  },
  { id: "p", caja: [1, 702, 311, 353], formas: [{ img: p }], celeste: true },
  { id: "a2", caja: [296, 702, 413, 353], formas: [{ img: a2 }], celeste: true },
  { id: "d", caja: [738, 702, 350, 354], formas: [{ img: d }], celeste: true },
  { id: "e", caja: [1130, 702, 304, 354], formas: [{ img: e }], celeste: true },
  { id: "l", caja: [1487, 702, 265, 353], formas: [{ img: l }], celeste: true },
];

const CAPAS = [...LETRAS.flatMap((x) => x.formas.map((f) => f.img)), figura, brazo];
const ESPERA_MS = 2000;

const cargar = (src) => {
  const img = new Image();
  img.fetchPriority = "high"; // antes que las fotos de las secciones de abajo
  img.src = src;
  return img.decode().catch(() => {});
};

const pct = (n) => `${n * 100}%`;
const posicion = ([x, y, w, h]) => ({
  left: pct(x / ANCHO),
  top: pct(y / ALTO),
  width: pct(w / ANCHO),
  height: pct(h / ALTO),
});
// La foto mide lo mismo que el logo entero, así se ve continua de una letra a otra
const posicionFoto = ([x, y, w, h]) => ({
  left: pct(-x / w),
  top: pct(-y / h),
  width: pct(ANCHO / w),
  height: pct(ALTO / h),
  backgroundImage: `url("${foto}")`,
});

const LogoAnimado = () => {
  // "espera" (oculto) -> "anima", o "quieta" si la conexión es lenta
  const [estado, setEstado] = useState("espera");

  // Solo se anima si todo cargó a tiempo. Si no, el logo aparece completo y quieto
  // en cuanto están sus capas, para que nunca se vea armado a medias.
  useEffect(() => {
    let montado = true;
    const pasar = (nuevo) => montado && setEstado((e) => (e === "espera" ? nuevo : e));
    const capas = Promise.all(CAPAS.map(cargar));
    const limite = setTimeout(() => capas.then(() => pasar("quieta")), ESPERA_MS);
    Promise.all([capas, cargar(sombra), cargar(foto)]).then(() => pasar("anima"));
    return () => {
      montado = false;
      clearTimeout(limite);
    };
  }, []);

  return (
    <div className={`hm-hero__marca hm-marca--${estado}`} role="img" aria-label="Kako Padel">
      <img src={sombra} alt="" fetchPriority="high" className="hm-marca__sombra" />
      {LETRAS.map(({ id, caja, formas, celeste }, i) => (
        <span key={id} className="hm-letra" style={{ ...posicion(caja), "--i": i }}>
          <span className="hm-letra__sube">
            {formas.map(({ img, clase = "" }) => (
              <span
                key={img}
                className={`hm-forma ${clase}`}
                style={{ WebkitMaskImage: `url("${img}")`, maskImage: `url("${img}")` }}
              >
                <span className="hm-forma__foto" style={posicionFoto(caja)} />
                <span className={`hm-forma__color${celeste ? " hm-forma__color--celeste" : ""}`} />
              </span>
            ))}
          </span>
        </span>
      ))}
      <img src={figura} alt="" fetchPriority="high" className="hm-marca__figura" style={posicion([1602, 307, 407, 666])} />
      <img src={brazo} alt="" fetchPriority="high" className="hm-marca__brazo" style={posicion([1585, 0, 454, 552])} />
    </div>
  );
};

export default LogoAnimado;
