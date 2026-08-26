export type SupportedLanguage = 'en' | 'vi';

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English (US)', nativeName: 'English (US)', flag: '🇺🇸' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳' },
];

export interface CoreTranslations {
  common: {
    loading: string;
    save: string;
    cancel: string;
    create: string;
    update: string;
    edit: string;
    delete: string;
    actions: string;
    status: string;
    search: string;
    filter: string;
    all: string;
    refresh: string;
    confirm: string;
    close: string;
    back: string;
    next: string;
    yes: string;
    no: string;
    name: string;
    description: string;
    notes: string;
    success: string;
    error: string;
    warning: string;
    na: string;
    none: string;
    total: string;
    export: string;
    import: string;
  };
  auth: {
    title: string;
    subtitle: string;
    username: string;
    password: string;
    login: string;
    loggingIn: string;
    invalidCredentials: string;
    setupMasterAdmin: string;
    setupPrompt: string;
    email: string;
    fullName: string;
    confirmPassword: string;
    createAdmin: string;
    creatingAdmin: string;
    signOut: string;
  };
  nav: {
    brand: string;
    brandSub: string;
    dashboard: string;
    locations: string;
    assets: string;
    inventory: string;
    transactions: string;
    procurement: string;
    audits: string;
    scanner: string;
    users: string;
    collapseSidebar: string;
    expandSidebar: string;
  };
  dashboard: {
    totalAssets: string;
    deployedCount: string;
    inStockCount: string;
    rackOccupancy: string;
    allocatedUnits: string;
    lowStockSkus: string;
    warrantyAlerts: string;
    warrantyNotice: string;
    spatialCapacity: string;
    viewAllLocations: string;
    assetsCount: string;
    quickActions: string;
    rapidInbound: string;
    rapidInboundDesc: string;
    rackVisualizer: string;
    rackVisualizerDesc: string;
    telemetryNotice: string;
    movementLedger: string;
  };
  locations: {
    title: string;
    subtitle: string;
    addLocation: string;
    searchLocations: string;
    datacenterTree: string;
    rackElevation: string;
    frontFace: string;
    rearFace: string;
    occupiedU: string;
    freeU: string;
    mountDevice: string;
    unmount: string;
    relocate: string;
    locationType: string;
    facility: string;
    room: string;
    row: string;
    rack: string;
    shelf: string;
    bin: string;
    capacity: string;
    depth: string;
  };
}
