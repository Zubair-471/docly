declare module "mammoth" {
  export interface MammothInput {
    arrayBuffer: ArrayBuffer;
    buffer?: Uint8Array;
  }

  export interface MammothResult {
    value: string;
    messages: { type: string; message: string }[];
  }

  export function extractRawText(input: MammothInput): Promise<MammothResult>;
  export function convertToHtml(input: MammothInput): Promise<MammothResult>;
}
