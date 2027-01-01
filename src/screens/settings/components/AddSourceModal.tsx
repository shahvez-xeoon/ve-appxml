import {MaterialCommunityIcons} from '@expo/vector-icons';
import React, {useEffect, useRef, useState} from 'react';
import {Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, TextInput, View} from 'react-native';
import Text from '../../../components/ui/Text';
import {TVFocusable, TVFocusGuide} from '../../../components/tv';
import {useM3Colors} from '../../../theme/M3PaletteContext';
import {useTVFocusBorderColor} from '../../../lib/tv/useTVFocusBorderColor';
import {isTV} from '../../../lib/tv';

interface AddSourceModalProps {
  visible: boolean;
  initialValue?: string;
  initialToken?: string;
  importingFile?: boolean;
  onClose: () => void;
  onAdd: (value: string, token?: string) => void;
  onImportFile?: () => void | Promise<void>;
}

const REMOTE_ROWS_LOWER = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', '_'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', '-', '.', '/'],
];

const REMOTE_ROWS_UPPER = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', '_'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '-', ':', '@'],
];

export const AddSourceModal: React.FC<AddSourceModalProps> = ({
  visible,
  initialValue,
  initialToken,
  importingFile = false,
  onClose,
  onAdd,
  onImportFile,
}) => {
  const colors = useM3Colors();
  const focusBorderColor = useTVFocusBorderColor();
  const sourceInputRef = useRef<TextInput>(null);
  const tokenInputRef = useRef<TextInput>(null);

  const [sourceValue, setSourceValue] = useState(initialValue || '');
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [tokenValue, setTokenValue] = useState(initialToken || '');
  const [showToken, setShowToken] = useState(false);
  const [isTokenFocused, setIsTokenFocused] = useState(false);
  const [remotePadTarget, setRemotePadTarget] = useState<'source' | 'token' | null>(null);
  const [remoteCaps, setRemoteCaps] = useState(false);

  useEffect(() => {
    if (visible && initialValue) setSourceValue(initialValue);
  }, [visible, initialValue]);

  useEffect(() => {
    if (visible && initialToken) {
      setIsPrivate(true);
      setTokenValue(initialToken);
    }
  }, [visible, initialToken]);

  const resetForm = () => {
    setSourceValue('');
    setIsPrivate(false);
    setTokenValue('');
    setShowToken(false);
    setRemotePadTarget(null);
    setRemoteCaps(false);
  };

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      e => setKeyboardHeight(e.endCoordinates.height),
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardHeight(0),
    );
    return () => { showSub.remove(); hideSub.remove(); };
  }, []);

  const handleClose = () => { resetForm(); onClose(); };
  const handleConfirm = () => {
    const trimmed = sourceValue.trim();
    if (trimmed) {
      onAdd(trimmed, isPrivate ? tokenValue : undefined);
      resetForm();
    }
  };

  const appendRemoteChar = (ch: string) => {
    if (remotePadTarget === 'token') setTokenValue(prev => prev + ch);
    else if (remotePadTarget === 'source') setSourceValue(prev => prev + ch);
  };
  const backspaceRemote = () => {
    if (remotePadTarget === 'token') setTokenValue(prev => prev.slice(0, -1));
    else if (remotePadTarget === 'source') setSourceValue(prev => prev.slice(0, -1));
  };
  const clearRemoteTarget = () => {
    if (remotePadTarget === 'token') setTokenValue('');
    else if (remotePadTarget === 'source') setSourceValue('');
  };

  const renderVisibilityOption = (value: boolean, label: string, icon: 'earth' | 'lock') => {
    const selected = isPrivate === value;
    return (
      <TVFocusable
        accessibilityRole="radio"
        accessibilityState={{selected}}
        accessibilityLabel={`${label} source`}
        onPress={() => setIsPrivate(value)}
        borderRadius={14}
        focusScale={1.04}
        style={{
          height: 44,
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          backgroundColor: selected ? 'rgba(108, 140, 255, 0.28)' : 'rgba(26, 23, 48, 0.85)',
          borderColor: selected ? 'rgba(165, 180, 252, 0.55)' : 'rgba(165, 180, 252, 0.16)',
          borderRadius: 14,
          borderWidth: 1,
        }}>
        <MaterialCommunityIcons name={icon} size={18} color={selected ? '#FFFFFF' : colors.onSurfaceVariant} />
        <Text className="font-medium" style={{color: selected ? '#FFFFFF' : colors.onSurfaceVariant}}>{label}</Text>
      </TVFocusable>
    );
  };

  const keypadRows = remoteCaps ? REMOTE_ROWS_UPPER : REMOTE_ROWS_LOWER;

  return (
    <Modal visible={visible} animationType={isTV ? 'none' : 'fade'} transparent statusBarTranslucent={isTV} onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-center items-center bg-black/75 px-4"
        style={{paddingBottom: Platform.OS === 'android' ? keyboardHeight : 0}}>
        <Pressable
          focusable={false}
          accessible={false}
          importantForAccessibility="no"
          style={{position: 'absolute', top: 0, bottom: 0, left: 0, right: 0}}
          onPress={() => { if (keyboardHeight > 0) Keyboard.dismiss(); else handleClose(); }}
        />
        <TVFocusGuide
          autoFocus
          trapFocusLeft
          trapFocusRight
          trapFocusUp
          trapFocusDown
          style={{
            backgroundColor: '#131126',
            borderColor: 'rgba(165, 180, 252, 0.24)',
            borderWidth: 1,
            borderRadius: 24,
            maxWidth: isTV ? 540 : 420,
            maxHeight: '90%',
            overflow: 'hidden',
            padding: 20,
            width: isTV ? 520 : 345,
          }}>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-lg font-bold" style={{color: '#F8FAFC'}} numberOfLines={1}>Add Source</Text>
              <TVFocusable
                hasTVPreferredFocus={isTV}
                accessibilityRole="button"
                accessibilityLabel="Close add source dialog"
                onPress={handleClose}
                borderRadius={12}
                focusScale={1.1}
                style={{height: 38, width: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: 12}}>
                <MaterialCommunityIcons name="close" size={20} color="#E2E8F0" />
              </TVFocusable>
            </View>

            <Text className="text-sm" style={{color: 'rgba(203, 213, 225, 0.8)'}}>
              Enter an author name, repo URL, or manifest URL.
            </Text>

            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14}}>
              <TVFocusable
                accessibilityRole="button"
                accessibilityLabel="Edit source URL or author"
                onPress={() => {
                  if (isTV) setRemotePadTarget(prev => (prev === 'source' ? null : 'source'));
                  sourceInputRef.current?.focus();
                }}
                borderRadius={16}
                focusScale={1.02}
                style={{
                  flex: 1,
                  height: 52,
                  backgroundColor: 'rgba(25, 22, 46, 0.9)',
                  borderColor: isInputFocused || remotePadTarget === 'source' ? focusBorderColor : 'rgba(165, 180, 252, 0.22)',
                  borderRadius: 16,
                  borderWidth: isInputFocused || remotePadTarget === 'source' ? 2 : 1,
                  justifyContent: 'center',
                }}>
                <TextInput
                  ref={sourceInputRef}
                  focusable={!isTV}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  style={{height: 52, paddingHorizontal: 14, color: '#FFFFFF'}}
                  placeholder="author or repo URL"
                  placeholderTextColor="rgba(148, 163, 184, 0.7)"
                  selectionColor="#38BDF8"
                  value={sourceValue}
                  onChangeText={setSourceValue}
                  onSubmitEditing={handleConfirm}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </TVFocusable>
              <TVFocusable
                accessibilityRole="button"
                accessibilityLabel="Toggle remote keypad for source"
                onPress={() => setRemotePadTarget(prev => (prev === 'source' ? null : 'source'))}
                borderRadius={14}
                focusScale={1.08}
                style={{
                  height: 52,
                  width: 48,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: remotePadTarget === 'source' ? 'rgba(56, 189, 248, 0.28)' : 'rgba(25, 22, 46, 0.9)',
                  borderWidth: 1,
                  borderColor: 'rgba(165, 180, 252, 0.22)',
                  borderRadius: 14,
                }}>
                <MaterialCommunityIcons name="remote-tv" size={20} color={remotePadTarget === 'source' ? '#38BDF8' : '#CBD5E1'} />
              </TVFocusable>
            </View>

            <View className="flex-row gap-2 mt-3">
              {renderVisibilityOption(false, 'Public', 'earth')}
              {renderVisibilityOption(true, 'Private', 'lock')}
            </View>

            {isPrivate && (
              <>
                <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12}}>
                  <TVFocusable
                    accessibilityRole="button"
                    accessibilityLabel="Edit password or access token"
                    onPress={() => {
                      if (isTV) setRemotePadTarget(prev => (prev === 'token' ? null : 'token'));
                      tokenInputRef.current?.focus();
                    }}
                    borderRadius={16}
                    focusScale={1.02}
                    style={{
                      flex: 1,
                      height: 52,
                      backgroundColor: 'rgba(25, 22, 46, 0.9)',
                      borderColor: isTokenFocused || remotePadTarget === 'token' ? focusBorderColor : 'rgba(165, 180, 252, 0.22)',
                      borderRadius: 16,
                      borderWidth: isTokenFocused || remotePadTarget === 'token' ? 2 : 1,
                      justifyContent: 'center',
                    }}>
                    <TextInput
                      ref={tokenInputRef}
                      focusable={!isTV}
                      onFocus={() => setIsTokenFocused(true)}
                      onBlur={() => setIsTokenFocused(false)}
                      style={{height: 52, paddingHorizontal: 14, color: '#FFFFFF'}}
                      placeholder="Password / Access token"
                      placeholderTextColor="rgba(148, 163, 184, 0.7)"
                      selectionColor="#38BDF8"
                      value={tokenValue}
                      onChangeText={setTokenValue}
                      onSubmitEditing={handleConfirm}
                      secureTextEntry={!showToken}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </TVFocusable>
                  <TVFocusable
                    accessibilityRole="button"
                    accessibilityLabel={showToken ? 'Hide password' : 'Show password'}
                    onPress={() => setShowToken(current => !current)}
                    borderRadius={14}
                    focusScale={1.08}
                    style={{height: 52, width: 46, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(25, 22, 46, 0.9)', borderWidth: 1, borderColor: 'rgba(165, 180, 252, 0.22)', borderRadius: 14}}>
                    <MaterialCommunityIcons name={showToken ? 'eye-off' : 'eye'} size={20} color="#CBD5E1" />
                  </TVFocusable>
                  <TVFocusable
                    accessibilityRole="button"
                    accessibilityLabel="Open TV remote keypad for password"
                    onPress={() => setRemotePadTarget(prev => (prev === 'token' ? null : 'token'))}
                    borderRadius={14}
                    focusScale={1.08}
                    style={{
                      height: 52,
                      width: 46,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: remotePadTarget === 'token' ? 'rgba(56, 189, 248, 0.28)' : 'rgba(25, 22, 46, 0.9)',
                      borderWidth: 1,
                      borderColor: 'rgba(165, 180, 252, 0.22)',
                      borderRadius: 14,
                    }}>
                    <MaterialCommunityIcons name="remote-tv" size={20} color={remotePadTarget === 'token' ? '#38BDF8' : '#CBD5E1'} />
                  </TVFocusable>
                </View>
                <Text className="text-xs mt-2" style={{color: 'rgba(148, 163, 184, 0.85)', lineHeight: 16}}>
                  Tap the TV Remote icon anytime to type password/token using D-pad arrows.
                </Text>
              </>
            )}

            {remotePadTarget && (
              <View style={{marginTop: 12, padding: 10, borderRadius: 16, backgroundColor: 'rgba(9, 8, 20, 0.92)', borderWidth: 1, borderColor: 'rgba(108, 140, 255, 0.35)', gap: 6}}>
                <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2}}>
                  <Text style={{color: '#93C5FD', fontSize: 11, fontWeight: '700'}}>
                    TV REMOTE KEYPAD ({remotePadTarget === 'token' ? 'PASSWORD / TOKEN' : 'SOURCE'})
                  </Text>
                  <TVFocusable
                    accessibilityRole="button"
                    accessibilityLabel="Close keypad"
                    onPress={() => setRemotePadTarget(null)}
                    borderRadius={8}
                    style={{paddingHorizontal: 8, paddingVertical: 3, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 8}}>
                    <Text style={{color: '#E2E8F0', fontSize: 11, fontWeight: '600'}}>Done</Text>
                  </TVFocusable>
                </View>
                {keypadRows.map((row, rowIdx) => (
                  <View key={`krow-${rowIdx}`} style={{flexDirection: 'row', gap: 4}}>
                    {row.map(ch => (
                      <TVFocusable
                        key={ch}
                        accessibilityRole="button"
                        accessibilityLabel={`Key ${ch}`}
                        onPress={() => appendRemoteChar(ch)}
                        borderRadius={8}
                        focusScale={1.1}
                        style={{flex: 1, height: 34, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(30, 27, 56, 0.92)', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(165, 180, 252, 0.16)'}}>
                        <Text style={{color: '#FFFFFF', fontSize: 13, fontWeight: '600'}}>{ch}</Text>
                      </TVFocusable>
                    ))}
                  </View>
                ))}
                <View style={{flexDirection: 'row', gap: 6, marginTop: 2}}>
                  <TVFocusable
                    accessibilityRole="button"
                    accessibilityLabel="Toggle uppercase"
                    onPress={() => setRemoteCaps(c => !c)}
                    borderRadius={10}
                    style={{flex: 1, height: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: remoteCaps ? 'rgba(56, 189, 248, 0.30)' : 'rgba(30, 27, 56, 0.92)', borderRadius: 10}}>
                    <Text style={{color: '#FFFFFF', fontSize: 12, fontWeight: '700'}}>{remoteCaps ? 'ABC' : 'abc'}</Text>
                  </TVFocusable>
                  <TVFocusable
                    accessibilityRole="button"
                    accessibilityLabel="Backspace"
                    onPress={backspaceRemote}
                    borderRadius={10}
                    style={{flex: 1.2, height: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(30, 27, 56, 0.92)', borderRadius: 10}}>
                    <Text style={{color: '#FFFFFF', fontSize: 12, fontWeight: '700'}}>Del</Text>
                  </TVFocusable>
                  <TVFocusable
                    accessibilityRole="button"
                    accessibilityLabel="Clear text"
                    onPress={clearRemoteTarget}
                    borderRadius={10}
                    style={{flex: 1, height: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(244, 63, 94, 0.22)', borderRadius: 10}}>
                    <Text style={{color: '#FDA4AF', fontSize: 12, fontWeight: '700'}}>Clear</Text>
                  </TVFocusable>
                </View>
              </View>
            )}

            {onImportFile && (
              <TVFocusable
                accessibilityRole="button"
                accessibilityLabel="Import providers from JSON file"
                disabled={importingFile}
                onPress={onImportFile}
                borderRadius={14}
                focusScale={1.03}
                style={{height: 44, marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: 'rgba(25, 22, 46, 0.85)', borderColor: 'rgba(165, 180, 252, 0.20)', borderRadius: 14, borderWidth: 1, opacity: importingFile ? 0.6 : 1}}>
                <MaterialCommunityIcons name="file-import-outline" size={18} color="#38BDF8" />
                <Text className="font-medium" style={{color: '#F8FAFC'}}>
                  {importingFile ? 'Importing JSON...' : 'Import from JSON file'}
                </Text>
              </TVFocusable>
            )}

            <View className="flex-row gap-2 mt-4">
              <TVFocusable accessibilityRole="button" onPress={handleClose} borderRadius={14} focusScale={1.04} style={{height: 46, flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: 14}}>
                <Text className="font-semibold" style={{color: '#E2E8F0'}}>Cancel</Text>
              </TVFocusable>
              <TVFocusable accessibilityRole="button" onPress={handleConfirm} borderRadius={14} focusScale={1.04} style={{height: 46, flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#6C8CFF', borderRadius: 14}}>
                <Text className="font-bold" style={{color: '#FFFFFF'}}>Confirm</Text>
              </TVFocusable>
            </View>
          </ScrollView>
        </TVFocusGuide>
      </KeyboardAvoidingView>
    </Modal>
  );
};
