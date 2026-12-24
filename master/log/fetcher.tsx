// withHooks
// noPage
import { LibDev_tokenProperty } from 'esoftplay/cache/lib/dev_token/import';
import { LibToken } from 'esoftplay/cache/lib/token/import';
import { LibUtils } from 'esoftplay/cache/lib/utils/import';
import esp from 'esoftplay/esp';


export interface LogFetcherArgs {

}
export interface LogFetcherProps {

}

const isValidJSON = (text: string) =>
  (text.startsWith("{") && text.endsWith("}")) || (text.startsWith("[") && text.endsWith("]"))

const parseResponse = (text: string) => isValidJSON(text) ? JSON.parse(text) : text

async function buildHeaders(url: string, isUpload?: boolean): Promise<Record<string, string>> {
  const headers: Record<string, string> = { version: String(esp.config()?.publish_id ?? '') }
  await LibToken.check()
  headers['token-access'] = (LibToken.get()?.access || "")

  if (esp.isDebug("")) {
    headers['installation-id'] = await LibUtils.getInstallationID()
    if (!url.startsWith("https://storage.googleapis.com/") && LibDev_tokenProperty?.state?.get())
      headers['Authorization'] = `Basic ${LibDev_tokenProperty?.state?.get()}`
  }
  if (!isUpload) headers['Content-Type'] = "application/x-www-form-urlencoded;charset=UTF-8"
  return headers
}

export async function secure(uri: string, post: any, apikey: string, log: (url: string, result: any) => void, token_uri: string = 'get_token') {
  uri = uri.replace(/\./g, '/')

  Object.keys(post).forEach((key) => {
    const postkey = post[key]
    post[key] = (typeof postkey == 'string') && postkey.includes('\\') && (postkey.startsWith("{") || postkey.startsWith("[")) ? JSON.parse(postkey) : postkey
  })
  let _payload: any = {}
  Object.keys(post).forEach((key) => {
    _payload[decodeURIComponent(encodeURIComponent(key))] = decodeURIComponent(encodeURIComponent(post[key]))
  })
  let _post: any = { payload: JSON.stringify(_payload) }
  if (apikey) {
    post.api_key = apikey
    _post.api_key = apikey
  }
  const ps = Object.keys(_post).map((key) => encodeURIComponent(key) + '=' + encodeURIComponent(_post[key])).join('&')

  const tokenUrl = esp.config('url') + token_uri
  const headers = await buildHeaders(tokenUrl)

  const res = await fetch(tokenUrl, {
    method: "POST",
    headers,
    cache: "no-store",
    Pragma: "no-cache",
    ['Cache-Control']: 'no-cache, no-store, must-revalidate',
    ['Expires']: 0,
    body: ps,
  })
  const resJson = parseResponse(await res.text())
  post.access_token = resJson?.result
  curl(uri, post, log)
}

export async function curl(uri: string, post: any, log: (uri: string, result: any) => void, is_upload?: boolean) {
  uri = uri.replace(/\./g, '/')
  const url = esp.config('url') + uri

  if (post) {
    if (is_upload) {
      let fd = new FormData();
      Object.keys(post).forEach((key) => {
        if (post[key] !== undefined) fd.append(key, post[key])
      });
      post = fd
    } else {
      post = Object.keys(post).map((key) => encodeURIComponent(key) + '=' + encodeURIComponent(post[key])).join('&')
    }
  }

  const headers = await buildHeaders(url, is_upload)

  fetch(url, {
    method: !post ? "GET" : "POST",
    headers,
    cache: "no-store",
    Pragma: "no-cache",
    ['Cache-Control']: 'no-cache, no-store, must-revalidate',
    ['Expires']: 0,
    mode: "cors",
    body: post,
    _post: post,
  } as any).then((res) => res.text()).then((resText) => {
    log(url, parseResponse(resText))
  })
}

export default function m(props: LogFetcherProps): any {
  return null
}