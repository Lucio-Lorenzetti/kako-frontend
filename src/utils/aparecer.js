// Para usar como ref: marca el elemento con data-visto la primera vez que entra en
// pantalla, y el CSS hace la entrada. Va como atributo para que React no lo pise
// cuando cambia la clase.
export const aparecer = (el) => {
  const observador = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada.isIntersecting) return;
      el.dataset.visto = "";
      observador.disconnect();
    },
    { threshold: 0.15 }
  );
  observador.observe(el);
  return () => observador.disconnect();
};
