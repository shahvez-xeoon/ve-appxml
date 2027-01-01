import {MaterialCommunityIcons} from '@expo/vector-icons';
import React, {useEffect, useRef} from 'react';
import {ActivityIndicator, findNodeHandle, StyleSheet, Text, UIManager, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {isTV} from '../../../lib/tv';
import {TVFocusable, TVFocusGuide} from '../../../components/tv';
import type {ProviderExtension} from '../../../lib/storage/extensionStorage';
import type {ProviderTestStatus} from './ProviderStatusBadge';

interface ProviderCardActionsProps {
  provider: ProviderExtension;
  itemKey: string;
  installed: boolean;
  installing: boolean;
  testStatus: ProviderTestStatus;
  hasSettings?: boolean;
  primary: string;
  onInstall: () => void;
  onTest: () => void;
  onUninstall: () => void;
  onOpenSettings?: () => void;
}

export const ProviderCardActions: React.FC<ProviderCardActionsProps> = ({
  provider,
  itemKey,
  installed,
  installing,
  testStatus,
  hasSettings,
  primary,
  onInstall,
  onTest,
  onUninstall,
  onOpenSettings,
}) => {
  const testButtonRef = useRef<View>(null);
  const installFocusedRef = useRef(false);

  useEffect(() => {
    if (!isTV || !installed || !installFocusedRef.current) return;
    installFocusedRef.current = false;
    const timer = setTimeout(() => {
      const handle = findNodeHandle(testButtonRef.current);
      if (handle) UIManager.dispatchViewManagerCommand(handle, 'requestTVFocus', []);
    }, 50);
    return () => clearTimeout(timer);
  }, [installed]);

  if (!installed) {
    return (
      <TVFocusable
        testID={`install-provider-${itemKey}`}
        accessibilityLabel={`Install ${provider.display_name}`}
        disabled={installing}
        onPress={onInstall}
        onFocus={() => { installFocusedRef.current = true; }}
        onBlur={() => { installFocusedRef.current = false; }}
        borderRadius={999}
        focusScale={1.06}
        style={{
          height: 36,
          minWidth: 86,
          paddingHorizontal: 14,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 999,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: 'rgba(196, 214, 255, 0.42)',
          backgroundColor: 'rgba(56, 189, 248, 0.24)',
        }}>
        <LinearGradient
          pointerEvents="none"
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          colors={['rgba(56, 189, 248, 0.45)', 'rgba(139, 92, 246, 0.45)']}
          style={StyleSheet.absoluteFill}
        />
        {installing ? <ActivityIndicator size="small" color="#FFFFFF" /> : <MaterialCommunityIcons name="download" size={16} color="#FFFFFF" />}
        <Text style={{marginLeft: 5, fontSize: 12, fontWeight: '700', color: '#FFFFFF'}}>
          {installing ? '...' : 'Install'}
        </Text>
      </TVFocusable>
    );
  }

  return (
    <TVFocusGuide style={{flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingVertical: 10}}>
      <TVFocusable
        ref={testButtonRef}
        testID={`test-provider-${itemKey}`}
        accessibilityLabel={`Test ${provider.display_name}`}
        disabled={testStatus === 'testing'}
        onPress={onTest}
        borderRadius={12}
        focusScale={1.04}
        style={{
          height: 38,
          flex: 1,
          minWidth: 0,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 6,
          backgroundColor: 'rgba(108, 140, 255, 0.14)',
          borderWidth: 1,
          borderColor: 'rgba(165, 180, 252, 0.20)',
          borderRadius: 12,
        }}>
        {testStatus === 'testing' ? <ActivityIndicator size="small" color={primary} /> : <MaterialCommunityIcons name="flask-outline" size={16} color="#93C5FD" />}
        <Text numberOfLines={1} style={{marginLeft: 5, fontSize: 12, fontWeight: '600', color: '#E2E8F0'}}>
          {testStatus === 'testing' ? 'Testing' : 'Test'}
        </Text>
      </TVFocusable>

      {hasSettings && onOpenSettings && (
        <TVFocusable
          testID={`settings-provider-${itemKey}`}
          accessibilityLabel={`Settings for ${provider.display_name}`}
          onPress={onOpenSettings}
          borderRadius={12}
          focusScale={1.04}
          style={{
            height: 38,
            flex: 1,
            minWidth: 0,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 6,
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.12)',
            borderRadius: 12,
          }}>
          <MaterialCommunityIcons name="cog-outline" size={16} color="#E2E8F0" />
          <Text numberOfLines={1} style={{marginLeft: 5, fontSize: 12, fontWeight: '600', color: '#E2E8F0'}}>
            Config
          </Text>
        </TVFocusable>
      )}

      <TVFocusable
        testID={`uninstall-provider-${itemKey}`}
        accessibilityLabel={`Uninstall ${provider.display_name}`}
        onPress={onUninstall}
        borderRadius={12}
        focusScale={1.04}
        style={{
          height: 38,
          flex: 1,
          minWidth: 0,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 6,
          backgroundColor: 'rgba(244, 63, 94, 0.12)',
          borderWidth: 1,
          borderColor: 'rgba(244, 63, 94, 0.28)',
          borderRadius: 12,
        }}>
        <MaterialCommunityIcons name="delete-outline" size={16} color="#FDA4AF" />
        <Text numberOfLines={1} style={{marginLeft: 5, fontSize: 12, fontWeight: '600', color: '#FDA4AF'}}>
          Remove
        </Text>
      </TVFocusable>
    </TVFocusGuide>
  );
};
