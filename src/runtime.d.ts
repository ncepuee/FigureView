declare module '*.svg' {
  const mark: string;
  export default mark;
}
declare module '*.ps1' {
  const program: string;
  export default program;
}
declare module 'electron' {
  export const shell: { openPath(file: string): Promise<string> };
}
