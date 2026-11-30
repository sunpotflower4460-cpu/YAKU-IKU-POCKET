import { Ionicons } from '@expo/vector-icons';
import { Link, type Href } from 'expo-router';
import { Platform, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

// React Native Web forwards anchor attributes on views via hrefAttrs.
export const externalAnchorProps = Platform.select({
  web: { hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } },
  default: {},
});

export function GuideLink({ href, label, accessibilityLabel = label, external = false, dismissTo = false }: {
  href: Href;
  label: string;
  accessibilityLabel?: string;
  external?: boolean;
  /** For a link from a stacked screen back to a tab: reuse the open tabs. */
  dismissTo?: boolean;
}) {
  const { colors, minTapTarget } = useTheme();

  return (
    <Link href={href} dismissTo={dismissTo} asChild>
      <TouchableOpacity
        {...(external ? externalAnchorProps : {})}
        accessibilityRole="link"
        accessibilityLabel={accessibilityLabel}
        activeOpacity={0.75}
        style={StyleSheet.flatten([styles.link, { minHeight: minTapTarget }])}
      >
        <Text style={[styles.label, { color: colors.accentPrimary }]}>{label}</Text>
        <Ionicons name={external ? 'open-outline' : 'arrow-forward'} size={16} color={colors.accentPrimary} aria-hidden importantForAccessibility="no" />
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  link: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '100%' },
  label: { flexShrink: 1, fontSize: 14, lineHeight: 20, fontWeight: '700' },
});
