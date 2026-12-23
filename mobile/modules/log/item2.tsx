// withHooks
// noPage
import { LibIcon } from 'esoftplay/cache/lib/icon/import';
import { LibNavigation } from 'esoftplay/cache/lib/navigation/import';

import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

export interface LogItem2Args {

}
export interface LogItem2Props {
  urlData: any,
  item: any,
  index: number
  onRemoveItem?: () => void
  from?: string
}
export default function m(props: LogItem2Props): any {
  const { urlData, item, index, from } = props
  const count = urlData?.[item]?.length || 0

  return (
    <Pressable
      onPress={() => LibNavigation.navigate('log/list_detail', { data: urlData, url: item, index })}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Text numberOfLines={2} style={styles.url}>{item}</Text>
      <View style={styles.badge}>
        <Text allowFontScaling={false} style={styles.badgeText}>{count}</Text>
      </View>
      {
        from != 'url_list' ?
          <Pressable accessibilityLabel={`Delete log ${item}`} onPress={() => props.onRemoveItem?.()} style={styles.remove}>
            <LibIcon name="delete" size={20} color='#8c8c8c' />
          </Pressable>
          : <View style={{ width: 12 }} />
      }
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: { height: 60, flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 4, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e6e6e6' },
  pressed: { backgroundColor: 'white' },
  url: { flex: 1, marginRight: 10, color: '#000000', fontSize: 14, lineHeight: 20, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  badge: { minWidth: 28, height: 22, paddingHorizontal: 8, borderRadius: 11, backgroundColor: 'orange', alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#ffd700' },
  remove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }
})