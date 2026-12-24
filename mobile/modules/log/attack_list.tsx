// withHooks
import { LibIcon } from 'esoftplay/cache/lib/icon/import';
import { LibList } from 'esoftplay/cache/lib/list/import';
import { LibNavigation } from 'esoftplay/cache/lib/navigation/import';
import { LibSlidingup } from 'esoftplay/cache/lib/slidingup/import';
import { LibStatusbar } from 'esoftplay/cache/lib/statusbar/import';
import { LibStyle } from 'esoftplay/cache/lib/style/import';
import { LogAttack_item } from 'esoftplay/cache/log/attack_item/import';
import useSafeState from 'esoftplay/state';

import React, { useRef } from 'react';
import { Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native';


export interface LogAttack_listArgs {
  data: any
}
export interface LogAttack_listProps {

}
// distinct, readable-on-white group colors (cycled if there are more groups than colors)
const colors = ['#2563EB', '#DB2777', '#059669', '#D97706', '#7C3AED', '#0D9488', '#DC2626', '#64748B'];

export default function m(props: LogAttack_listProps): any {
  const { data } = LibNavigation.getArgsAll(props)
  const [resLength, setResLength] = useSafeState('0')
  const slidingRes = useRef<LibSlidingup>(null)

  const unique = data.map((t: any) => t.result_length).filter((x: any, i: number, a: any) => a.indexOf(x) == i)
  const colorByLength = unique.reduce((obj: any, id: any, i: number) => Object.assign(obj, { [id]: colors[i % colors.length] }), {})

  const filteredData = resLength != "0" ? data.filter((t: any) => t.result_length == resLength) : data

  function renderItem(item: any, i: number) {
    return (
      <LogAttack_item key={i} {...item} index={item} color={colorByLength?.[item?.result_length]} />
    )
  }

  function renderUnique(x: any, i: number) {
    const active = resLength == x
    return (
      <Pressable
        key={i}
        onPress={() => { setResLength(x); slidingRes?.current?.hide() }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10, marginRight: 10, borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: active ? LibStyle.colorPrimary : '#F1F5F9' }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colorByLength?.[x] }} />
        <Text style={{ fontSize: 13, fontWeight: '600', color: active ? 'white' : '#334155' }}>{x}</Text>
      </Pressable>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <LibStatusbar style='dark' />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, paddingTop: 12 + LibStyle.STATUSBAR_HEIGHT, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' }} >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
          <TouchableOpacity
            onPress={() => LibNavigation.back()}
            style={{ width: 36, height: 36, borderRadius: 9999, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' }} >
            <LibIcon name='arrow-left' color='#0F172A' size={24} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 11, fontWeight: '600', color: '#94A3B8' }}>ATTACK</Text>
            <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: '700', color: '#0F172A' }}>
              {data?.[0]?.url}
            </Text>
          </View>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' }}>
        <View>
          <Text style={{ fontSize: 12, color: '#64748B' }}>Total result</Text>
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#0F172A' }}>{filteredData?.length}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {
            resLength != "0" &&
            <Pressable onPress={() => { setResLength("0") }} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F1F5F9', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8 }}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: '#334155' }}>{resLength}</Text>
              <LibIcon size={15} name='close' color='#64748B' />
            </Pressable>
          }
          <Pressable
            onPress={() => slidingRes?.current?.show()}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: '#E2E8F0', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 }} >
            <LibIcon size={16} name='filter-variant' color='#334155' />
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#334155' }}>Result Length</Text>
          </Pressable>
        </View>
      </View>

      <LibList
        data={filteredData}
        keyExtractor={(x: any, i: number) => i.toString()}
        renderItem={renderItem}
      />

      <LibSlidingup ref={slidingRes}>
        <View style={{ backgroundColor: 'white', borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16, paddingBottom: 24 }}>
          <View style={{ alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', marginBottom: 14 }} />
          <Text style={{ textAlign: 'center', fontSize: 14, fontWeight: '700', color: '#0F172A' }}>Filter by result length</Text>
          <ScrollView style={{ maxHeight: LibStyle.height * 0.6, minHeight: 100 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: 16 }}>
              {unique?.map?.(renderUnique)}
            </View>
          </ScrollView>
        </View>
      </LibSlidingup>
    </View>
  )
}