/// <reference types="nativewind/types" />
/// <reference types="jest" />

declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}
