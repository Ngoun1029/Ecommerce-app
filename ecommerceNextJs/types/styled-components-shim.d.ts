declare module 'styled-components' {
  const styled: any;
  export default styled;
  export const ThemeProvider: any;
  export class ServerStyleSheet {
    instance: { clearTag: () => void };
    getStyleElement: () => any;
  }
  export const StyleSheetManager: any;
}
