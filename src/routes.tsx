import {
  Navigate,
  Outlet,
  useLoaderData,
  useMatches,
  useNavigation,
  useParams,
  useRouteError,
  type RouteObject,
} from "react-router-dom";
import SpoilerWarning from "./SpoilerWarning";
import {
  FunctionComponent,
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Loading from "./Loading";
import PageNotFound from "./PageNotFound";
import useLocalization from "./localization/useLocalization";
import { Fallback } from "./shared/CustomErrorBoundary";
import LocalizationProvider from "./localization/LocalizationProvider";
import { LocalizationExtension } from "./localization/LanguageLoaders";

const LOADING_TIME = 20; // ms

type RouteHandle = {
  localizationExtensions: LocalizationExtension[];
  secrets?: boolean;
};

function Root() {
  const navigation = useNavigation();
  const [, setUpdate] = useState(false);
  const timedOut = useRef(false);
  if (navigation.state != "loading") {
    timedOut.current = false;
  }

  useEffect(() => {
    if (navigation.state == "loading") {
      const timeout = setTimeout(() => {
        setUpdate((update) => !update);
        timedOut.current = true;
      }, LOADING_TIME);
      return () => clearTimeout(timeout);
    }
  }, [navigation.state]);

  const localizationExtensions: LocalizationExtension[] = ["game", "site"];
  const matches = useMatches();
  const match = matches[matches.length - 1];
  const routeHandle = match?.handle as RouteHandle | undefined;
  if (
    routeHandle &&
    (!routeHandle.secrets || localStorage.getItem("secrets") == "true")
  ) {
    for (const ext of routeHandle.localizationExtensions) {
      localizationExtensions.push(ext);
    }
  }

  return (
    <LocalizationProvider localizationExtensions={localizationExtensions}>
      {timedOut.current ? (
        <Loading />
      ) : (
        <SpoilerWarning>
          <Outlet />
        </SpoilerWarning>
      )}
    </LocalizationProvider>
  );
}

function LoaderComponent() {
  const loader = useLoaderData() as {
    component: React.MemoExoticComponent<FunctionComponent>;
  };

  const Component = useMemo(() => memo(loader.component), [loader]);

  return <Component />;
}

const UPDATED_ERRORS = ["unable to preload css", "dynamically imported module"];

function RouteError() {
  const error = useRouteError();

  const errorLower = String(error).toLowerCase();
  const updatedError = UPDATED_ERRORS.some((text) => errorLower.includes(text));

  if (!location.href.endsWith("#") && updatedError) {
    location.href += "#";
    location.reload();
  }

  return updatedError ? (
    <div className="commoncontainer">
      <h2>Page may have been updated. Attmepting to reload.</h2>
    </div>
  ) : (
    <Fallback error={error as Error} className="commoncontainer" />
  );
}

function NavigateLocalized({ to }: { to: string }) {
  const { getLink } = useLocalization();
  return <Navigate to={getLink(to)} />;
}

function shouldRevalidate() {
  return false;
}

const routes: Array<RouteObject> = [
  {
    path: "/:lang?/",
    Component: Root,
    errorElement: <RouteError />,
    hydrateFallbackElement: (
      <LocalizationProvider localizationExtensions={["game", "site"]}>
        <Loading />
      </LocalizationProvider>
    ),
    shouldRevalidate: shouldRevalidate,
    children: [
      {
        element: <LoaderComponent />,
        path: "",
        loader: () => import("./Home").then((m) => ({ component: m.default })),
        shouldRevalidate: shouldRevalidate,
      },
      {
        element: <LoaderComponent />,
        path: "beastiepedia/:beastie?",
        loader: () =>
          import("./Beastiepedia/Beastiepedia").then((m) => ({
            component: m.default,
          })),
        shouldRevalidate: shouldRevalidate,
      },
      {
        element: <LoaderComponent />,
        path: "playdex/",
        loader: () =>
          import("./Playdex/Playdex").then((m) => ({ component: m.default })),
        shouldRevalidate: shouldRevalidate,
      },
      {
        element: <LoaderComponent />,
        path: "map/",
        loader: () =>
          import("./Map/Map").then((m) => ({ component: m.default })),
        shouldRevalidate: shouldRevalidate,
        handle: {
          localizationExtensions: ["encounters", "site_encounters"],
          secrets: true,
        },
      },

      {
        element: <LoaderComponent />,
        path: "daily/",
        loader: () =>
          import("./Daily/Daily").then((m) => ({
            component: m.default,
          })),
        shouldRevalidate: shouldRevalidate,
      },
      {
        element: <NavigateLocalized to="/daily/beastdle" />,
        path: "beastdle/",
      },
      {
        element: <LoaderComponent />,
        path: "daily/beastdle",
        loader: () =>
          import("./Daily/Beastdle/Beastdle").then((m) => ({
            component: m.default,
          })),
        shouldRevalidate: shouldRevalidate,
      },
      {
        element: <LoaderComponent />,
        path: "daily/blurry",
        loader: () =>
          import("./Daily/Blurry/Blurry").then((m) => ({
            component: m.default,
          })),
        shouldRevalidate: shouldRevalidate,
      },

      // OLD TEAM VIEWER REDIRECT
      {
        element: <NavigateLocalized to="/team/viewer/" />,
        path: "teams/",
      },
      {
        element: <NavigateLocalized to="/team/viewer/" />,
        path: "teams/viewer/",
      },
      {
        Component: () => (
          <NavigateLocalized to={`/team/viewer/${useParams().code}`} />
        ),
        path: "teams/:code",
      },
      {
        element: <NavigateLocalized to="/team/builder/" />,
        path: "teams/builder/",
      },

      {
        element: <LoaderComponent />,
        path: "team/",
        loader: () =>
          import("./Team/Team").then((m) => ({ component: m.default })),
        shouldRevalidate: shouldRevalidate,
        handle: {
          localizationExtensions: ["site_encounters"],
          secrets: true,
        },
      },
      {
        element: <LoaderComponent />,
        path: "team/viewer/:code?",
        loader: () =>
          import("./Team/Viewer/TeamViewer").then((m) => ({
            component: m.default,
          })),
        shouldRevalidate: shouldRevalidate,
      },
      {
        element: <LoaderComponent />,
        path: "team/builder/",
        loader: () =>
          import("./Team/Builder/TeamBuilder").then((m) => ({
            component: m.default,
          })),
        shouldRevalidate: shouldRevalidate,
      },
      {
        element: <LoaderComponent />,
        path: "team/encounters/:encounterId?",
        loader: () =>
          import("./Team/Encounters/Encounters").then((m) => ({
            component: m.default,
          })),
        shouldRevalidate: shouldRevalidate,
        handle: { localizationExtensions: ["encounters", "site_encounters"] },
      },

      {
        element: <LoaderComponent />,
        path: "randomizer/",
        loader: () =>
          import("./Randomizer/Randomizer").then((m) => ({
            component: m.default,
          })),
        shouldRevalidate: shouldRevalidate,
      },

      {
        element: <LoaderComponent />,
        path: "workshop/",
        loader: () =>
          import("./Workshop/Workshop").then((m) => ({
            component: m.default,
          })),
        shouldRevalidate: shouldRevalidate,
        handle: { localizationExtensions: ["workshop"] },
      },

      {
        element: <LoaderComponent />,
        path: "modding/save/",
        loader: () =>
          import("./Modding/Save/Save").then((m) => ({ component: m.default })),
        shouldRevalidate: shouldRevalidate,
      },
      {
        element: <LoaderComponent />,
        path: "modding/level/:level?",
        loader: () =>
          import("./Modding/LevelEditor/LevelEditor").then((m) => ({
            component: m.default,
          })),
        shouldRevalidate: shouldRevalidate,
      },
      {
        element: <LoaderComponent />,
        path: "modding/",
        loader: () =>
          import("./Modding/Modding").then((m) => ({ component: m.default })),
        shouldRevalidate: shouldRevalidate,
      },
      {
        element: <LoaderComponent />,
        path: "test/",
        loader: () => import("./Test").then((m) => ({ component: m.default })),
        shouldRevalidate: shouldRevalidate,
      },
      {
        element: <LoaderComponent />,
        path: "secrets/",
        loader: () =>
          import("./Secrets").then((m) => ({ component: m.default })),
        shouldRevalidate: shouldRevalidate,
      },
      {
        element: <PageNotFound />,
        path: "*",
      },
    ],
  },
];
export { routes };
