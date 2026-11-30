// ---------------- EVENTS
export type EventName =
  | "created"
  | "activated"
  | "updated"
  | "closed";
export interface TabEvent {
    time: number;
    name: EventName;
    id: number;
    url: string | null;
    info: {
        title: string | null;
        status: string | null;
    } | null;
}
export interface AggregatedIdEvent {
  time: number;
  name: EventName;
}
export type PerIdResult = Record<number, AggregatedIdEvent[]>;
export type PerEventResult = Record<EventName, number[]>;
export type PerUrlResult = string[];

// ---------------- CATALOG
export type Need =
  | "trop_onglets"
  | "aller_retour"
  | "copier_coller"
  | "ouverture_quotidienne"
  | "traduction"
  | "lecture_longue"
  | "raccourcis_clavier";
export type CatalogEntryType = "chrome_feature" | "extension";
export interface CatalogEntry {
    id: string;
    type: CatalogEntryType;
    name: string;
    summary: string;
    needs: Need[];
    url: string;
    shortcut: string | null;
    last_verified: string | null;
}
export interface CatalogData {
    entries: CatalogEntry[];
}


// ---------------- PRETTY RECOMMENDATIONS
export interface UIRecommendation {
  behaviourPhrase: string,
  needPhrase: string,
  recommendationPhrases: {phrase: string, details: string},
  urlForHelp: string
}
export interface UIRecommendationList {
  uirecommendations: UIRecommendation[]
}


// ---------------- EXTENSIONS DL
export interface InstalledExtension {
    id: string;
    name: string;
    enabled: boolean;
}

export interface InstalledExtensionList {
  installedExtensions: InstalledExtension[];
}

// ---------------- LLM NOTES
export interface Conclusion {
  events:string | null,
  recommendations:string | null,
  others: string | null
}


// ---------------- SUCCESS
export interface Success {
  success: boolean,
  details: string | null,
}