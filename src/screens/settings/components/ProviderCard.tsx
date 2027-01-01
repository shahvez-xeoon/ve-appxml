import {MaterialCommunityIcons} from '@expo/vector-icons';
import React, {useState} from 'react';
import {ActivityIndicator, Image, StyleSheet, Text, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {TVFocusable} from '../../../components/tv';
import ProviderAdultBadge from '../../../components/ProviderAdultBadge';
import ProviderCatalogBadge from '../../../components/ProviderCatalogBadge';
import {canBrowseProviderOnHome, isCatalogOnlyProvider} from '../../../lib/providers/capabilities';
import type {ProviderExtension} from '../../../lib/storage/extensionStorage';
import {useM3Colors} from '../../../theme/M3PaletteContext';
import {useTVFocusBorderColor} from '../../../lib/tv/useTVFocusBorderColor';
import {isTV} from '../../../lib/tv/constants';
import {DeprecatedProviderChip, ProviderStatusBadge, ProviderTestStatus} from './ProviderStatusBadge';
import {ProviderCardActions} from './ProviderCardActions';

export type {ProviderTestStatus};

interface ProviderCardProps {
  provider: ProviderExtension;
  itemKey: string;
  sourceLabel?: string;
  installed: boolean;
  active: boolean;
  installing: boolean;
  updating: boolean;
  testStatus: ProviderTestStatus;
  hasUpdate: boolean;
  hasSettings?: boolean;
  deprecated?: boolean;
  onDeprecatedPress?: () => void;
  primary: string;
  onActivate: () => void;
  onInstall: () => void;
  onUpdate: () => void;
  onTest: () => void;
  onUninstall: () => void;
  onOpenSettings?: () => void;
}

const ProviderCard = ({
  provider,
  itemKey,
  sourceLabel,
  installed,
  active,
  installing,
  updating,
  testStatus,
  hasUpdate,
  hasSettings,
  deprecated,
  onDeprecatedPress,
  primary,
  onActivate,
  onInstall,
  onUpdate,
  onTest,
  onUninstall,
  onOpenSettings,
}: ProviderCardProps) => {
  const colors = useM3Colors();
  const focusBorderColor = useTVFocusBorderColor();
  const [isCardFocused, setIsCardFocused] = useState(false);
  const resolvedSourceLabel =
    sourceLabel?.trim() || provider.source?.author || provider.source?.url;

  return (
    <View
      style={{
        marginHorizontal: 16,
        marginBottom: 10,
        overflow: 'hidden',
        backgroundColor: active ? 'rgba(30, 26, 58, 0.86)' : 'rgba(18, 16, 35, 0.78)',
        borderColor: active ? 'rgba(108, 140, 255, 0.65)' : 'rgba(165, 180, 252, 0.14)',
        borderRadius: 20,
        borderWidth: active ? 1.5 : 1,
      }}>
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255, 255, 255, 0.06)', 'rgba(108, 140, 255, 0.02)', 'rgba(0, 0, 0, 0.12)']}
        style={StyleSheet.absoluteFill}
      />
      {isTV && isCardFocused ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            borderRadius: 20,
            borderWidth: 2.5,
            borderColor: focusBorderColor,
            zIndex: 20,
          }}
        />
      ) : null}

      <View style={{flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, gap: 12}}>
        <TVFocusable
          disabled={!installed || !canBrowseProviderOnHome(provider)}
          onFocus={() => setIsCardFocused(true)}
          onBlur={() => setIsCardFocused(false)}
          onPress={onActivate}
          showFocusBorder={false}
          focusScale={1.01}
          borderRadius={16}
          style={{flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center'}}>
          <View
            style={{
              height: 46,
              width: 46,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              backgroundColor: 'rgba(30, 27, 56, 0.9)',
              borderRadius: 14,
              borderWidth: 1,
              borderColor: active ? 'rgba(108, 140, 255, 0.55)' : 'rgba(255, 255, 255, 0.10)',
            }}>
            {provider.icon ? (
              <Image source={{uri: provider.icon}} style={{height: '100%', width: '100%'}} resizeMode="cover" resizeMethod="resize" />
            ) : (
              <MaterialCommunityIcons name="cube-outline" size={24} color={colors.primary} />
            )}
          </View>

          <View style={{marginLeft: 12, flex: 1, minWidth: 0}}>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 6}}>
              <Text style={{fontSize: 16, fontWeight: '700', color: '#F8FAFC', flexShrink: 1}} numberOfLines={1}>
                {provider.display_name || 'Unknown Provider'}
              </Text>
              {active ? <View style={{width: 7, height: 7, borderRadius: 4, backgroundColor: '#38BDF8'}} /> : null}
              {isCatalogOnlyProvider(provider) && <ProviderCatalogBadge />}
              {provider.adult === true && <ProviderAdultBadge />}
            </View>
            <Text numberOfLines={1} style={{marginTop: 3, fontSize: 12, color: 'rgba(203, 213, 225, 0.72)'}}>
              {[provider.type ? provider.type.toUpperCase() : null, provider.version ? `v${provider.version}` : null, resolvedSourceLabel].filter(Boolean).join(' · ')}
            </Text>
          </View>
        </TVFocusable>

        {installed && hasUpdate && (
          <TVFocusable
            testID={`update-provider-${itemKey}`}
            accessibilityLabel={`Update ${provider.display_name}`}
            disabled={updating}
            onPress={onUpdate}
            borderRadius={12}
            focusScale={1.1}
            style={{
              height: 36,
              width: 36,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(56, 189, 248, 0.22)',
              borderWidth: 1,
              borderColor: 'rgba(56, 189, 248, 0.48)',
              borderRadius: 12,
            }}>
            {updating ? <ActivityIndicator size="small" color="#38BDF8" /> : <MaterialCommunityIcons name="update" size={18} color="#38BDF8" />}
          </TVFocusable>
        )}

        {!installed ? (
          <ProviderCardActions
            provider={provider}
            itemKey={itemKey}
            installed={false}
            installing={installing}
            testStatus={testStatus}
            hasSettings={hasSettings}
            primary={primary}
            onInstall={onInstall}
            onTest={onTest}
            onUninstall={onUninstall}
            onOpenSettings={onOpenSettings}
          />
        ) : (
          <ProviderStatusBadge status={testStatus} itemKey={itemKey} />
        )}
      </View>

      {installed && deprecated && onDeprecatedPress && (
        <DeprecatedProviderChip itemKey={itemKey} onPress={onDeprecatedPress} />
      )}

      {installed && (
        <>
          <View style={{marginHorizontal: 14, height: 1, backgroundColor: 'rgba(165, 180, 252, 0.10)'}} />
          <ProviderCardActions
            provider={provider}
            itemKey={itemKey}
            installed={true}
            installing={installing}
            testStatus={testStatus}
            hasSettings={hasSettings}
            primary={primary}
            onInstall={onInstall}
            onTest={onTest}
            onUninstall={onUninstall}
            onOpenSettings={onOpenSettings}
          />
        </>
      )}
    </View>
  );
};

export default React.memo(ProviderCard);
