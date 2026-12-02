import { Transform } from 'node:stream';
import { StringDecoder } from 'node:string_decoder';

function escapeCsvValue(value, separator) {
  const str = value === null || value === undefined ? '' : String(value);
  const needsQuotes =
    str.includes(separator) ||
    str.includes('"') ||
    str.includes('\n') ||
    str.includes('\r');

  if (needsQuotes) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function jsonToCsvStream(separator = ',') {
  const decoder = new StringDecoder('utf8');

  let headers = null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  let currentObject = '';
  let hasAnyObject = false;

  return new Transform({
    transform(chunk, _encoding, callback) {
      try {
        const text = decoder.write(chunk);

        for (let i = 0; i < text.length; i += 1) {
          const char = text[i];

          if (depth === 0) {
            if (char === '{') {
              depth = 1;
              currentObject = '{';
            }
            continue;
          }

          currentObject += char;

          if (inString) {
            if (escaped) {
              escaped = false;
            } else if (char === '\\') {
              escaped = true;
            } else if (char === '"') {
              inString = false;
            }
            continue;
          }

          if (char === '"') {
            inString = true;
          } else if (char === '{') {
            depth += 1;
          } else if (char === '}') {
            depth -= 1;

            if (depth === 0) {
              const obj = JSON.parse(currentObject);
              currentObject = '';
              hasAnyObject = true;

              if (!headers) {
                headers = Object.keys(obj);
                this.push(`${headers.map((h) => escapeCsvValue(h, separator)).join(separator)}\n`);
              }

              const row = headers
                .map((key) => escapeCsvValue(obj[key], separator))
                .join(separator);

              this.push(`${row}\n`);
            }
          }
        }

        callback();
      } catch (err) {
        callback(new Error(`Invalid JSON data: ${err.message}`));
      }
    },

    flush(callback) {
      const remaining = decoder.end().trim();

      if (depth !== 0 || inString || (remaining && remaining !== ']')) {
        callback(new Error('Unexpected end of JSON file'));
        return;
      }

      if (!hasAnyObject) {
        callback(new Error('JSON file does not contain any objects'));
        return;
      }

      callback();
    },
  });
}