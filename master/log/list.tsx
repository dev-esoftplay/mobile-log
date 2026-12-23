// withHooks
import { LibCurl } from 'esoftplay/cache/lib/curl/import';
import { LibDialog } from 'esoftplay/cache/lib/dialog/import';
import { LibIcon } from 'esoftplay/cache/lib/icon/import';
import { LibList } from 'esoftplay/cache/lib/list/import';
import { LibNavigation } from 'esoftplay/cache/lib/navigation/import';
import { LibProgress } from 'esoftplay/cache/lib/progress/import';
import { LibStyle } from 'esoftplay/cache/lib/style/import';
import { LibUtils } from 'esoftplay/cache/lib/utils/import';
import { LogItem2 } from 'esoftplay/cache/log/item2/import';
import { LogStateProperty } from 'esoftplay/cache/log/state/import';
import { LogTokenProperty } from 'esoftplay/cache/log/token/import';
import { UserClass } from 'esoftplay/cache/user/class/import';

import esp from 'esoftplay/esp';
import useSafeState from 'esoftplay/state';
import Constants from 'expo-constants';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

export interface LogListArgs {

}
export interface LogListProps {
  onClose: () => void
}

const Action = ({ icon, label, color = '#000000', onPress }: any) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
    <LibIcon name={icon} size={22} color={color} />
    <Text allowFontScaling={false} numberOfLines={1} style={[styles.actionText, { color }]}>{label}</Text>
  </Pressable>
)

export default function m(props: LogListProps): any {
  const urlList = LogStateProperty.state().get()
  const user = UserClass.state().useSelector((s: any) => s)
  const urlData = urlList?.reduce?.((r: any, a: any) => {
    r[Object.keys(a)[0]] = [...r[Object.keys(a)[0]] || [], a]
    return r
  }, {}) || {};
  const urls = Object.keys(urlData)
  const [enableLog, setEnableLog] = LogStateProperty.enableLog().useState()
  const token = LogTokenProperty.state().useSelector(s => s)
  const [counter, setCounter] = useSafeState(0)

  function sendTelegram(lines: string[]) {
    const post = {
      text: lines.join('\n'),
      chat_id: '-610603314',
      disable_web_page_preview: true
    }
    LibProgress.show()
    new LibCurl().custom(`https://api.telegram.org/bot${esp.getRecoveryBot()}/sendMessage`, post, () => LibProgress.hide())
  }

  const header = () => [
    'slug: ' + '#' + esp?.appjson()?.expo?.slug,
    'domain: ' + esp.config().url.replace(/^https?:\/\//, ''),
  ]
  const username = () => (user.username).split('@')[0].replace(/\./g, '_')

  function sendToken() {
    const _token = token.split('|').map((x: any) => isNaN(x) ? `"${x}"` : Number(x))
    sendTelegram([
      ...header(),
      'username:' + username(),
      '\n',
      `bun import.js 'token:::` + username() + `~~~[` + _token + `]'`,
    ])
  }

  async function sendInstallationId() {
    const installationId = await LibUtils.getInstallationID()
    sendTelegram([
      ...header(),
      'username: ' + username(),
      'device: ' + Platform.OS + ' | ' + Constants.deviceName,
      'installation_id: ' + installationId,
    ])
  }

  function removeLogItem(item: any) {
    LibDialog.warningConfirm('Hapus?', "Hapus Log " + item + " ?", 'Hapus', () => {
      LogStateProperty.state().set(urlList.filter((t: any) => Object.keys(t)?.[0] !== item))
      setCounter(counter + 1)
    }, 'Batal', () => { })
  }

  function open(route: string) {
    props?.onClose?.()
    LibNavigation.navigate(route)
  }

  function clearAll() {
    props?.onClose?.()
    if (urlList?.length > 0) {
      LibDialog.warningConfirm('Hapus?', 'Hapus List Log?', 'Hapus', () => {
        LogStateProperty.state().reset()
        setCounter(counter + 1)
      }, 'Batal', () => { })
    }
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: LibStyle.STATUSBAR_HEIGHT }]}>
        <View style={styles.titleBar}>
          <Pressable accessibilityLabel="Close" onPress={() => LibNavigation.back()} style={styles.close}>
            <LibIcon name="chevron-down" size={26} color="#000000" />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.title}>API debugger</Text>
              <Text style={styles.subtitle}>{urls.length} endpoints, {urlList?.length || 0} requests</Text>
            </View>
          </Pressable>
          <Pressable accessibilityRole="switch" accessibilityState={{ checked: !!enableLog }} hitSlop={10} onPress={() => setEnableLog(!enableLog)} style={[styles.toggle, { borderColor: enableLog ? '#4ec97a' : '#f07070' }]}>
            <View style={[styles.dot, { backgroundColor: enableLog ? '#4ec97a' : '#f07070' }]} />
            <Text style={[styles.toggleText, { color: enableLog ? '#4ec97a' : '#f07070' }]}>{enableLog ? 'Logging on' : 'Logging off'}</Text>
          </Pressable>
        </View>
        <View style={styles.actions}>
          {!!user?.id && <Action icon="account-outline" label="Token" onPress={() => LibDialog.confirm("Konfirmasi ?", "Kirim User Token?", "KIRIM", () => sendToken(), "BATAL", () => { })} />}
          {!!user?.id && <Action icon="cellphone-information" label="Install ID" onPress={() => LibDialog.confirm("Konfirmasi ?", "Kirim Installation ID?", "KIRIM", () => sendInstallationId(), "BATAL", () => { })} />}
          <Action icon="bug-outline" label="Features" onPress={() => open('log/feature')} />
          <Action icon="format-list-bulleted" label="History" onPress={() => open('log/attack_history')} />
          <Action icon="delete" label="Clear all" color="#f07070" onPress={clearAll} />
        </View>
      </View>
      {urls.length === 0 ?
        <Text style={styles.empty}>{enableLog ? 'No requests yet. Use the app and they will show up here.' : 'Logging is off. Turn it on to record requests.'}</Text>
        :
        <LibList
          extraData={urlList}
          staticHeight={60}
          onRefresh={() => setCounter(counter + 1)}
          data={urls}
          renderItem={(item: any, i: number) => (
            <LogItem2 item={item} key={item} urlData={urlData} index={i} onClose={props.onClose} onRemoveItem={() => removeLogItem(item)} />
          )}
        />
      }
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { backgroundColor: 'white', height: '100%' },
  header: { backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#e6e6e6', paddingHorizontal: 8, paddingBottom: 8 },
  titleBar: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingRight: 8 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', flexDirection: "row", flex: 1 },
  title: { color: '#000000', fontSize: 17, fontWeight: '700' },
  subtitle: { color: '#9a9a9a', fontSize: 12 },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 16, paddingHorizontal: 10, height: 32 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  toggleText: { fontSize: 12, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 6 },
  action: { flex: 1, minHeight: 52, borderRadius: 10, backgroundColor: '#f1f1f1', alignItems: 'center', justifyContent: 'center', gap: 2 },
  actionText: { fontSize: 11 },
  pressed: { opacity: 0.6 },
  empty: { color: '#9a9a9a', textAlign: 'center', padding: 32, lineHeight: 20 }
})