import { sortCommands, type CommandInfo } from "../logic"

/** Where the command list of one folder lives on the server. */
export function commandsPath(directory: string | undefined, encode: (text: string) => string): string {
  return directory ? `/api/command?location%5Bdirectory%5D=${encode(directory)}` : "/api/command"
}

/** The command array inside the server's answer (`{ location, data: [...] }`). */
export function commandsOf(json: any): CommandInfo[] {
  const list = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : []
  return sortCommands(list)
}

