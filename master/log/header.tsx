// withHooks
// noPage

import { LibIcon } from 'esoftplay/cache/lib/icon/import';
import { LibNavigation } from 'esoftplay/cache/lib/navigation/import';
import { LibStatusbar } from 'esoftplay/cache/lib/statusbar/import';
import { LibStyle } from 'esoftplay/cache/lib/style/import';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';


export interface LogHeaderArgs {

}
export interface LogHeaderProps {
  title: string
  subtitle?: string
}
export default function m(props: LogHeaderProps): any {
  return (
    <>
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
              {props?.title}
            </Text>
            {
              props?.subtitle && props?.subtitle != "" &&
              <Text style={{ fontSize: 12, color: '#64748B' }}>
                {props?.subtitle}
              </Text>
            }
          </View>
        </View>
      </View>

    </>
  )
}