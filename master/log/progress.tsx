// withHooks
import { LibNavigation } from 'esoftplay/cache/lib/navigation/import';
import { LibStatusbar } from 'esoftplay/cache/lib/statusbar/import';
import { LibStyle } from 'esoftplay/cache/lib/style/import';
import { LogAttack_historyProperty } from 'esoftplay/cache/log/attack_history/import';
import { LogLoggerProperty } from 'esoftplay/cache/log/logger/import';
import { LogSql_inject } from 'esoftplay/cache/log/sql_inject/import';
import useGlobalState, { useGlobalReturn } from 'esoftplay/global';

import React, { useEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';


export interface LogProgressArgs {
  route: string
}
export interface LogProgressProps {

}

const _state = useGlobalState(0)

export function state(): useGlobalReturn<any> {
  return _state
}

const _value = useGlobalState({ current_value: '', result_length: 0 })

export function curValue(): useGlobalReturn<any> {
  return _value
}

const Dot = ({ color }: { color: string }) => (
  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
)

export default function m(props: LogProgressProps): any {
  const route = LibNavigation.getArgs(props, 'route')
  const maxLength = LogSql_inject().length - 1
  const [state, setState] = _state.useState()
  const [value, setValue] = _value.useState()
  const progress = Math.min(1, maxLength > 0 ? state / maxLength : 0)
  const percent = Math.floor(progress * 100)
  const done = state == maxLength

  useEffect(() => {
    LogLoggerProperty.forceStopLog(false)
    LogLoggerProperty.doLogger(route, (r: any, url) => {
      if (url) {
        const old = LogAttack_historyProperty.state().get()
        LogAttack_historyProperty.state().set({ ...old, [url]: r })
        LibNavigation.replace('log/attack_list', { data: r })
      }
    }, true)
    return () => LogLoggerProperty.forceStopLog(true)
  }, [])

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <LibStatusbar style='dark' />

      <View style={{ paddingHorizontal: 16, paddingVertical: 12, paddingTop: 12 + LibStyle.STATUSBAR_HEIGHT, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' }}>
        <Text style={{ fontSize: 11, fontWeight: '600', color: '#94A3B8' }}>SQL INJECTION</Text>
        <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: '700', color: '#0F172A' }}>
          {Object.keys(route?.[0] ?? {})[0] ?? 'target'}
        </Text>
      </View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 }}>
        <View style={{ width: '100%', maxWidth: 420, backgroundColor: 'white', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 24, alignItems: 'center' }}>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: done ? '#DCFCE7' : '#EFF6FF' }}>
            {!done && <Dot color='#2563EB' />}
            <Text style={{ fontSize: 12, fontWeight: '700', color: done ? '#15803D' : '#1D4ED8' }}>
              {done ? 'Selesai' : 'Sedang memproses'}
            </Text>
          </View>

          <Text style={{ fontSize: 40, fontWeight: '800', color: '#0F172A', marginTop: 16 }}>{percent}%</Text>
          <Text style={{ fontSize: 13, fontFamily: 'monospace', color: '#64748B', marginTop: 2 }}>{state} / {maxLength} payloads</Text>

          <View style={{ marginTop: 20, width: '100%', height: 10, borderRadius: 5, backgroundColor: '#F1F5F9', overflow: 'hidden' }}>
            <View style={{ width: `${progress * 100}%`, height: '100%', borderRadius: 5, backgroundColor: done ? '#22C55E' : '#2563EB' }} />
          </View>

          <Pressable
            onPress={() => LogLoggerProperty.forceStopLog(true)}
            style={({ pressed }) => [
              { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24, backgroundColor: '#DC2626', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10 },
              pressed && { opacity: 0.85 }
            ]}>
            <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: 'white' }} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: 'white', letterSpacing: 0.5 }}>STOP ATTACK</Text>
          </Pressable>
        </View>
      </View>

      <View style={{ backgroundColor: '#0F172A', paddingTop: 10, paddingBottom: 14, paddingHorizontal: 16, borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Dot color='#FF5F57' />
          <Dot color='#FEBC2E' />
          <Dot color='#28C840' />
          <Text style={{ marginLeft: 6, fontSize: 11, fontFamily: 'monospace', color: '#64748B' }} numberOfLines={1}>
            attacking {Object.keys(route?.[0] ?? {})[0] ?? ''}
          </Text>
        </View>
        <ScrollView style={{ maxHeight: 60 }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Text style={{ flex: 1, fontSize: 12, fontFamily: 'monospace', color: '#4ADE80' }} numberOfLines={2}>
              {value?.current_value}
            </Text>
            <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, backgroundColor: '#1E293B', alignSelf: 'flex-start' }}>
              <Text style={{ fontSize: 11, fontFamily: 'monospace', color: '#93C5FD' }}>{value?.result_length}</Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  )
}