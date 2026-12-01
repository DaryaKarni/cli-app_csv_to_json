import {Transform} from 'node:stream';
import {StringDecoder} from 'node:string_decoder';

export function csvToJsonStream(separator){
  const decoder = new StringDecoder('utf8');
  let remainder = '';
  let headers = null;
  let isFirstRecord = true;
  let lineNumber = 0;

  function formatLine(line){
    lineNumber += 1;

    if(!line.trim()){
      return null;
    }

    if(headers === null){
      const cleanLine = line.replace(/^\uFEFF/, '');
      const parsedHeaders = cleanLine.split(separator);
      
      if (parsedHeaders.some((header) => !header.trim())) {
        throw new Error(`Invalid CSV header at line ${lineNumber}: empty column name`);
      }

      headers = parsedHeaders;
      return '[\n';
    } else {

      const values = line.split(separator);

      if (values.length !== headers.length) {
        throw new Error(
          `Invalid CSV at line ${lineNumber}: expected ${headers.length} columns, got ${values.length}`
        );
      }

      const object = values.reduce((obj, el, index) => {
        obj[headers[index]] = el;
        return obj;
      },{})
      
      const formatedLine = `  ${JSON.stringify(object, null, 2).replace(/\n/g, '\n  ')}`;

      if (isFirstRecord) {
        isFirstRecord = false;
        return formatedLine;
      }

      return `,\n${formatedLine}`;  
    }
  }

  return new Transform({
    transform(chunk, encoding, callback){
      try {
        const text = remainder + decoder.write(chunk);
        const lines = text.split(/\r?\n/);
        remainder = lines.pop();

        for (const line of lines){
          const output = formatLine(line);
          if(output !== null){
            this.push(output);
          }
        }
        callback();
      } catch (err) {
        callback(err);
      }
    },

    flush(callback) {
      try{
        const tail = remainder + decoder.end();

        if(tail){
          const output = formatLine(tail);
          if(output !== null){
            this.push(output);
          }
        }

        this.push(headers !== null ? '\n]\n' : '[]\n');
        callback();
      } catch(err) {
        callback(err);
      }
    }
  })
}
