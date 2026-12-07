import type { SVGProps } from "react";

/**
 * Um único conjunto de ícones: traço de 1,5 px, cantos arredondados,
 * viewBox 24, tamanho controlado pelo CSS (16/20 px). Nenhum glifo de texto
 * é usado como ícone na interface.
 */

type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function IconUpload(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 16V4" />
      <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
      <path d="M4.5 16v2.5a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5V16" />
    </Icon>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m4.5 12.5 5 5 10-11" />
    </Icon>
  );
}

export function IconX(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </Icon>
  );
}

export function IconShield(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3.5 5.5 6v5.2c0 4 2.6 7.1 6.5 9.3 3.9-2.2 6.5-5.3 6.5-9.3V6L12 3.5Z" />
    </Icon>
  );
}

export function IconArrowRight(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 12h15" />
      <path d="m13.5 6.5 6 5.5-6 5.5" />
    </Icon>
  );
}

/** Documento: folha A4 com o canto superior direito dobrado. */
export function IconDocument(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M14 3.5H7.5A1.5 1.5 0 0 0 6 5v14a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19V7.5L14 3.5Z" />
      <path d="M14 3.5V7.5H18" />
    </Icon>
  );
}

/** Marca: uma folha com a margem de 3 cm marcada e três linhas de texto. */
export function BrandMark(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="4.25"
        y="3.25"
        width="15.5"
        height="17.5"
        rx="0.5"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M8 3.5v17" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <path
        d="M11 8h5.5M11 11.5h5.5M11 15h3.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
