import Events from "./Events/Events";
import HomeMore from "./HomeMore";
import useLocalization from "./localization/useLocalization";
import {
  MiniNavigationButton,
  NavigationMenu,
  NavigationMenuOption,
} from "./shared/NavigationMenu";
import OpenGraph from "./shared/OpenGraph";
import { useLocation } from "react-router-dom";

function HomeNormal() {
  const { L } = useLocalization();

  return (
    <>
      <NavigationMenuOption
        text={L("playdex.title")}
        image={"/gameassets/sprMainmenu/6.png"}
        hoverImage={"/gameassets/sprMainmenu/7.png"}
        location={"/playdex/"}
      />
      <NavigationMenuOption
        text={L("beastiepedia.title")}
        image={"/gameassets/sprMainmenu/0.png"}
        hoverImage={"/gameassets/sprMainmenu/1.png"}
        location={"/beastiepedia/"}
      />
      <NavigationMenuOption
        text={L("map.title")}
        image={"/gameassets/sprMainmenu/2.png"}
        hoverImage={"/gameassets/sprMainmenu/3.png"}
        location={"/map/"}
      />
      <NavigationMenuOption
        text={L("teams.title")}
        image={"/gameassets/sprMainmenu/20.png"}
        hoverImage={"/gameassets/sprMainmenu/21.png"}
        location={"/team/"}
      />
    </>
  );
}

export default function Home(): React.ReactNode {
  const { L } = useLocalization();

  const { hash } = useLocation();

  const more = hash == "#more";

  return (
    <NavigationMenu
      note={<Events />}
      end={
        <MiniNavigationButton
          text={
            more ? L("common.navigation.back") : L("common.navigation.more")
          }
          location={more ? "/" : "/#more"}
        />
      }
    >
      <OpenGraph
        title={L("common.branding")}
        image="ball.png"
        url=""
        description={L("common.description")}
      />
      {more ? <HomeMore /> : <HomeNormal />}
    </NavigationMenu>
  );
}
