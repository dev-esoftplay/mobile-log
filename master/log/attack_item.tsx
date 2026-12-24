// withHooks
// noPage
import { LibIcon } from 'esoftplay/cache/lib/icon/import';
import { LibNavigation } from 'esoftplay/cache/lib/navigation/import';
import { LibToastProperty } from 'esoftplay/cache/lib/toast/import';
import { LibUtils } from 'esoftplay/cache/lib/utils/import';

import React from 'react';
import { Pressable, Text, View } from 'react-native';


export interface LogAttack_itemArgs {

}
export interface LogAttack_itemProps {
  get: any
  post: any,
  uri: string,
  url: string,
  message: string
  ok: string
  status_code: string
  result: any,
  index: number,
  id: number,
  result_length: number,
  filtered: any,
  color: string
}

const mono = { fontSize: 12, lineHeight: 17, fontFamily: 'monospace' } as const

const PayloadRow = ({ name, value }: { name: string, value: any }) => (
  <View style={{ flexDirection: 'row', gap: 8 }}>
    <Text style={[mono, { color: '#64748B' }]}>{name}</Text>
    <Text style={[mono, { flex: 1, color: '#15803D' }]} numberOfLines={2}>{String(value)}</Text>
  </View>
)

const PayloadSection = ({ title, params }: { title: string, params: any }) => {
  const keys = Object.keys(params ?? {})
  if (keys.length === 0) return null
  return (
    <View style={{ marginTop: 6 }}>
      <Text style={[mono, { color: '#94A3B8', marginBottom: 4 }]}>{title}</Text>
      <View style={{ gap: 2 }}>
        {keys.map((k) => <PayloadRow key={k} name={k} value={params[k]} />)}
      </View>
    </View>
  )
}

export default function m(props: LogAttack_itemProps): any {
  const get = props?.get ?? {}
  const post = props?.post ?? {}
  const response = {
    ok: props.ok,
    message: props.message,
    status_code: props.status_code,
    result: props.result,
  }

  const data = {
    [props.url]: {
      'url': props.url,
      'uri': props.uri,
      'GET': { ...get },
      'POST': { ...post },
      'RESPONSE': response
    }
  }

  function copyPayload() {
    LibUtils.copyToClipboard(JSON.stringify(data || {}, undefined, 2)).then(() => {
      LibToastProperty.show('result disalin')
    })
  }

  return (
    <Pressable
      onPress={() => LibNavigation.navigate('log/detail', { data: [data] })}
      style={({ pressed }) => [
        { flexDirection: 'row', gap: 10, paddingVertical: 14, paddingHorizontal: 15, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
        pressed && { backgroundColor: '#F8FAFC' }
      ]}>
      <View style={{ width: 8, borderRadius: 4, backgroundColor: props?.color || '#CBD5E1' }} />

      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#64748B' }}>{props?.id}</Text>
          </View>
          {!!props.status_code &&
            <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, backgroundColor: props.ok == '0' ? '#FEE2E2' : '#DCFCE7' }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: props.ok == '0' ? '#B91C1C' : '#15803D' }}>{props.status_code}</Text>
            </View>
          }
        </View>

        <PayloadSection title='GET' params={get} />
        <PayloadSection title='POST' params={post} />
      </View>

      <View style={{ alignItems: 'flex-end', gap: 8 }}>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: '#0F172A' }}>{props?.result_length}</Text>
          <Text style={{ fontSize: 10, color: '#94A3B8' }}>length</Text>
        </View>
        <Pressable
          accessibilityLabel="Copy payload"
          onPress={copyPayload}
          hitSlop={8}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#F8FAFC' }}>
          <LibIcon name='content-copy' size={13} color='#334155' />
          <Text style={{ fontSize: 11, fontWeight: '600', color: '#334155' }}>COPY</Text>
        </Pressable>
      </View>
    </Pressable>
  )
}