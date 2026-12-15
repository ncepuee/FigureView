declare module '*.svg' {
  const mark: string;
  export default mark;
}
declare module 'electron' {
  export const shell: {
    openPath(file: string): Promise<string>;
    showItemInFolder(fullPath: string): void;
  };
}
