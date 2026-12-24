// withHooks

import { LibDialog } from 'esoftplay/cache/lib/dialog/import';
import { LibList } from 'esoftplay/cache/lib/list/import';
import { LibNavigation } from 'esoftplay/cache/lib/navigation/import';
import { LogHeader } from 'esoftplay/cache/log/header/import';
import esp from 'esoftplay/esp';
import useSafeState from 'esoftplay/state';
import { Text, TouchableOpacity, View } from 'react-native';


export interface LogList_detailArgs {
}
export interface LogList_detailProps {
}

const LONG_VALUE = 24
const mono = { fontSize: 12, lineHeight: 18, fontFamily: 'monospace' } as const

const ParamRow = ({ name, value }: { name: string, value: any }) => {
  const text = JSON.stringify(value) ?? 'undefined'
  const isLong = text.length > LONG_VALUE || name.length > LONG_VALUE
  return (
    <View style={{ flexDirection: isLong ? 'column' : 'row', alignItems: isLong ? 'stretch' : 'flex-start', gap: isLong ? 2 : 8 }}>
      <Text style={[mono, { color: '#64748B' }]}>{name}</Text>
      <Text selectable style={[mono, { fontWeight: '600', color: '#0F172A' }, isLong ? { backgroundColor: '#EEF2F7', borderRadius: 4, paddingHorizontal: 8, paddingVertical: 4 } : { flex: 1, textAlign: 'right' }]}>
        {text}
      </Text>
    </View>
  )
}

const ParamSection = ({ title, params }: { title: string, params?: Record<string, any> }) => {
  const entries = Object.entries(params ?? {})
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <Text style={{ width: 36, fontSize: 12, lineHeight: 18, fontWeight: '600', color: '#64748B' }}>{title}</Text>
      <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
        {entries.length > 0 ?
          entries.map(([name, value]) => <ParamRow key={name} name={name} value={value} />)
          :
          <Text style={[mono, { color: '#64748B' }]}>{'{}'}</Text>
        }
      </View>
    </View>
  )
}

export default function m(props: LogList_detailProps): any {
  const { data, url, index } = LibNavigation.getArgsAll<any>(props)
  const logs = data[url]
  const endpointName = Object.keys(logs[0] ?? {})[0] ?? 'endpoint';
  const [collapsedHeaderMap, setCollapsedHeaderMap] = useSafeState<Record<number, boolean>>({});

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
    const isHeaderCollapsed = Boolean(collapsedHeaderMap[idx])
    const headerCount = Object.keys(item.http_header ?? {}).length;

    return (
      <View key={`${key}-${idx}`} style={{ backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', overflow: 'hidden', marginHorizontal: 15, marginTop: 10, marginBottom: 10 }} >
        {/* Card Header */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' }} >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 }}>
            <Text style={{ flexShrink: 1, fontSize: 14, fontWeight: '700', color: '#0F172A' }}>
              /{item.module}
            </Text>
            {item?.secure && (
              <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, backgroundColor: '#DCFCE7' }} >
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#15803D' }}>SECURE</Text>
              </View>
            )}
          </View>
          <Text style={{ fontSize: 12, fontFamily: 'monospace', color: '#64748B' }}>{item.time}</Text>
        </View>

        {/* Card Body */}
        <View style={{ padding: 16, gap: 12 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {
              !!item?.response?.status_code &&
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
            <ParamSection title='GET' params={item.get} />
            <View style={{ height: 1, backgroundColor: '#E2E8F0' }} />
            <ParamSection title='POST' params={item.post} />
          </View>

          {/* HTTP HEADER */}
          <View style={{ gap: 6 }}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                setCollapsedHeaderMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
              }}
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 2 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#64748B' }}>
                HTTP HEADER ({headerCount})
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '500', color: '#64748B' }}>
                {isHeaderCollapsed ? 'Hide ▾' : 'Show ▸'}
              </Text>
            </TouchableOpacity>
            {isHeaderCollapsed && (
              <View style={{ backgroundColor: '#F1F5F9', borderRadius: 8, padding: 14 }}>
                <Text selectable style={[mono, { color: '#0F172A' }]}>
                  {JSON.stringify(item.http_header, null, 2)}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Bottom Action Bar */}
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#E2E8F0' }} >
          <TouchableOpacity
            onPress={() => doCopyURL(item, key)}
            style={{ flex: 1, paddingVertical: 12, alignItems: 'center', borderRightWidth: 1, borderRightColor: '#E2E8F0' }} >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#0F172A' }}>COPY URL</Text>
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
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#B91C1C' }}>INTRUDE</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => LibNavigation.navigate('log/detail', { data: logs[idx] })}
            style={{ flex: 1, paddingVertical: 12, alignItems: 'center', backgroundColor: '#1D4ED8' }} >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#FFFFFF' }}>RESULT</Text>
          </TouchableOpacity>
        </View>
      </View >
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <LogHeader title={endpointName} subtitle={`${logs.length} ${logs.length === 1 ? 'request' : 'requests'} logged`} />
      <LibList
        data={logs}
        extraData={collapsedHeaderMap}
        renderItem={renderItemsRecord}
      />
    </View>
  )
}