// withHooks
import { LibDialog } from 'esoftplay/cache/lib/dialog/import';
import { LibIcon } from 'esoftplay/cache/lib/icon/import';
import { LibList } from 'esoftplay/cache/lib/list/import';
import { LibNavigation } from 'esoftplay/cache/lib/navigation/import';
import { LibObject } from 'esoftplay/cache/lib/object/import';
import useGlobalState, { useGlobalReturn } from 'esoftplay/global';

import { LogHeader } from 'esoftplay/cache/log/header/import';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';


export interface LogAttack_listArgs {

}
export interface LogAttack_listProps {

}

const _state = useGlobalState<any>({}, { persistKey: 'log/attack_history', inFile: true })

export function state(): useGlobalReturn<any> {
  return _state
}

export default function m(props: LogAttack_listProps): any {
  const [state, setState] = _state.useState()

  function renderItems(item: any, i: number) {
    return (
      <Pressable
        onPress={() => LibNavigation.navigate('log/attack_list', { data: Object.values(state[item]) })}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <Text numberOfLines={2} style={styles.url}>{item}</Text>
        <Pressable accessibilityLabel={`Delete log ${item}`} onPress={() => {
          LibDialog.warningConfirm('Hapus?', "Hapus Log " + item + " ?", 'Hapus', () => {
            setState((old: any) => LibObject.unset(old, item)())
          }, 'Batal', () => { })
        }} style={styles.remove}>
          <LibIcon name="delete" size={20} color='#8c8c8c' />
        </Pressable>
      </Pressable >
    )
  }

  return (
    <View style={{ flex: 1 }}>
      <LogHeader title={"Riwayat SQL Injection"} />
      <LibList
        extraData={state}
        data={Object.keys(state)}
        renderItem={renderItems}
      />

    </View>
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
