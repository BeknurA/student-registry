declare module 'react-devtools-inline/backend' {
  export function initialize(target: Window): void;
  export function activate(target: Window): void;
}
declare module 'react-devtools-inline/frontend' {
  export function initialize(target: Window): React.ComponentType<{ browserTheme?: 'light' | 'dark'; showTabBar?: boolean }>;
}
