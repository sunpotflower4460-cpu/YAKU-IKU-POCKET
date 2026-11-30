import { Alert, AlertButton, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { create } from 'zustand';
import { useTheme } from '../theme/ThemeProvider';
import { useModalPadding } from './useModalPadding';

type Dialog = { title: string; message?: string; buttons: AlertButton[] };

const useDialogStore = create<{ dialog: Dialog | null }>(() => ({ dialog: null }));

/**
 * `Alert.alert` that also works on web, where React Native's version does
 * nothing. Native keeps the system alert.
 */
export function showAlert(title: string, message?: string, buttons?: AlertButton[]): void {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons);
    return;
  }
  useDialogStore.setState({
    dialog: { title, message, buttons: buttons?.length ? buttons : [{ text: 'OK' }] },
  });
}

/** Renders web dialogs. Mounted once, inside the theme provider. */
export function DialogHost() {
  const dialog = useDialogStore((state) => state.dialog);
  const theme = useTheme();
  const modalPadding = useModalPadding(20);
  if (Platform.OS !== 'web' || !dialog) return null;

  function choose(button?: AlertButton) {
    useDialogStore.setState({ dialog: null });
    button?.onPress?.();
  }
  const cancel = dialog.buttons.find((button) => button.style === 'cancel');

  return (
    <Modal visible transparent animationType="none" onRequestClose={() => choose(cancel)}>
      <View style={[styles.overlay, { backgroundColor: theme.colors.overlay }, modalPadding]}>
        <View
          style={[styles.card, { backgroundColor: theme.colors.surfacePrimary, borderColor: theme.colors.borderSubtle }]}
          accessibilityViewIsModal
        >
          <Text style={[styles.title, { color: theme.colors.textPrimary }]} accessibilityRole="header">{dialog.title}</Text>
          {!!dialog.message && <Text style={[styles.message, { color: theme.colors.textSecondary }]}>{dialog.message}</Text>}
          {dialog.buttons.map((button) => (
            <Pressable
              key={button.text}
              style={({ pressed }) => [styles.button, { backgroundColor: theme.colors.surfaceSecondary }, pressed && styles.pressed]}
              onPress={() => choose(button)}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.buttonText,
                  { color: button.style === 'destructive' ? theme.colors.statusDanger : theme.colors.textPrimary },
                ]}
              >
                {button.text}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 400, maxHeight: '90%', borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 18, gap: 8, overflow: 'scroll' },
  title: { fontSize: 17, lineHeight: 24, fontWeight: '800', textAlign: 'center' },
  message: { fontSize: 14, lineHeight: 22, textAlign: 'center', marginBottom: 4 },
  button: { minHeight: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  buttonText: { fontSize: 15, lineHeight: 20, fontWeight: '700', textAlign: 'center' },
  pressed: { opacity: 0.7 },
});
