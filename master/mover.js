const fs = require('fs');
const path = require('path');
const espPath = '../esoftplay/';

/* replace a marker only when it is the whole word, not a prefix of another marker */
function replaceMarker(source, marker, code) {
  const escaped = marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`${escaped}(?![A-Za-z0-9_])`, 'g');
  // a function replacement keeps "$&", "$'", etc. in the code literal
  return source.replace(regex, () => code);
}

/* inject curl with logger */
const logPath = path.join(espPath, 'modules/log');
const curlPath = path.join(espPath, 'modules/lib/curl.ts');

if (fs.existsSync(logPath) && fs.existsSync(curlPath)) {
  const original = fs.readFileSync(curlPath, 'utf8');

  const injections = {
    '//api_logger_import': ``,
    '//api_logger': `if (esp.modProp("log/state")) {
          var resJson = typeof resText == 'string' && ((resText.startsWith("{") && resText.endsWith("}")) || (resText.startsWith("[") && resText.endsWith("]"))) ? JSON.parse(resText) : resText
          esp.modProp("log/state").doLogCurl(this.uri, this.url, post, this.isSecure, resJson, esp.mod("user/routes").getCurrentRouteName())
        }`,
    '//api_init_time': `esp.modProp("log/state")?.stateResponseTime?.set?.({ start: Date.now(), end: 0 })`,
    '//api_logger_headers': `esp.modProp("log/state")?.stateHttpHeader?.set?.(esp.mod("lib/object").assign({}, this.header)())`,
  };

  let curl = original;
  for (const [marker, code] of Object.entries(injections)) {
    curl = replaceMarker(curl, marker, code);
  }

  if (curl !== original) {
    fs.writeFileSync(curlPath, curl);
    console.log("LibCUrl Fix !");
  }
}