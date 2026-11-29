import useLocalization from "./localization/useLocalization";
import { NavigationMenuOption } from "./shared/NavigationMenu";

export default function HomeMore() {
  const { L } = useLocalization();

  return (
    <>
      <NavigationMenuOption
        text={L("randomizer.title")}
        image="/gameassets/sprMainmenu/29.png"
        hoverImage="/gameassets/sprMainmenu/30.png"
        location="/randomizer/"
      />
      <NavigationMenuOption
        text={L("workshop.title")}
        image="/gameassets/sprMainmenu/12.png"
        hoverImage="/gameassets/sprMainmenu/13.png"
        location="/workshop/"
      />
    </>
  );
}
