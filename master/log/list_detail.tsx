// withHooks

import { LibCurl } from 'esoftplay/cache/lib/curl/import';
import { LibDialog } from 'esoftplay/cache/lib/dialog/import';
import { LibIcon } from 'esoftplay/cache/lib/icon/import';
import { LibList } from 'esoftplay/cache/lib/list/import';
import { LibNavigation } from 'esoftplay/cache/lib/navigation/import';
import { LibProgress } from 'esoftplay/cache/lib/progress/import';
import { LibStatusbar } from 'esoftplay/cache/lib/statusbar/import';
import { LibStyle } from 'esoftplay/cache/lib/style/import';
import esp from 'esoftplay/esp';
import useSafeState from 'esoftplay/state';
import { Text, TouchableOpacity, View } from 'react-native';


export interface LogList_detailArgs {
}
export interface LogList_detailProps {
}

export default function m(props: LogList_detailProps): any {
  const { data, url, index } = LibNavigation.getArgsAll<any>(props)
  const logs = data[url]
  const endpointName = Object.keys(logs[0] ?? {})[0] ?? 'endpoint';
  const [collapsedHeaderMap, setCollapsedHeaderMap] = useSafeState<Record<number, boolean>>({});

  function sendMsg(isUri: boolean, item: any, item2: any) {
    let repaired = item.split('/')
    let getIDrepaired: any = {}
    if (repaired.length > 1) {
      const lastIdx = repaired.length - 1
      if (!isNaN(Number(repaired[lastIdx]))) {
        getIDrepaired['id'] = [repaired[lastIdx]];
        item = repaired.slice(0, lastIdx).join('/')
      }
    }

    let msg = [
      'slug: ' + '#' + esp?.appjson()?.expo?.slug,
      'domain: ' + esp.config()?.url.replace(/^https?:\/\//, ''),
    ]
    if (isUri) {
      msg.push(
        'uri: ' + item.replace(`/`, `.`),
        '\n',
        `bun import.js 'uri:::` + item.replace(`/`, `.`) + `~~~const IS_SECURE_POST = ` + JSON.stringify(Object.values<any>(item2)?.[0]?.secure) + `|||const EXTRACT = []|||const EXTRACT_CHECK = []|||const GET = ` + JSON.stringify(Object.assign(getIDrepaired, Object.values<any>(item2)?.[0]?.get), undefined, 2) + `|||const POST = ` + JSON.stringify(Object.values<any>(item2)?.[0]?.post, undefined, 2) + `|||module.exports = { POST, GET, IS_SECURE_POST, EXTRACT, EXTRACT_CHECK };'`
      )
    } else {
      const get = Object.assign(getIDrepaired, item2?.[item]?.get || {})
      const post = item2?.[item]?.post || {}

      let params: any = {}
      if (Object.keys(get).length > 0) {
        params["GET"] = get
      }
      if (Object.keys(post).length > 0) {
        params["POST"] = post
      }
      const _params = Object.keys(params).length > 0 ? ", " + JSON.stringify(params, undefined, 2) : ""

      msg.push(
        'feature: ' + item.replace(`/`, `.`),
        '\n',
        `bun import.js 'feature:::` + item.replace(`/`, `.`) + `~~~module.exports = [["` + item.replace('/', '.') + `"` + _params + `]]'`,
        'bun index.js ' + item.replace(`/`, `.`)
      )
    }

    let post = {
      text: msg.join('\n'),
      chat_id: '-610603314',
      disable_web_page_preview: true
    }
    LibProgress.show()
    new LibCurl().custom(`https://api.telegram.org/bot${esp.getRecoveryBot()}/sendMessage`, post, (res) => { console.log(res); LibProgress.hide() })
  }

  const buildQuery = (getObj?: Record<string, any>) => {
    if (!getObj || Object.keys(getObj).length === 0) return '';
    const qs = Object.entries(getObj)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join('&');
    return `?${qs}`;
  };

  function doCopyURL(item: any, key: string) {
    const domain = esp.config()?.url.replace(/^https?:\/\//, '').replace(/\/+$/, '')
    let fixDomain = `${domain}/`
    if (url.includes("http")) {
      fixDomain = ""
    } else {
      if (domain.includes("api.")) {
        fixDomain = esp.config("url")
      }
    }
    const fullQuery = buildQuery(item.get);
    const fullURL = `${fixDomain}${key}${fullQuery}`
    esp.mod("lib/utils").copyToClipboard(fullURL).then(() => {
      esp.modProp("lib/toast").show('Copied to clipboard')
    })
  }

  function renderItemsRecord(entryObj: any, idx: number) {
    const key = Object.keys(entryObj)[0];
    const item = entryObj[key];
    const isError = item.response.ok === 0 || item.response.status_code >= 400;
    const getEntries = Object.entries(item.get ?? {});
    const postHasKeys = Object.keys(item.post ?? {}).length > 0;
    const isHeaderCollapsed = Boolean(collapsedHeaderMap[idx])
    const headerCount = Object.keys(item.http_header ?? {}).length;

    return (
      <View key={`${key}-${idx}`} style={{ backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', overflow: 'hidden', marginHorizontal: 15, marginTop: 10, marginBottom: 10 }} >
        {/* Card Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' }} >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A' }}>
              /{item.module}
            </Text>
            {!item.secure && (
              <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, backgroundColor: '#FEE2E2' }} >
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#B91C1C' }}>
                  INSECURE
                </Text>
              </View>
            )}
          </View>
          <Text style={{ fontSize: 12, fontFamily: 'monospace', color: '#64748B' }}>
            {item.time}
          </Text>
        </View>

        {/* Card Body */}
        <View style={{ padding: 16, gap: 12 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {
              item?.response?.status_code &&
              <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, backgroundColor: isError ? '#FEE2E2' : '#DCFCE7' }} >
                <Text style={{ fontSize: 12, fontWeight: '600', color: isError ? '#B91C1C' : '#15803D' }} >
                  {item.response.status_code}
                </Text>
              </View>
            }
            <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE' }} >
              <Text style={{ fontSize: 12, color: '#1D4ED8' }}>
                Size: <Text style={{ fontWeight: '600' }}>{item.size}</Text>
              </Text>
            </View>
            <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, backgroundColor: '#DCFCE7', borderWidth: 1, borderColor: '#BBF7D0' }} >
              <Text style={{ fontSize: 12, color: '#15803D' }}>
                Time: <Text style={{ fontWeight: '600' }}>{item.response_time}</Text>
              </Text>
            </View>
          </View>

          {/* GET / POST Box */}
          <View style={{ backgroundColor: '#F8FAFC', borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', padding: 12, gap: 8 }} >
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: '#64748B', width: 40 }}>
                GET
              </Text>
              <View style={{ flex: 1, gap: 4 }}>
                {getEntries.map(([paramKey, paramVal]) => (
                  <View key={paramKey} style={{ flexDirection: 'row', justifyContent: 'space-between' }} >
                    <Text style={{ fontSize: 12, fontFamily: 'monospace', color: '#64748B' }}>
                      {paramKey}
                    </Text>
                    <Text style={{ fontSize: 12, fontWeight: '600', fontFamily: 'monospace', color: '#0F172A' }} >
                      {JSON.stringify(paramVal)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
            <View style={{ borderTopWidth: 1, borderTopColor: '#E2E8F0', paddingTop: 8, flexDirection: 'row', gap: 16 }} >
              <Text style={{ fontSize: 12, fontWeight: '600', color: '#64748B', width: 40 }}>
                POST
              </Text>
              <Text style={{ fontSize: 12, fontFamily: 'monospace', color: '#64748B' }}>
                {postHasKeys ? JSON.stringify(item.post, null, 2) : '{}'}
              </Text>
            </View>
          </View>

          {/* HTTP HEADER */}
          <View style={{ gap: 6 }}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                setCollapsedHeaderMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
              }}
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#64748B' }}>
                  {'HTTP HEADER'}
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '500', color: '#64748B' }}>
                  ({headerCount})
                </Text>
              </View>
              <Text style={{ fontSize: 12, fontWeight: '500', color: '#64748B' }}>
                {isHeaderCollapsed ? 'Hide ▾' : 'Show ▸'}
              </Text>
            </TouchableOpacity>
            {(isHeaderCollapsed) && (
              <View style={{ backgroundColor: '#0F172A', borderRadius: 8, padding: 14 }}>
                <Text style={{ fontSize: 12, fontFamily: 'monospace', color: '#E2E8F0', lineHeight: 18 }} >
                  {JSON.stringify(item.http_header, null, 2)}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Bottom 4-Action Bar */}
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#E2E8F0' }} >
          <TouchableOpacity
            onPress={() => doCopyURL(item, key)}
            style={{ flex: 1, paddingVertical: 12, alignItems: 'center', borderRightWidth: 1, borderRightColor: '#E2E8F0' }} >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#0F172A' }}>
              COPY URL
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => sendMsg(false, url, logs[idx])}
            style={{ flex: 1, paddingVertical: 12, alignItems: 'center', borderRightWidth: 1, borderRightColor: '#E2E8F0' }} >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#0F172A' }}>
              FEATURE
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              if (Object.values(data?.[url]?.[0]?.[url]?.get)?.length > 0 || Object.values(data?.[url]?.[0]?.[url]?.post)?.length > 0) {
                LibDialog.warningConfirm('SQL INJECTION', 'Proses inject berlangsung selama kurang lebih 5 menit tergantung dari koneksi. Lanjutkan?', 'Lanjutkan', () => {
                  LibNavigation.navigate('log/progress', {
                    route: [logs[idx]]
                  })
                }, 'Batal', () => { })
              }
            }}
            style={{ flex: 1, paddingVertical: 12, alignItems: 'center', borderRightWidth: 1, borderRightColor: '#E2E8F0' }} >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#B91C1C' }}>
              INTRUDE
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => LibNavigation.navigate('log/detail', { data: logs[idx] })}
            style={{ flex: 1, paddingVertical: 12, alignItems: 'center', backgroundColor: '#1D4ED8' }} >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#FFFFFF' }}>
              RESULT
            </Text>
          </TouchableOpacity>
        </View>
      </View >
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Top Header */}
      <LibStatusbar style='dark' />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, paddingTop: 12 + LibStyle.STATUSBAR_HEIGHT, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' }} >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
          <TouchableOpacity
            onPress={() => LibNavigation.back()}
            style={{ width: 36, height: 36, borderRadius: 9999, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' }} >
            <LibIcon name='arrow-left' color='#0F172A' size={24} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ fontSize: 16, fontWeight: '700', color: '#0F172A' }}>
              {endpointName}
            </Text>
            <Text style={{ fontSize: 12, color: '#64748B' }}>
              {logs.length} {logs.length === 1 ? 'request' : 'requests'} logged
            </Text>
          </View>
        </View>
      </View>
      <LibList
        data={logs}
        extraData={collapsedHeaderMap}
        renderItem={renderItemsRecord}
      />
    </View>
  )
}