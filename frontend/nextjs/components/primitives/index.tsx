import {
  createElement,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";

import { cx } from "./cx";
import styles from "./primitives.module.css";

export type Space = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

type PolymorphicProps = {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  [key: string]: unknown;
};

export function Stack({
  as = "div",
  gap = 4,
  className,
  style,
  children,
  ...rest
}: PolymorphicProps & { gap?: Space }) {
  return createElement(
    as,
    {
      className: cx(styles.stack, className),
      style: {
        "--stack-gap": `var(--space-${gap})`,
        ...style,
      } as CSSProperties,
      ...rest,
    },
    children,
  );
}

export function Cluster({
  as = "div",
  gap = 3,
  align = "center",
  className,
  style,
  children,
  ...rest
}: PolymorphicProps & {
  gap?: Space;
  align?: "start" | "center" | "end" | "baseline" | "stretch";
}) {
  return createElement(
    as,
    {
      className: cx(styles.cluster, className),
      style: {
        "--cluster-gap": `var(--space-${gap})`,
        "--cluster-align": align,
        ...style,
      } as CSSProperties,
      ...rest,
    },
    children,
  );
}

export function Grid({
  as = "div",
  cols = 1,
  gap = 4,
  className,
  style,
  children,
  ...rest
}: PolymorphicProps & { cols?: number; gap?: Space }) {
  return createElement(
    as,
    {
      className: cx(styles.grid, className),
      style: {
        "--grid-cols": cols,
        "--grid-gap": `var(--space-${gap})`,
        ...style,
      } as CSSProperties,
      ...rest,
    },
    children,
  );
}

export function Container({
  as = "div",
  size = "page",
  className,
  style,
  children,
  ...rest
}: PolymorphicProps & { size?: "page" | "prose" }) {
  return createElement(
    as,
    {
      className: cx(
        styles.container,
        size === "prose" ? styles.containerProse : styles.containerPage,
        className,
      ),
      style,
      ...rest,
    },
    children,
  );
}
