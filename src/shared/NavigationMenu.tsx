import { Link } from "react-router-dom";

import styles from "./NavigationMenu.module.css";
import NavIcons from "./NavIcons";
import useLocalization from "../localization/useLocalization";

export function NavigationMenuOption(props: {
  text: string;
  image: string;
  hoverImage: string;
  location: string;
  target?: string;
}) {
  const { getLink } = useLocalization();
  return (
    <Link
      className={styles.menulink}
      to={getLink(props.location)}
      target={props.target ? props.target : "_self"}
    >
      <div className={styles.menuoption}>
        <div className={styles.images}>
          <img className={styles.hoverimage} src={props.hoverImage} />
          <img className={styles.image} src={props.image} />
        </div>
        <div className={styles.text}>{props.text}</div>
      </div>
    </Link>
  );
}

export function MiniNavigationButton(props: {
  text: string;
  location: string;
  target?: string;
}) {
  const { getLink } = useLocalization();
  return (
    <Link
      className={styles.minimenuoption}
      to={getLink(props.location)}
      target={props.target ? props.target : "_self"}
    >
      {props.text}
    </Link>
  );
}

export function NavigationMenu(props: {
  children: React.ReactElement | React.ReactElement[];
  title?: string;
  note?: React.ReactNode;
  end?: React.ReactNode;
}): React.ReactNode {
  const { L } = useLocalization();

  return (
    <div className={styles.navmenu}>
      <div className={styles.sep}></div>
      <h1 className={styles.header}>
        {props.title ??
          (import.meta.env.VITE_EXPERIMENTAL == "true"
            ? L("common.experimentalPrefix")
            : "") + L("common.branding")}
      </h1>
      {props.note}
      <div className={styles.options}>{props.children}</div>
      {props.end}
      <div className={styles.sep}></div>
      <div className={styles.footer}>
        <NavIcons />
      </div>
    </div>
  );
}
