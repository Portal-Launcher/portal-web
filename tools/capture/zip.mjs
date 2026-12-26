// A zip file with nothing packed: enough for the made-up mods, which the launcher opens to read who they are.
import { crc32 } from "node:zlib";
export function zip(files) {
  const parts = [],
    index = [];
  let at = 0;
  for (const [name, body] of Object.entries(files)) {
    const data = Buffer.from(body),
      file = Buffer.from(name),
      same = Buffer.alloc(26);
    same.writeUInt16LE(20, 0);
    same.writeUInt32LE(0x5b9a6000, 6); // a day in 2025
    same.writeUInt32LE(crc32(data), 10);
    same.writeUInt32LE(data.length, 14);
    same.writeUInt32LE(data.length, 18);
    same.writeUInt16LE(file.length, 22);
    const where = Buffer.alloc(14);
    where.writeUInt32LE(at, 10);
    parts.push(Buffer.from("PK\x03\x04"), same, file, data);
    index.push(Buffer.from("PK\x01\x02\x14\0", "latin1"), same, where, file);
    at += 30 + file.length + data.length;
  }
  const list = Buffer.concat(index),
    end = Buffer.alloc(18);
  end.writeUInt16LE(Object.keys(files).length, 4);
  end.writeUInt16LE(Object.keys(files).length, 6);
  end.writeUInt32LE(list.length, 8);
  end.writeUInt32LE(at, 12);
  return Buffer.concat([...parts, list, Buffer.from("PK\x05\x06"), end]);
}
