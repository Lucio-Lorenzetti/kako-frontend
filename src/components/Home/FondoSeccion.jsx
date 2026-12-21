// Foto de fondo de una sección: horizontal en compu, vertical en celular.
const FondoSeccion = ({ src, srcMovil, className = "", lazy = true }) => (
  <picture>
    <source media="(max-width: 860px)" srcSet={srcMovil} />
    <img
      src={src}
      alt=""
      className={`hm-bg ${className}`}
      loading={lazy ? "lazy" : undefined}
      decoding="async"
    />
  </picture>
);

export default FondoSeccion;
