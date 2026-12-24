// withHooks
import { FlashList } from '@shopify/flash-list';
import { LibIcon } from 'esoftplay/cache/lib/icon/import';
import { LibNavigation } from 'esoftplay/cache/lib/navigation/import';
import { LibProgress } from 'esoftplay/cache/lib/progress/import';
import { LibStyle } from 'esoftplay/cache/lib/style/import';
import { LibToastProperty } from 'esoftplay/cache/lib/toast/import';
import { LibUtils } from 'esoftplay/cache/lib/utils/import';
import { LogHeader } from 'esoftplay/cache/log/header/import';
import esp from 'esoftplay/esp';
import useSafeState from 'esoftplay/state';
import Storage from 'esoftplay/storage';
import React, { useCallback } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

export interface LogDetailArgs {
  data: any
}
export interface LogDetailProps { }

type JsonRow = {
  id: string
  key: string
  value: any
  depth: number
  isOpen: boolean
  type: 'node' | 'closing'
  kind: 'object' | 'array' | 'value'
  size: number
}

const INDENT = 12
const LONG_VALUE = 32 // longer strings get their own full-width block

const toRows = (data: any, parentId = '', depth = 0): JsonRow[] => {
  if (data === null || typeof data !== 'object') return []

  return Object.entries(data).map(([key, value], index) => ({
    id: parentId ? `${parentId}|${index}` : `${index}`,
    key,
    value,
    depth,
    isOpen: false,
    type: 'node' as const,
    kind: Array.isArray(value) ? 'array' : value !== null && typeof value === 'object' ? 'object' : 'value',
    size: value !== null && typeof value === 'object' ? Object.keys(value).length : 0
  }))
}

const closingRow = (item: JsonRow): JsonRow => ({ ...item, id: `${item.id}|close`, type: 'closing' })

const expandAll = (data: any, parentId = '', depth = 0): JsonRow[] => {
  const result: JsonRow[] = []
  toRows(data, parentId, depth).forEach((item) => {
    if (item.size === 0) {
      result.push(item)
      return
    }
    result.push({ ...item, isOpen: true }, ...expandAll(item.value, item.id, depth + 1), closingRow(item))
  })
  return result
}

const valueColor = (value: any) => {
  if (typeof value === 'number') return '#b5cea8'
  if (typeof value === 'boolean' || value === null) return '#569cd6'
  return '#ce9178'
}

const copy = (value: any, label: string) => {
  const text = typeof value === 'string' ? value : JSON.stringify(value, undefined, 2)
  LibUtils.copyToClipboard(text).then(() => {
    LibToastProperty.show(`${label} copied`)
  })
}

const Guides = ({ depth }: { depth: number }) => (
  <>
    {Array.from({ length: depth }, (_, i) => <View key={i} style={styles.guide} />)}
  </>
)

export default function m(props: LogDetailProps): any {
  const data = LibNavigation.getArgs(props, 'data')
  const [displayData, setDisplayData] = useSafeState<JsonRow[]>(expandAll(data))

  const toggleNode = useCallback((item: JsonRow, index: number) => {
    const next = [...displayData]
    next[index] = { ...item, isOpen: !item.isOpen }

    if (item.isOpen) {
      const prefix = `${item.id}|`
      setDisplayData(next.filter((node) => !node.id.startsWith(prefix)))
      return
    }
    next.splice(index + 1, 0, ...toRows(item.value, item.id, item.depth + 1), closingRow(item))
    setDisplayData(next)
  }, [displayData])

  const renderItem = ({ item, index }: { item: JsonRow, index: number }) => {
    const [open, close] = item.kind === 'array' ? ['[', ']'] : ['{', '}']

    if (item.type === 'closing') {
      return (
        <View style={styles.row}>
          <Guides depth={item.depth} />
          <View style={styles.caret} />
          <Text style={[styles.code, styles.bracket]}>{close}</Text>
        </View>
      )
    }

    const expandable = item.size > 0
    const isLong = item.kind === 'value' && typeof item.value === 'string' && item.value.length > LONG_VALUE

    return (
      <Pressable
        onPress={expandable ? () => toggleNode(item, index) : undefined}
        onLongPress={() => copy(item.value, item.key)}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <Guides depth={item.depth} />
        <Text style={styles.caret}>{expandable ? (item.isOpen ? '▼' : '▶') : ''}</Text>
        <View style={styles.content}>
          <Text style={styles.code}>
            <Text style={styles.key}>{item.key}: </Text>
            {item.kind !== 'value' ? (
              <Text style={styles.bracket}>
                {item.size === 0 ? open + close : item.isOpen ? open : `${open}…${close} ${item.size}`}
              </Text>
            ) : !isLong && (
              <Text style={{ color: valueColor(item.value) }}>{JSON.stringify(item.value)}</Text>
            )}
          </Text>
          {isLong && (
            <Text style={[styles.code, styles.longValue]}>{JSON.stringify(item.value)}</Text>
          )}
        </View>
      </Pressable>
    )
  }

  const sendToTelegram = () => {
    const config = esp.config()
    const api = Object.keys(data)[0]

    const notes: string[] = [
      '#debugger_result',
      'slug: ' + '#' + esp?.appjson()?.expo?.slug,
      'domain: ' + config?.url.replace(/^https?:\/\//, ''),
      'api: ' + api,
      'sender: ' + esp.mod('user/class')?.state()?.get()?.email
    ]

    LibProgress.show('Sedang mengirim result API ke Telegram..')
    Storage.setItem('log_result_api', JSON.stringify(data, undefined, 2)).then(() => {
      Storage.sendTelegram('log_result_api', notes.join('\n'), () => {
        LibProgress.hide()
      }, () => {
        LibProgress.hide()
      }, '-1001737180019', () => api)
    })
  }

  function sendAsCURL() {
    const config = esp.config()
    const [api, item] = Object.entries<any>(data)[0]

    // single-quote for the shell, escaping any quote inside the value
    const quote = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`
    const text = (v: any) => typeof v === 'object' ? JSON.stringify(v) : String(v)
    const entries = (obj: any) => Object.entries(obj || {}).filter(([, v]) => v !== undefined && v !== null)

    let url = /^https?:\/\//.test(api) ? api : `${config?.url.replace(/\/+$/, '')}/${api.replace(/^\/+/, '')}`
    const query = entries(item?.get).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(text(v))}`).join('&')
    if (query) url += (url.includes('?') ? '&' : '?') + query

    const parts = [`curl -i ${quote(url)}`]
    entries(item?.http_header).forEach(([k, v]) => {
      const value = text(v)
      // "Name;" is how curl sends a header with an empty value
      parts.push(`-H ${quote(value ? `${k}: ${value}` : `${k};`)}`)
    })
    // --data-urlencode makes curl send a form-encoded POST
    entries(item?.post).forEach(([k, v]) => {
      parts.push(`--data-urlencode ${quote(`${encodeURIComponent(k)}=${text(v)}`)}`)
    })

    const notes: string[] = [
      '#debugger_curl',
      'slug: ' + '#' + esp?.appjson()?.expo?.slug,
      'domain: ' + config?.url.replace(/^https?:\/\//, ''),
      'api: ' + api,
      'sender: ' + esp.mod('user/class')?.state()?.get()?.email
    ]

    LibProgress.show('Sedang mengirim cURL ke Telegram..')
    Storage.setItem('log_result_curl', parts.join(' \\\n  ')).then(() => {
      Storage.sendTelegram('log_result_curl', notes.join('\n'), () => {
        LibProgress.hide()
      }, () => {
        LibProgress.hide()
      }, '-1001737180019', () => api)
    })
  }

  return (
    <View style={styles.screen}>
      <LogHeader title={"Result API"} />
      <View style={{ flex: 1 }}>
        <FlashList
          data={displayData}
          renderItem={renderItem}
          estimatedItemSize={30}
          keyExtractor={(item) => item.id}
          getItemType={(item) => item.type}
          contentContainerStyle={{ paddingVertical: 8 }}
        />
      </View>
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          onPress={sendAsCURL}
          style={({ pressed }) => [styles.button, styles.copyButton, pressed && styles.buttonPressed]}>
          <LibIcon name='send' size={18} color="#d4d4d4" />
          <Text allowFontScaling={false} style={[styles.buttonText, { color: '#d4d4d4' }]}>Send As CURL</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={sendToTelegram}
          style={({ pressed }) => [styles.button, styles.sendButton, { backgroundColor: LibStyle.colorPrimary }, pressed && styles.buttonPressed]}>
          <LibIcon name='send' size={18} color="white" />
          <Text allowFontScaling={false} style={[styles.buttonText, { color: 'white' }]}>Send to dev-error</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#1e1e1e' },
  row: { flexDirection: 'row', alignItems: 'stretch', minHeight: 30, paddingHorizontal: 8 },
  pressed: { backgroundColor: '#2a2d2e' },
  guide: { width: INDENT, borderLeftWidth: 1, borderLeftColor: '#3c3c3c' },
  caret: { width: 16, color: '#888', fontSize: 10, lineHeight: 20, paddingVertical: 5 },
  content: { flex: 1, paddingVertical: 5 },
  code: { fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', fontSize: 13, lineHeight: 20, color: '#ccc' },
  key: { color: '#9cdcfe' },
  bracket: { color: '#ffd700', fontWeight: 'bold' },
  longValue: { color: '#ce9178', backgroundColor: '#262626', borderRadius: 4, padding: 8, marginTop: 2 },
  footer: { flexDirection: 'row', gap: 10, padding: 12, backgroundColor: '#252526', borderTopWidth: 1, borderTopColor: '#3c3c3c' },
  button: { minHeight: 48, paddingHorizontal: 12, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  copyButton: { flex: 1, backgroundColor: '#333333', borderWidth: 1, borderColor: '#4a4a4a' },
  sendButton: { flex: 1.4 },
  buttonPressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },
  buttonText: { flexShrink: 1, fontSize: 14, fontWeight: '600', textAlign: 'center' }
})