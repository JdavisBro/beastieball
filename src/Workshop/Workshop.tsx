import { useEffect, useRef, useState } from "react";
import { WorkshopData } from "./types";
import WorkshopEditPlay from "./Play";
import { saveZip } from "./export";
import { loadZip, newWorkshopData } from "./import";
import styles from "./Workshop.module.css";
import useLocalization from "../localization/useLocalization";
import OpenGraph from "../shared/OpenGraph";
import Header from "../shared/Header";
import InfoTabberHeader from "../shared/InfoTabber";

export function StringDataInput({
  value,
  setValue,
}: {
  value: string;
  setValue: (new_value: string) => void;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(event) => setValue(event.currentTarget.value)}
    />
  );
}

function WorkshopEditData({
  workshopData,
  setWorkshopData,
}: {
  workshopData: WorkshopData;
  setWorkshopData: React.Dispatch<React.SetStateAction<WorkshopData>>;
}) {
  const { L } = useLocalization();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const setKey: <T extends keyof WorkshopData>(
    key: T,
    value: WorkshopData[T],
  ) => void = (key, value) => {
    setWorkshopData((data) => {
      return { ...data, [key]: value };
    });
  };

  return (
    <div className={styles.boxContent}>
      <label>
        {L("workshop.modInfo.name")}
        <StringDataInput
          value={workshopData.name}
          setValue={(value) => setKey("name", value)}
        />
      </label>
      <label>
        {L("workshop.modInfo.author")}
        <StringDataInput
          value={workshopData.author}
          setValue={(value) => setKey("author", value)}
        />
      </label>
      <div>
        <label>
          {L("workshop.modInfo.majorVersion")}
          <input
            type="number"
            value={workshopData.major_version}
            onChange={(event) =>
              setKey("major_version", event.currentTarget.value)
            }
          />
        </label>
        <label>
          {L("workshop.modInfo.minorVersion")}
          <input
            type="number"
            value={workshopData.minor_version}
            onChange={(event) =>
              setKey("minor_version", event.currentTarget.value)
            }
          />
        </label>
      </div>
      <button
        onClick={() => {
          setWorkshopData((old_data) => ({
            ...old_data,
            plays: [
              ...old_data.plays,
              {
                name: "",
                type: 0,
                use: 0,
                pow: 0,
                target: 0,
                effects: [],
                learnedby: [],
              },
            ],
          }));
        }}
      >
        {L("workshop.modInfo.addPlay")}
      </button>
      <div>
        <button onClick={() => saveZip(workshopData, L)}>
          {L("workshop.modInfo.save")}
        </button>
        <button
          onClick={() => {
            if (fileInputRef.current) fileInputRef.current.click();
          }}
        >
          {L("workshop.modInfo.load")}
        </button>
        <input
          type="file"
          onChange={(event) =>
            loadZip(event.currentTarget.files?.[0], L)
              .then((newData) => {
                if (newData) setWorkshopData(newData);
              })
              .catch((reason) => console.log(reason))
          }
          accept=".zip,application/zip"
          style={{ display: "none" }}
          onClick={(event) => (event.currentTarget.value = "")}
          ref={fileInputRef}
        />
      </div>
    </div>
  );
}

function WorkshopInner({
  workshopData,
  setWorkshopData,
}: {
  db: IDBDatabase;
  workshopData: WorkshopData;
  setWorkshopData: React.Dispatch<React.SetStateAction<WorkshopData>>;
}) {
  const { L } = useLocalization();

  const [tab, setTab] = useState(0);

  const tabs = [
    [
      L("workshop.modInfo.title"),
      <WorkshopEditData
        workshopData={workshopData}
        setWorkshopData={setWorkshopData}
      />,
    ],
  ].concat(
    workshopData.plays.map((play, index) => [
      L("workshop.play.title", { index: String(index + 1), name: play.name }),
      <WorkshopEditPlay
        key={index}
        play={play}
        setPlay={(new_play) =>
          setWorkshopData((old_data) => {
            old_data.plays[index] =
              typeof new_play == "function"
                ? new_play(old_data.plays[index])
                : new_play;
            return { ...old_data, plays: old_data.plays };
          })
        }
        deletePlay={() => {
          setWorkshopData((old_data) => {
            old_data.plays.splice(index, 1);
            return { ...old_data, plays: old_data.plays };
          });
        }}
      />,
    ]),
  );

  return (
    <div>
      <InfoTabberHeader
        tab={tab}
        setTab={setTab}
        tabs={tabs.map(([tabName]) => tabName)}
      />
      {tabs[tab]?.[1]}
    </div>
  );
}

export default function Workshop() {
  const { L } = useLocalization();

  const [db, setDb] = useState<IDBDatabase | null>(null);
  const [dbError, setDbError] = useState(false);

  const [workshopData, setWorkshopData] = useState<WorkshopData | null>(null);

  const getDb = () => {
    const request = indexedDB.open("Workshop");
    request.onsuccess = () => {
      const db = request.result;
      setDb(db);
      setDbError(false);
    };
    request.onerror = () => {
      setDbError(true);
    };
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore("Mod1");
    };
  };

  useEffect(getDb, []);

  useEffect(() => {
    if (!db) return;
    const transaction = db.transaction("Mod1");
    const store = transaction.objectStore("Mod1");
    const request = store.get("data.json");
    request.onsuccess = () => {
      if (request.result) {
        setWorkshopData(request.result);
      } else {
        setWorkshopData(newWorkshopData());
      }
    };
    request.onerror = () => {
      setWorkshopData(newWorkshopData());
    };
  }, [db]);

  useEffect(() => {
    if (!db || !workshopData) return;
    const transaction = db.transaction("Mod1", "readwrite");
    const store = transaction.objectStore("Mod1");
    store.put(workshopData, "data.json");
  }, [db, workshopData]);

  return (
    <>
      <OpenGraph
        title={L("common.title", {
          page: L("workshop.title"),
        })}
        description={L("workshop.description")}
        image="gameassets/sprMainmenu/12.png"
        url="workshop/"
      />
      <Header title={L("workshop.title")} returnButtonTo="/#more" />
      {db && workshopData ? (
        <WorkshopInner
          db={db}
          workshopData={workshopData}
          setWorkshopData={(new_data) =>
            setWorkshopData((old_data) =>
              typeof new_data == "function"
                ? new_data(old_data ?? newWorkshopData())
                : new_data,
            )
          }
        />
      ) : dbError ? (
        <>
          {L("workshop.error")}
          <br />
          <button onClick={getDb}>{L("workshop.tryAgain")}</button>
        </>
      ) : (
        L("common.loadingNoDot")
      )}
    </>
  );
}
